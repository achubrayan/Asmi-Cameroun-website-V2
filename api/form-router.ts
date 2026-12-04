import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  contactEnquiries,
  donationPledges,
  newsletterSubscribers,
  partnershipEnquiries,
  volunteerApplications,
} from "@db/schema";
import { notifySubmission, notifySubscriber } from "./notifications";
import { assertSameOrigin, rateLimit } from "./security";

const email = z.string().trim().email().max(320);
const consent = z.literal(true);
const honeypot = z.string().max(0).optional();
const language = z.enum(["en", "fr"]);

function prepare(ctx: { req: Request }, scope: string, limit = 8) {
  assertSameOrigin(ctx.req);
  rateLimit(ctx.req, scope, limit);
}

export const formRouter = createRouter({
  contact: publicQuery
    .input(z.object({
      name: z.string().trim().min(2).max(180), email,
      category: z.enum(["general", "programmes", "partnership", "research", "media", "volunteering", "privacy", "protection_guidance"]),
      message: z.string().trim().min(10).max(4000), language, consent, website: honeypot,
    }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "contact");
      const [{ id }] = await getDb().insert(contactEnquiries).values({
        name: input.name, email: input.email, category: input.category, message: input.message,
        language: input.language, consentAt: new Date(),
      }).$returningId();
      await notifySubmission("contact", id).catch(() => undefined);
      return { ok: true, reference: `ASMI-C-${id}` };
    }),

  protectionGuidance: publicQuery
    .input(z.object({ name: z.string().trim().min(2).max(180), email, language, consent, website: honeypot }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "protection");
      const [{ id }] = await getDb().insert(contactEnquiries).values({
        name: input.name, email: input.email, category: "protection_guidance",
        message: "Privacy-conscious request for protection guidance. No case details collected through this form.",
        language: input.language, consentAt: new Date(),
      }).$returningId();
      await notifySubmission("protection_guidance", id).catch(() => undefined);
      return { ok: true, reference: `ASMI-P-${id}` };
    }),

  volunteer: publicQuery
    .input(z.object({
      name: z.string().trim().min(2).max(180), email,
      location: z.string().trim().min(2).max(180), skills: z.string().trim().min(3).max(2000),
      preferredArea: z.enum(["community_awareness", "data_research", "programme_support", "communications", "legal_policy", "administration", "other"]),
      language, motivation: z.string().trim().min(20).max(3000), consent, website: honeypot,
    }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "volunteer");
      const [{ id }] = await getDb().insert(volunteerApplications).values({
        name: input.name, email: input.email, location: input.location, skills: input.skills,
        preferredArea: input.preferredArea, language: input.language, motivation: input.motivation, consentAt: new Date(),
      }).$returningId();
      await notifySubmission("volunteer", id).catch(() => undefined);
      return { ok: true, reference: `ASMI-V-${id}` };
    }),

  partnership: publicQuery
    .input(z.object({
      organisationName: z.string().trim().min(2).max(255), contactName: z.string().trim().min(2).max(180), email,
      interest: z.string().trim().min(2).max(180), proposal: z.string().trim().min(20).max(4000), consent, website: honeypot,
    }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "partnership");
      const [{ id }] = await getDb().insert(partnershipEnquiries).values({
        organisationName: input.organisationName, contactName: input.contactName, email: input.email,
        interest: input.interest, proposal: input.proposal, consentAt: new Date(),
      }).$returningId();
      await notifySubmission("partnership", id).catch(() => undefined);
      return { ok: true, reference: `ASMI-COLLAB-${id}` };
    }),

  pledge: publicQuery
    .input(z.object({
      displayName: z.string().trim().min(2).max(180), contact: z.string().trim().min(5).max(320),
      amountFcfa: z.number().int().min(100).max(1000000000), showFirstName: z.boolean(), consent, website: honeypot,
    }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "pledge", 5);
      const [{ id }] = await getDb().insert(donationPledges).values({
        displayName: input.displayName, contact: input.contact, amountFcfa: input.amountFcfa,
        showFirstName: input.showFirstName, consentAt: new Date(), pledgeStatus: "pledged",
      }).$returningId();
      await notifySubmission("pledge", id).catch(() => undefined);
      return { ok: true, reference: `ASMI-PLEDGE-${id}`, status: "pledged" as const };
    }),

  subscribe: publicQuery
    .input(z.object({ email, language, consent, website: honeypot }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "newsletter");
      const token = randomBytes(32).toString("base64url");
      const unsubscribeTokenHash = createHash("sha256").update(token).digest("hex");
      await getDb().insert(newsletterSubscribers).values({
        email: input.email, language: input.language, consentAt: new Date(), unsubscribeTokenHash,
      }).onDuplicateKeyUpdate({
        set: { language: input.language, consentAt: new Date(), unsubscribeTokenHash, subscriptionStatus: "active", unsubscribedAt: null, updatedAt: new Date() },
      });
      const subscriber = await getDb().query.newsletterSubscribers.findFirst({ where: eq(newsletterSubscribers.email, input.email) });
      if (subscriber) await notifySubscriber(subscriber.id, input.email, input.language, token).catch(() => undefined);
      return { ok: true, unsubscribePath: `/unsubscribe?token=${token}` };
    }),

  unsubscribe: publicQuery
    .input(z.object({ token: z.string().min(32).max(128) }))
    .mutation(async ({ ctx, input }) => {
      prepare(ctx, "unsubscribe", 10);
      const hash = createHash("sha256").update(input.token).digest("hex");
      const rows = await getDb().select({ id: newsletterSubscribers.id }).from(newsletterSubscribers)
        .where(eq(newsletterSubscribers.unsubscribeTokenHash, hash)).limit(1);
      if (rows[0]) {
        await getDb().update(newsletterSubscribers).set({ subscriptionStatus: "unsubscribed", unsubscribedAt: new Date() })
          .where(eq(newsletterSubscribers.id, rows[0].id));
      }
      return { ok: true };
    }),
});
