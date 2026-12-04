import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createRouter, adminQuery, staffQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  auditLogs,
  contactEnquiries,
  collaborationRecords,
  donationPledges,
  events,
  newsArticles,
  newsletterSubscribers,
  notificationDeliveries,
  pageBlocks,
  pages,
  partnershipEnquiries,
  programmes,
  publicDatasets,
  publicPolicies,
  researchReports,
  resources,
  siteSettings,
  teamProfiles,
  users,
  volunteerApplications,
  type User,
} from "@db/schema";
import { assertSameOrigin } from "./security";
import { processDueNotifications, processNotification } from "./notifications";

type StaffContext = { user: User; req: Request };
type Role = User["staffRole"];
const editorRoles: Role[] = ["communications_editor"];

function allow(ctx: StaffContext, roles: Role[]) {
  if (ctx.user.staffRole !== "super_admin" && !roles.includes(ctx.user.staffRole)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Your role does not permit this action." });
  }
}

function secure(ctx: StaffContext) {
  assertSameOrigin(ctx.req);
}

function omitId<T extends { id?: number }>(input: T) {
  const values = { ...input };
  delete values.id;
  return values;
}

async function audit(ctx: StaffContext, action: string, entityType: string, entityId?: number | string, details?: object) {
  await getDb().insert(auditLogs).values({
    actorId: ctx.user.id, action, entityType, entityId: entityId?.toString(),
    detailsJson: details ? JSON.stringify(details) : null,
  });
}

const bilingualInput = {
  slugEn: z.string().trim().min(2).max(180).regex(/^[a-z0-9-/]+$/),
  slugFr: z.string().trim().min(2).max(180).regex(/^[a-z0-9-/]+$/),
  titleEn: z.string().trim().min(2).max(255), titleFr: z.string().trim().min(2).max(255),
  summaryEn: z.string().trim().min(10).max(5000), summaryFr: z.string().trim().min(10).max(5000),
  bodyEn: z.string().trim().max(30000).optional(), bodyFr: z.string().trim().max(30000).optional(),
};
const statusSchema = z.enum(["draft", "in_review", "approved", "published", "archived"]);

const datasetPoints = z.object({
  label: z.string().max(180), unit: z.string().max(80),
  points: z.array(z.object({ label: z.string().max(120), value: z.number().finite().min(0) })).max(100),
});

