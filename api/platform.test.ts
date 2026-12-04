import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { appRouter } from "./router";
import { getDb } from "./queries/connection";
import { findLegacyRedirect } from "./routes/public";
import {
  auditLogs, contactEnquiries, donationPledges, newsArticles, newsletterSubscribers,
  pages, partnershipEnquiries, redirects, users, volunteerApplications, type User,
} from "@db/schema";

const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const email = (scope: string) => `${scope}-${run}@example.org`;
const request = (scope = "test") => new Request("https://asmi.test/api/trpc", {
  headers: { origin: "https://asmi.test", host: "asmi.test", "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 200) + 1}`, "x-test-scope": scope },
});
const api = (user?: User) => appRouter.createCaller({ req: request(), resHeaders: new Headers(), user });

let author: User;
let reviewer: User;
let executive: User;
let finance: User;
let ordinary: User;
let pageId: number | undefined;
let pledgeId: number | undefined;
const contactEmails = [email("contact"), email("protection")];
const volunteerEmail = email("volunteer");
const partnershipEmail = email("partnership");
const subscriberEmail = email("subscriber");

async function createUser(scope: string, staffRole: User["staffRole"], role: User["role"] = "user") {
  const db = getDb();
  const [{ id }] = await db.insert(users).values({
    unionId: `${scope}-${run}`, name: `Test ${scope}`, email: email(scope), role, staffRole,
  }).$returningId();
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0];
}

beforeAll(async () => {
  [author, reviewer, executive, finance, ordinary] = await Promise.all([
    createUser("author", "communications_editor"),
    createUser("reviewer", "communications_editor"),
    createUser("executive", "super_admin", "admin"),
    createUser("finance", "finance_reviewer"),
    createUser("ordinary", "staff"),
  ]);
});

afterAll(async () => {
  const db = getDb();
  if (pageId) await db.delete(pages).where(eq(pages.id, pageId));
  if (pledgeId) await db.delete(donationPledges).where(eq(donationPledges.id, pledgeId));
  await db.delete(contactEnquiries).where(inArray(contactEnquiries.email, contactEmails));
  await db.delete(volunteerApplications).where(eq(volunteerApplications.email, volunteerEmail));
  await db.delete(partnershipEnquiries).where(eq(partnershipEnquiries.email, partnershipEmail));
  await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.email, subscriberEmail));
  const ids = [author, reviewer, executive, finance, ordinary].filter(Boolean).map((user) => user.id);
  if (ids.length) {
    await db.delete(auditLogs).where(inArray(auditLogs.actorId, ids));
    await db.delete(users).where(inArray(users.id, ids));
  }
});

describe("public forms persist real, reviewable submissions", () => {
  it("rejects cross-origin requests, invalid consent and honeypot submissions", async () => {
    const crossOrigin = appRouter.createCaller({
      req: new Request("https://asmi.test/api/trpc", { headers: { origin: "https://attacker.invalid", host: "asmi.test" } }),
      resHeaders: new Headers(),
    });
    const input = { name: "Test Contact", email: contactEmails[0], category: "general" as const, message: "A non-sensitive institutional enquiry.", language: "en" as const, consent: true as const };
    await expect(crossOrigin.forms.contact(input)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(api().forms.contact({ ...input, consent: false as true })).rejects.toBeTruthy();
    await expect(api().forms.contact({ ...input, website: "bot-fill" })).rejects.toBeTruthy();
  });

  it("stores contact and privacy-conscious protection requests without a case narrative", async () => {
    const contact = await api().forms.contact({ name: "Test Contact", email: contactEmails[0], category: "general", message: "A non-sensitive institutional enquiry.", language: "en", consent: true });
    expect(contact.reference).toMatch(/^ASMI-C-\d+$/);
    const protection = await api().forms.protectionGuidance({ name: "Test Protection", email: contactEmails[1], language: "fr", consent: true });
    expect(protection.reference).toMatch(/^ASMI-P-\d+$/);
    const rows = await getDb().select().from(contactEnquiries).where(inArray(contactEnquiries.email, contactEmails));
    expect(rows).toHaveLength(2);
    const guidance = rows.find((row) => row.category === "protection_guidance");
    expect(guidance?.message).toBe("Privacy-conscious request for protection guidance. No case details collected through this form.");
    expect(rows.every((row) => row.reviewStatus === "new" && row.consentAt)).toBe(true);
  });

  it("stores volunteer and partnership requests in their respective queues", async () => {
    await api().forms.volunteer({ name: "Test Volunteer", email: volunteerEmail, location: "Nkongsamba", skills: "Community education", preferredArea: "community_awareness", language: "en", motivation: "A sufficiently detailed and non-sensitive motivation for volunteering.", consent: true });
    await api().forms.partnership({ organisationName: "Test Organisation", contactName: "Test Contact", email: partnershipEmail, interest: "Technical discussion", proposal: "A sufficiently detailed exploratory proposal, not a claimed partnership.", consent: true });
    const [volunteers, partners] = await Promise.all([
      getDb().select().from(volunteerApplications).where(eq(volunteerApplications.email, volunteerEmail)),
      getDb().select().from(partnershipEnquiries).where(eq(partnershipEnquiries.email, partnershipEmail)),
    ]);
    expect(volunteers[0]?.reviewStatus).toBe("new");
    expect(partners[0]?.reviewStatus).toBe("new");
  });

  it("hashes newsletter unsubscribe tokens and makes unsubscribe idempotent", async () => {
    const subscription = await api().forms.subscribe({ email: subscriberEmail, language: "fr", consent: true });
    const token = new URL(subscription.unsubscribePath, "https://asmi.test").searchParams.get("token")!;
    expect(token).toHaveLength(43);
    const rows = await getDb().select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, subscriberEmail));
    expect(rows[0]?.unsubscribeTokenHash).not.toContain(token);
    expect(rows[0]?.unsubscribeTokenHash).toMatch(/^[a-f0-9]{64}$/);
    await api().forms.unsubscribe({ token });
    await api().forms.unsubscribe({ token });
    const after = await getDb().select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, subscriberEmail));
    expect(after[0]?.subscriptionStatus).toBe("unsubscribed");
    expect(after[0]?.unsubscribedAt).toBeTruthy();
  });
});