export const adminRouter = createRouter({
  overview: staffQuery.query(async () => {
    const db = getDb();
    const [pageRows, newsRows, programmeRows, datasetRows, contacts, volunteers, partners, pledgeRows] = await Promise.all([
      db.select({ id: pages.id, status: pages.status }).from(pages),
      db.select({ id: newsArticles.id, status: newsArticles.status }).from(newsArticles),
      db.select({ id: programmes.id, status: programmes.status }).from(programmes),
      db.select({ id: publicDatasets.id, status: publicDatasets.status }).from(publicDatasets),
      db.select({ id: contactEnquiries.id, reviewStatus: contactEnquiries.reviewStatus }).from(contactEnquiries),
      db.select({ id: volunteerApplications.id, reviewStatus: volunteerApplications.reviewStatus }).from(volunteerApplications),
      db.select({ id: partnershipEnquiries.id, reviewStatus: partnershipEnquiries.reviewStatus }).from(partnershipEnquiries),
      db.select({ id: donationPledges.id, pledgeStatus: donationPledges.pledgeStatus }).from(donationPledges),
    ]);
    return {
      pages: pageRows.length, news: newsRows.length, programmes: programmeRows.length,
      pendingContent: [...pageRows, ...newsRows, ...programmeRows, ...datasetRows].filter((r) => r.status === "in_review").length,
      newContacts: contacts.filter((r) => r.reviewStatus === "new").length,
      newVolunteers: volunteers.filter((r) => r.reviewStatus === "new").length,
      newPartnerships: partners.filter((r) => r.reviewStatus === "new").length,
      openPledges: pledgeRows.filter((r) => r.pledgeStatus === "pledged").length,
    };
  }),

  list: staffQuery.input(z.object({ entity: z.enum(["pages", "news", "programmes", "resources", "datasets", "events", "research", "team", "policies", "collaborations", "settings"]) })).query(async ({ input, ctx }) => {
    if (input.entity === "datasets") allow(ctx, ["data_reviewer", "auditor"]);
    const db = getDb();
    if (input.entity === "pages") {
      const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));
      return Promise.all(rows.map(async (row) => ({
        ...row,
        blocks: (await db.select().from(pageBlocks).where(eq(pageBlocks.pageId, row.id)).orderBy(pageBlocks.sortOrder)).map((block) => ({
          ...block,
          configEn: JSON.parse(block.configEn) as Record<string, unknown>,
          configFr: JSON.parse(block.configFr) as Record<string, unknown>,
        })),
      })));
    }
    if (input.entity === "news") return db.select().from(newsArticles).orderBy(desc(newsArticles.updatedAt));
    if (input.entity === "programmes") return db.select().from(programmes).orderBy(desc(programmes.updatedAt));
    if (input.entity === "resources") return db.select().from(resources).orderBy(desc(resources.updatedAt));
    if (input.entity === "datasets") return db.select().from(publicDatasets).orderBy(desc(publicDatasets.updatedAt));
    if (input.entity === "events") return db.select().from(events).orderBy(desc(events.updatedAt));
    if (input.entity === "research") return db.select().from(researchReports).orderBy(desc(researchReports.updatedAt));
    if (input.entity === "team") return db.select().from(teamProfiles).orderBy(teamProfiles.sortOrder);
    if (input.entity === "policies") return db.select().from(publicPolicies).orderBy(desc(publicPolicies.updatedAt));
    if (input.entity === "collaborations") return db.select().from(collaborationRecords).orderBy(desc(collaborationRecords.updatedAt));
    return db.select().from(siteSettings).orderBy(siteSettings.settingKey);
  }),

  savePage: staffQuery.input(z.object({ id: z.number().int().positive().optional(), ...bilingualInput, highRisk: z.boolean().default(false) })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, editorRoles);
    const db = getDb();
    const values = { ...omitId(input), ownerId: ctx.user.id, status: "draft" as const, reviewedBy: null, approvedBy: null, publishedAt: null };
    if (input.id) {
      await db.update(pages).set(values).where(eq(pages.id, input.id));
      await audit(ctx, "update_draft", "page", input.id);
      return { id: input.id };
    }
    const [{ id }] = await db.insert(pages).values(values).$returningId();
    await audit(ctx, "create_draft", "page", id);
    return { id };
  }),

  saveBlocks: staffQuery.input(z.object({
    pageId: z.number().int().positive(),
    blocks: z.array(z.object({
      blockKey: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
      blockType: z.enum(["hero", "rich_text", "pillars", "cta", "image", "links"]),
      sortOrder: z.number().int().min(0).max(1000),
      visible: z.boolean(),
      configEn: z.record(z.string(), z.unknown()),
      configFr: z.record(z.string(), z.unknown()),
    })).max(30),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, editorRoles);
    if (new Set(input.blocks.map((block) => block.blockKey)).size !== input.blocks.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Section keys must be unique." });
    if (input.blocks.some((block) => JSON.stringify(block).length > 50_000)) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE" });
    const db = getDb();
    const page = await db.query.pages.findFirst({ where: eq(pages.id, input.pageId) });
    if (!page) throw new TRPCError({ code: "NOT_FOUND" });
    await db.transaction(async (tx) => {
      await tx.delete(pageBlocks).where(eq(pageBlocks.pageId, input.pageId));
      if (input.blocks.length) await tx.insert(pageBlocks).values(input.blocks.map((block) => ({
        pageId: input.pageId,
        blockKey: block.blockKey,
        blockType: block.blockType,
        sortOrder: block.sortOrder,
        visible: block.visible,
        configEn: JSON.stringify(block.configEn),
        configFr: JSON.stringify(block.configFr),
      })));
      await tx.update(pages).set({ status: "draft", ownerId: ctx.user.id, reviewedBy: null, approvedBy: null, publishedAt: null }).where(eq(pages.id, input.pageId));
    });
    await audit(ctx, "update_sections", "page", input.pageId, { sections: input.blocks.length });
    return { ok: true };
  }),

  saveNews: staffQuery.input(z.object({
    id: z.number().int().positive().optional(), ...bilingualInput,
    categoryEn: z.string().trim().min(2).max(120), categoryFr: z.string().trim().min(2).max(120),
    imagePath: z.string().trim().max(512).startsWith("/").or(z.literal("")).optional(),
    imageAltEn: z.string().trim().max(255).optional(), imageAltFr: z.string().trim().max(255).optional(),
    featured: z.boolean().default(false),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, editorRoles);
    const { summaryEn, summaryFr, ...rest } = omitId(input);
    const values = { ...rest, excerptEn: summaryEn, excerptFr: summaryFr, bodyEn: input.bodyEn ?? "", bodyFr: input.bodyFr ?? "", ownerId: ctx.user.id, status: "draft" as const, reviewedBy: null, approvedBy: null, publishedAt: null };
    const db = getDb();
    if (input.id) {
      await db.update(newsArticles).set(values).where(eq(newsArticles.id, input.id));
      await audit(ctx, "update_draft", "news", input.id);
      return { id: input.id };
    }
    const [{ id }] = await db.insert(newsArticles).values(values).$returningId();
    await audit(ctx, "create_draft", "news", id);
    return { id };
  }),

  saveProgramme: staffQuery.input(z.object({
    id: z.number().int().positive().optional(), ...bilingualInput,
    implementationStatus: z.enum(["concept", "under_development", "proposed_seeking_funding", "approved_pilot", "active", "completed", "suspended", "archived"]),
    pillar: z.enum(["prevention", "protection", "advocacy", "cross_cutting"]),
    geographyEn: z.string().trim().max(255).optional(), geographyFr: z.string().trim().max(255).optional(),
    timelineEn: z.string().trim().max(255).optional(), timelineFr: z.string().trim().max(255).optional(),
    objectivesEn: z.string().trim().max(20000).optional(), objectivesFr: z.string().trim().max(20000).optional(),
    activitiesEn: z.string().trim().max(20000).optional(), activitiesFr: z.string().trim().max(20000).optional(),
    targetGroupEn: z.string().trim().max(5000).optional(), targetGroupFr: z.string().trim().max(5000).optional(),
    publicIndicatorsEn: z.string().trim().max(10000).optional(), publicIndicatorsFr: z.string().trim().max(10000).optional(),
    verifiedResultsEn: z.string().trim().max(10000).optional(), verifiedResultsFr: z.string().trim().max(10000).optional(),
    responsibleFunctionEn: z.string().trim().max(255).optional(), responsibleFunctionFr: z.string().trim().max(255).optional(),
    featured: z.boolean().default(false),
    budgetFcfa: z.number().int().nonnegative().optional(),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, ["programme_editor"]);
    const db = getDb();
    const { bodyEn, bodyFr, ...draft } = omitId(input);
    const values = {
      ...draft, backgroundEn: bodyEn ?? "", backgroundFr: bodyFr ?? "",
      budgetApprovedForPublication: false, ownerId: ctx.user.id, status: "draft" as const,
      reviewedBy: null, approvedBy: null, publishedAt: null,
    };
    if (input.id) {
      await db.update(programmes).set(values).where(eq(programmes.id, input.id));
      await audit(ctx, "update_draft", "programme", input.id);
      return { id: input.id };
    }
    const [{ id }] = await db.insert(programmes).values(values).$returningId();
    await audit(ctx, "create_draft", "programme", id);
    return { id };
  }),

  saveResource: staffQuery.input(z.object({
    id: z.number().int().positive().optional(), ...bilingualInput,
    categoryEn: z.string().trim().min(2).max(160), categoryFr: z.string().trim().min(2).max(160),
    referencesText: z.string().trim().max(10000).optional(),
    downloadPath: z.string().trim().max(512).startsWith("/").or(z.literal("")).optional(),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, editorRoles);
    const db = getDb();
    const values = { ...omitId(input), bodyEn: input.bodyEn ?? "", bodyFr: input.bodyFr ?? "", ownerId: ctx.user.id, status: "draft" as const, reviewedBy: null, approvedBy: null, publishedAt: null };
    if (input.id) {
      await db.update(resources).set(values).where(eq(resources.id, input.id));
      await audit(ctx, "update_draft", "resource", input.id);
      return { id: input.id };
    }
    const [{ id }] = await db.insert(resources).values(values).$returningId();
    await audit(ctx, "create_draft", "resource", id);
    return { id };
  }),

  saveDataset: staffQuery.input(z.object({
    id: z.number().int().positive().optional(), titleEn: z.string().trim().min(2).max(255), titleFr: z.string().trim().min(2).max(255),
    descriptionEn: z.string().trim().min(10).max(5000), descriptionFr: z.string().trim().min(10).max(5000),
    sourceLabel: z.string().trim().min(2).max(255), methodology: z.string().trim().min(20).max(10000),
    aggregationLevel: z.string().trim().min(2).max(255),
    categoryEn: z.string().trim().min(2).max(160), categoryFr: z.string().trim().min(2).max(160),
    data: datasetPoints,
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, ["data_reviewer"]);
    const db = getDb();
    const values = {
      titleEn: input.titleEn, titleFr: input.titleFr, descriptionEn: input.descriptionEn, descriptionFr: input.descriptionFr,
      sourceLabel: input.sourceLabel, methodology: input.methodology, aggregationLevel: input.aggregationLevel,
      categoryEn: input.categoryEn, categoryFr: input.categoryFr,
      dataJson: JSON.stringify(input.data), ownerId: ctx.user.id, status: "draft" as const,
      reviewedBy: null, approvedBy: null, publishedAt: null,
    };
    if (input.id) {
      await db.update(publicDatasets).set(values).where(eq(publicDatasets.id, input.id));
      await audit(ctx, "update_draft", "dataset", input.id);
      return { id: input.id };
    }
    const [{ id }] = await db.insert(publicDatasets).values(values).$returningId();
    await audit(ctx, "create_draft", "dataset", id);
    return { id };
  }),

  saveSetting: staffQuery.input(z.object({
    id: z.number().int().positive().optional(),
    settingKey: z.enum(["contact_email", "contact_phone", "whatsapp_number", "address_en", "address_fr", "footer_en", "footer_fr", "social_links", "navigation_en", "navigation_fr", "default_seo_title_en", "default_seo_title_fr", "default_seo_description_en", "default_seo_description_fr"]),
    value: z.string().trim().min(1).max(30000),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, editorRoles);
    if (["social_links", "navigation_en", "navigation_fr"].includes(input.settingKey)) {
      try { JSON.parse(input.value); } catch { throw new TRPCError({ code: "BAD_REQUEST", message: "This setting requires valid JSON." }); }
    }
    const db = getDb();
    const values = { settingKey: input.settingKey, draftValueText: input.value, status: "draft" as const, ownerId: ctx.user.id, reviewedBy: null, approvedBy: null, publishedAt: null, updatedBy: ctx.user.id, publicVisible: true };
    if (input.id) {
      await db.update(siteSettings).set(values).where(eq(siteSettings.id, input.id));
      await audit(ctx, "update_draft", "setting", input.id, { settingKey: input.settingKey });
      return { id: input.id };
    }
    const [{ id }] = await db.insert(siteSettings).values({ ...values, valueText: input.value }).$returningId();
    await audit(ctx, "create_draft", "setting", id, { settingKey: input.settingKey });
    return { id };
  }),

  saveInstitutional: staffQuery.input(z.discriminatedUnion("entity", [
    z.object({
      entity: z.literal("events"), id: z.number().int().positive().optional(), ...bilingualInput,
      descriptionEn: z.string().trim().min(10).max(20000), descriptionFr: z.string().trim().min(10).max(20000),
      locationEn: z.string().trim().max(255).optional(), locationFr: z.string().trim().max(255).optional(),
      startsAt: z.string().datetime(), endsAt: z.string().datetime().optional(),
      eventStatus: z.enum(["upcoming", "completed", "postponed", "cancelled"]),
    }),
    z.object({
      entity: z.literal("research"), id: z.number().int().positive().optional(), ...bilingualInput,
      methodologyEn: z.string().trim().max(20000).optional(), methodologyFr: z.string().trim().max(20000).optional(),
      sourceLabel: z.string().trim().max(255).optional(), downloadPath: z.string().trim().max(512).startsWith("/").or(z.literal("")).optional(),
    }),
    z.object({
      entity: z.literal("team"), id: z.number().int().positive().optional(), fullName: z.string().trim().min(2).max(255),
      statutoryRoleEn: z.string().trim().max(255).optional(), statutoryRoleFr: z.string().trim().max(255).optional(),
      operationalRoleEn: z.string().trim().max(255).optional(), operationalRoleFr: z.string().trim().max(255).optional(),
      biographyEn: z.string().trim().max(20000).optional(), biographyFr: z.string().trim().max(20000).optional(),
      expertiseEn: z.string().trim().max(10000).optional(), expertiseFr: z.string().trim().max(10000).optional(),
      photoPath: z.string().trim().max(512).startsWith("/").or(z.literal("")).optional(), sortOrder: z.number().int().min(0).max(1000),
    }),
    z.object({
      entity: z.literal("policies"), id: z.number().int().positive().optional(), titleEn: z.string().trim().min(2).max(255), titleFr: z.string().trim().min(2).max(255),
      version: z.string().trim().min(1).max(80), approvedAt: z.string().datetime().optional(), filePath: z.string().trim().max(512).startsWith("/"),
    }),
    z.object({
      entity: z.literal("collaborations"), id: z.number().int().positive().optional(), organisationName: z.string().trim().min(2).max(255),
      relationshipStage: z.enum(["contacted", "exploratory_discussion", "letter_of_intent", "informal_collaboration", "formal_mou", "confirmed_funded_partnership", "implementing_partnership"]),
      publicNotesEn: z.string().trim().max(10000).optional(), publicNotesFr: z.string().trim().max(10000).optional(),
      verified: z.boolean(), displayPublic: z.boolean(), logoApproved: z.boolean(),
    }),
  ])).mutation(async ({ ctx, input }) => {
    secure(ctx);
    if (["team", "policies", "collaborations"].includes(input.entity)) allow(ctx, []); else allow(ctx, editorRoles);
    const db = getDb();
    const workflow = { ownerId: ctx.user.id, status: "draft" as const, reviewedBy: null, approvedBy: null, publishedAt: null };
    let id = input.id;
    if (input.entity === "events") {
      const values = { slugEn: input.slugEn, slugFr: input.slugFr, titleEn: input.titleEn, titleFr: input.titleFr, descriptionEn: input.descriptionEn, descriptionFr: input.descriptionFr, locationEn: input.locationEn, locationFr: input.locationFr, startsAt: new Date(input.startsAt), endsAt: input.endsAt ? new Date(input.endsAt) : null, eventStatus: input.eventStatus, ...workflow };
      if (id) await db.update(events).set(values).where(eq(events.id, id));
      else [{ id }] = await db.insert(events).values(values).$returningId();
    } else if (input.entity === "research") {
      const values = { slugEn: input.slugEn, slugFr: input.slugFr, titleEn: input.titleEn, titleFr: input.titleFr, abstractEn: input.summaryEn, abstractFr: input.summaryFr, methodologyEn: input.methodologyEn, methodologyFr: input.methodologyFr, sourceLabel: input.sourceLabel, downloadPath: input.downloadPath, ...workflow };
      if (id) await db.update(researchReports).set(values).where(eq(researchReports.id, id));
      else [{ id }] = await db.insert(researchReports).values(values).$returningId();
    } else if (input.entity === "team") {
      const values = { fullName: input.fullName, statutoryRoleEn: input.statutoryRoleEn, statutoryRoleFr: input.statutoryRoleFr, operationalRoleEn: input.operationalRoleEn, operationalRoleFr: input.operationalRoleFr, biographyEn: input.biographyEn, biographyFr: input.biographyFr, expertiseEn: input.expertiseEn, expertiseFr: input.expertiseFr, photoPath: input.photoPath, sortOrder: input.sortOrder, publicApproved: false, ...workflow };
      if (id) await db.update(teamProfiles).set(values).where(eq(teamProfiles.id, id));
      else [{ id }] = await db.insert(teamProfiles).values(values).$returningId();
    } else if (input.entity === "policies") {
      const values = { titleEn: input.titleEn, titleFr: input.titleFr, version: input.version, approvedAt: input.approvedAt ? new Date(input.approvedAt) : null, filePath: input.filePath, ...workflow };
      if (id) await db.update(publicPolicies).set(values).where(eq(publicPolicies.id, id));
      else [{ id }] = await db.insert(publicPolicies).values(values).$returningId();
    } else {
      const values = { organisationName: input.organisationName, relationshipStage: input.relationshipStage, publicNotesEn: input.publicNotesEn, publicNotesFr: input.publicNotesFr, verified: input.verified, displayPublic: input.displayPublic, logoApproved: input.logoApproved, ...workflow };
      if (id) await db.update(collaborationRecords).set(values).where(eq(collaborationRecords.id, id));
      else [{ id }] = await db.insert(collaborationRecords).values(values).$returningId();
    }
    if (!id) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    await audit(ctx, input.id ? "update_draft" : "create_draft", input.entity, id);
    return { id };
  }),

  setStatus: staffQuery.input(z.object({
    entity: z.enum(["pages", "news", "programmes", "resources", "datasets", "events", "research", "team", "policies", "collaborations", "settings"]), id: z.number().int().positive(), status: statusSchema,
  })).mutation(async ({ ctx, input }) => {
    secure(ctx);
    const db = getDb();
    const roleMap: Record<typeof input.entity, Role[]> = {
      pages: editorRoles, news: editorRoles, programmes: ["programme_editor"], resources: editorRoles, datasets: ["data_reviewer"],
      events: editorRoles, research: editorRoles, team: [], policies: [], collaborations: [], settings: editorRoles,
    };
    allow(ctx, roleMap[input.entity]);
    const table = input.entity === "pages" ? pages
      : input.entity === "news" ? newsArticles
        : input.entity === "programmes" ? programmes
          : input.entity === "resources" ? resources
            : input.entity === "datasets" ? publicDatasets
              : input.entity === "events" ? events
                : input.entity === "research" ? researchReports
                  : input.entity === "team" ? teamProfiles
                    : input.entity === "policies" ? publicPolicies
                      : input.entity === "collaborations" ? collaborationRecords : siteSettings;
    const rows = await db.select().from(table).where(eq(table.id, input.id)).limit(1);
    const current = rows[0];
    if (!current) throw new TRPCError({ code: "NOT_FOUND" });
    if (input.status === "published" && current.status !== "approved") {
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Content must be approved before publication." });
    }
    if (input.status === "approved") {
      if (current.status !== "in_review") throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Submit for internal review before approval." });
      if (current.ownerId === ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "The author cannot approve their own content." });
    }
    if (input.status === "in_review" && !["draft", "approved"].includes(current.status)) {
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Only draft or approved content can enter review." });
    }
    const executivePublication = ["settings", "team", "policies", "collaborations"].includes(input.entity) || ("highRisk" in current && current.highRisk);
    if (executivePublication && input.status === "published") allow(ctx, []);
    if (input.entity === "settings" && input.status === "published" && !("draftValueText" in current && current.draftValueText)) {
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "No reviewed setting value is ready for publication." });
    }
    const values = {
      status: input.status,
      reviewedBy: input.status === "in_review" || input.status === "draft" ? null : input.status === "approved" ? ctx.user.id : current.reviewedBy,
      approvedBy: input.status === "approved" ? ctx.user.id : input.status === "draft" || input.status === "in_review" ? null : current.approvedBy,
      publishedAt: input.status === "published" ? new Date() : input.status === "draft" || input.status === "in_review" ? null : current.publishedAt,
    };
    await db.update(table).set(values).where(eq(table.id, input.id));
    if (input.entity === "settings" && input.status === "published" && "draftValueText" in current) {
      await db.update(siteSettings).set({ valueText: current.draftValueText ?? "", draftValueText: null, publicVisible: true }).where(eq(siteSettings.id, input.id));
    }
    if (input.entity === "team" && input.status === "published") {
      await db.update(teamProfiles).set({ publicApproved: true }).where(eq(teamProfiles.id, input.id));
    }
    await audit(ctx, `status_${input.status}`, input.entity, input.id, { previousStatus: current.status });
    return { ok: true };
  }),

  submissions: staffQuery.input(z.object({ kind: z.enum(["contacts", "volunteers", "partnerships", "pledges", "subscribers"]) })).query(async ({ ctx, input }) => {
    if (input.kind === "pledges") allow(ctx, ["finance_reviewer", "auditor"]);
    else allow(ctx, ["communications_editor", "programme_editor", "auditor"]);
    const db = getDb();
    if (input.kind === "contacts") return db.select().from(contactEnquiries).orderBy(desc(contactEnquiries.createdAt)).limit(250);
    if (input.kind === "volunteers") return db.select().from(volunteerApplications).orderBy(desc(volunteerApplications.createdAt)).limit(250);
    if (input.kind === "partnerships") return db.select().from(partnershipEnquiries).orderBy(desc(partnershipEnquiries.createdAt)).limit(250);
    if (input.kind === "pledges") return db.select().from(donationPledges).orderBy(desc(donationPledges.createdAt)).limit(250);
    return db.select({ id: newsletterSubscribers.id, email: newsletterSubscribers.email, language: newsletterSubscribers.language, subscriptionStatus: newsletterSubscribers.subscriptionStatus, consentAt: newsletterSubscribers.consentAt }).from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)).limit(250);
  }),

  reviewSubmission: staffQuery.input(z.object({
    kind: z.enum(["contacts", "volunteers", "partnerships"]), id: z.number().int().positive(),
    status: z.enum(["in_review", "responded", "accepted", "declined", "archived"]),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, ["communications_editor", "programme_editor"]);
    const db = getDb();
    if (input.kind === "contacts") {
      if (!["in_review", "responded", "archived"].includes(input.status)) throw new TRPCError({ code: "BAD_REQUEST" });
      await db.update(contactEnquiries).set({ reviewStatus: input.status as "in_review" | "responded" | "archived", reviewedBy: ctx.user.id }).where(eq(contactEnquiries.id, input.id));
    } else if (input.kind === "volunteers") {
      if (!["in_review", "accepted", "declined", "archived"].includes(input.status)) throw new TRPCError({ code: "BAD_REQUEST" });
      await db.update(volunteerApplications).set({ reviewStatus: input.status as "in_review" | "accepted" | "declined" | "archived", reviewedBy: ctx.user.id }).where(eq(volunteerApplications.id, input.id));
    } else {
      if (!["in_review", "responded", "archived"].includes(input.status)) throw new TRPCError({ code: "BAD_REQUEST" });
      await db.update(partnershipEnquiries).set({ reviewStatus: input.status as "in_review" | "responded" | "archived", reviewedBy: ctx.user.id }).where(eq(partnershipEnquiries.id, input.id));
    }
    await audit(ctx, `review_${input.status}`, input.kind, input.id);
    return { ok: true };
  }),

  reconcilePledge: staffQuery.input(z.object({
    id: z.number().int().positive(), status: z.enum(["confirmed", "cancelled", "rejected"]),
    confirmedAmountFcfa: z.number().int().nonnegative().optional(), reconciliationNote: z.string().trim().min(5).max(5000),
  })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, ["finance_reviewer"]);
    if (input.status === "confirmed" && !input.confirmedAmountFcfa) throw new TRPCError({ code: "BAD_REQUEST", message: "Confirmed amount is required." });
    const existing = await getDb().select({ id: donationPledges.id }).from(donationPledges).where(eq(donationPledges.id, input.id)).limit(1);
    if (!existing[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Pledge not found." });
    await getDb().update(donationPledges).set({
      pledgeStatus: input.status, confirmedAmountFcfa: input.status === "confirmed" ? input.confirmedAmountFcfa : null,
      confirmedAt: input.status === "confirmed" ? new Date() : null,
      financeReviewerId: ctx.user.id, reconciliationNote: input.reconciliationNote,
    }).where(eq(donationPledges.id, input.id));
    await audit(ctx, `pledge_${input.status}`, "pledge", input.id, { confirmedAmountFcfa: input.confirmedAmountFcfa });
    return { ok: true };
  }),

  notifications: staffQuery.query(async ({ ctx }) => {
    allow(ctx, ["communications_editor", "auditor"]);
    return getDb().select({
      id: notificationDeliveries.id, kind: notificationDeliveries.submissionKind, submissionId: notificationDeliveries.submissionId,
      type: notificationDeliveries.notificationType, recipient: notificationDeliveries.recipient, subject: notificationDeliveries.subject,
      status: notificationDeliveries.status, transport: notificationDeliveries.transport, attempts: notificationDeliveries.attempts,
      nextAttemptAt: notificationDeliveries.nextAttemptAt, providerMessageId: notificationDeliveries.providerMessageId,
      lastError: notificationDeliveries.lastError, sentAt: notificationDeliveries.sentAt, createdAt: notificationDeliveries.createdAt,
    }).from(notificationDeliveries).orderBy(desc(notificationDeliveries.createdAt)).limit(300);
  }),

  retryNotification: staffQuery.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    secure(ctx); allow(ctx, ["communications_editor"]);
    const result = await processNotification(input.id);
    await audit(ctx, "retry_notification", "notification", input.id, { transportAccepted: result.accepted });
    return result;
  }),

  processNotifications: staffQuery.mutation(async ({ ctx }) => {
    secure(ctx); allow(ctx, ["communications_editor"]);
    const results = await processDueNotifications();
    await audit(ctx, "process_notification_queue", "notification", undefined, { processed: results.length });
    return { processed: results.length, results };
  }),

  users: adminQuery.query(async () => getDb().select({ id: users.id, name: users.name, email: users.email, role: users.role, staffRole: users.staffRole, disabledAt: users.disabledAt, sessionRevokedAt: users.sessionRevokedAt, lastSignInAt: users.lastSignInAt }).from(users)),

  setStaffRole: adminQuery.input(z.object({ id: z.number().int().positive(), staffRole: z.enum(["staff", "super_admin", "communications_editor", "programme_editor", "data_reviewer", "finance_reviewer", "auditor"]) })).mutation(async ({ ctx, input }) => {
    secure(ctx);
    if (input.id === ctx.user.id && input.staffRole !== "super_admin") throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot remove your own executive access." });
    await getDb().update(users).set({ staffRole: input.staffRole, sessionRevokedAt: new Date() }).where(eq(users.id, input.id));
    await audit(ctx, "set_staff_role", "user", input.id, { staffRole: input.staffRole, sessionsRevoked: true });
    return { ok: true };
  }),

  setStaffAccess: adminQuery.input(z.object({ id: z.number().int().positive(), active: z.boolean() })).mutation(async ({ ctx, input }) => {
    secure(ctx);
    if (input.id === ctx.user.id && !input.active) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot deactivate your own account." });
    await getDb().update(users).set({ disabledAt: input.active ? null : new Date(), sessionRevokedAt: new Date() }).where(eq(users.id, input.id));
    await audit(ctx, input.active ? "activate_staff" : "deactivate_staff", "user", input.id, { sessionsRevoked: true });
    return { ok: true };
  }),

  audit: staffQuery.query(async () => getDb().select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(300)),
});