describe("editorial permissions and contribution reconciliation", () => {
  it("denies staff administration to an authenticated user without an assigned role", async () => {
    await expect(api(ordinary).admin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(api().admin.overview()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("requires independent approval and super-admin publication for high-risk pages", async () => {
    const saved = await api(author).admin.savePage({
      slugEn: `test-governance-${run}`, slugFr: `test-gouvernance-${run}`,
      titleEn: "Workflow test", titleFr: "Test du flux", summaryEn: "A complete editorial workflow test record.",
      summaryFr: "Un enregistrement complet pour tester le flux éditorial.", bodyEn: "Draft body", bodyFr: "Corps brouillon", highRisk: true,
    });
    pageId = saved.id;
    await api(author).admin.setStatus({ entity: "pages", id: saved.id, status: "in_review" });
    await expect(api(author).admin.setStatus({ entity: "pages", id: saved.id, status: "approved" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(reviewer).admin.setStatus({ entity: "pages", id: saved.id, status: "approved" });
    await expect(api(reviewer).admin.setStatus({ entity: "pages", id: saved.id, status: "published" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(executive).admin.setStatus({ entity: "pages", id: saved.id, status: "published" });
    const publicPage = await api().public.page({ slug: `test-governance-${run}`, language: "en" });
    expect(publicPage?.status).toBe("published");
    expect(publicPage?.approvedBy).toBe(reviewer.id);
    expect(publicPage?.reviewedBy).toBe(reviewer.id);
  });

  it("keeps a pledge out of confirmed totals until authorised reconciliation", async () => {
    const before = await api().public.supportTotals();
    const created = await api().forms.pledge({ displayName: "Test Pledge", contact: email("pledge-contact"), amountFcfa: 5000, showFirstName: false, consent: true });
    expect(created.status).toBe("pledged");
    pledgeId = Number(created.reference.split("-").at(-1));
    const pending = await api().public.supportTotals();
    expect(pending.confirmed).toBe(before.confirmed);
    expect(pending.pledged).toBe(before.pledged + 5000);
    await expect(api(reviewer).admin.reconcilePledge({ id: pledgeId, status: "confirmed", confirmedAmountFcfa: 4500, reconciliationNote: "Test evidence reference" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(finance).admin.reconcilePledge({ id: pledgeId, status: "confirmed", confirmedAmountFcfa: 4500, reconciliationNote: "Automated test reconciliation evidence" });
    const confirmed = await api().public.supportTotals();
    expect(confirmed.confirmed).toBe(before.confirmed + 4500);
    expect(confirmed.pledged).toBe(before.pledged);
  });
});

describe("public routing records", () => {
  it("resolves a seeded active legacy redirect", async () => {
    const row = (await getDb().select().from(redirects).where(eq(redirects.active, true)).limit(1))[0];
    expect(row).toBeTruthy();
    expect(await findLegacyRedirect(row.legacyPath)).toBe(row.destination);
  });

  it("finds the equivalent published article in the other language", async () => {
    const article = (await getDb().select().from(newsArticles).where(eq(newsArticles.status, "published")).limit(1))[0];
    expect(article).toBeTruthy();
    const translated = await api().public.translate({ path: `/en/news/${article.slugEn}` });
    expect(translated?.path).toBe(`/fr/actualites/${article.slugFr}`);
  });
});
