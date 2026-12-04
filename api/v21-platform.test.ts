import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { appRouter } from "./router";
import { getDb } from "./queries/connection";
import { notifySubmission } from "./notifications";
import { auditLogs, contactEnquiries, newsArticles, notificationDeliveries, pageBlocks, pages, programmes, publicDatasets, siteSettings, users, type User } from "@db/schema";

const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const request = () => new Request("https://asmi.test/api/trpc", { headers: { origin: "https://asmi.test", host: "asmi.test", "x-forwarded-for": `203.0.113.${Math.floor(Math.random() * 200) + 1}` } });
const api = (user?: User) => appRouter.createCaller({ req: request(), resHeaders: new Headers(), user });
let author: User, reviewer: User, executive: User, programmeAuthor: User, programmeReviewer: User, dataAuthor: User, dataReviewer: User, target: User;
let newsId: number | undefined, programmeId: number | undefined, datasetId: number | undefined, settingId: number | undefined, contactId: number | undefined;
let homeId = 0;
let homeOriginal: typeof pages.$inferSelect | undefined;
let homeBlocksOriginal: Array<typeof pageBlocks.$inferSelect> = [];
const createdUsers: number[] = [];
const notificationIds: number[] = [];

async function createUser(scope: string, staffRole: User["staffRole"], role: User["role"] = "user") {
  const [{ id }] = await getDb().insert(users).values({ unionId: `v21-${scope}-${run}`, name: `V21 ${scope}`, email: `${scope}-${run}@example.org`, role, staffRole }).$returningId();
  createdUsers.push(id);
  return (await getDb().select().from(users).where(eq(users.id, id)).limit(1))[0];
}

beforeAll(async () => {
  process.env.EMAIL_TRANSPORT = "mock";
  [author, reviewer, executive, programmeAuthor, programmeReviewer, dataAuthor, dataReviewer, target] = await Promise.all([
    createUser("author", "communications_editor"), createUser("reviewer", "communications_editor"), createUser("executive", "super_admin", "admin"),
    createUser("programme-author", "programme_editor"), createUser("programme-reviewer", "programme_editor"),
    createUser("data-author", "data_reviewer"), createUser("data-reviewer", "data_reviewer"), createUser("target", "staff"),
  ]);
  const home = await getDb().select().from(pages).where(eq(pages.slugEn, "home")).limit(1);
  homeOriginal = home[0];
  homeId = homeOriginal?.id ?? 0;
  if (homeId) homeBlocksOriginal = await getDb().select().from(pageBlocks).where(eq(pageBlocks.pageId, homeId)).orderBy(pageBlocks.sortOrder);
});

afterAll(async () => {
  const db = getDb();
  if (homeId && homeOriginal) {
    await db.delete(pageBlocks).where(eq(pageBlocks.pageId, homeId));
    if (homeBlocksOriginal.length) await db.insert(pageBlocks).values(homeBlocksOriginal.map(({ id, createdAt, updatedAt, ...block }) => {
      void id; void createdAt; void updatedAt;
      return block;
    }));
    await db.update(pages).set({ titleEn: homeOriginal.titleEn, titleFr: homeOriginal.titleFr, summaryEn: homeOriginal.summaryEn, summaryFr: homeOriginal.summaryFr, bodyEn: homeOriginal.bodyEn, bodyFr: homeOriginal.bodyFr, status: homeOriginal.status, ownerId: homeOriginal.ownerId, reviewedBy: homeOriginal.reviewedBy, approvedBy: homeOriginal.approvedBy, publishedAt: homeOriginal.publishedAt }).where(eq(pages.id, homeId));
  }
  if (newsId) await db.delete(newsArticles).where(eq(newsArticles.id, newsId));
  if (programmeId) await db.delete(programmes).where(eq(programmes.id, programmeId));
  if (datasetId) await db.delete(publicDatasets).where(eq(publicDatasets.id, datasetId));
  if (settingId) await db.delete(siteSettings).where(eq(siteSettings.id, settingId));
  if (notificationIds.length) await db.delete(notificationDeliveries).where(inArray(notificationDeliveries.id, notificationIds));
  if (contactId) await db.delete(contactEnquiries).where(eq(contactEnquiries.id, contactId));
  if (createdUsers.length) {
    await db.delete(auditLogs).where(inArray(auditLogs.actorId, createdUsers));
    await db.delete(users).where(inArray(users.id, createdUsers));
  }
});

describe("version 2.1 editorial and operational controls", () => {
  it("edits, reorders and publishes homepage sections without exposing a draft", async () => {
    expect(homeOriginal?.status).toBe("published");
    const original = homeBlocksOriginal.find((block) => block.blockKey === "home-hero");
    expect(original).toBeTruthy();
    const configEn = JSON.parse(original!.configEn) as Record<string, unknown>;
    const configFr = JSON.parse(original!.configFr) as Record<string, unknown>;
    configEn.title = "Automated reviewed homepage verification";
    configFr.title = "Vérification automatisée et revue de l’accueil";
    const next = homeBlocksOriginal.map((block) => ({ blockKey: block.blockKey, blockType: block.blockType, sortOrder: block.blockKey === "home-hero" ? 0 : block.sortOrder + 1, visible: block.visible, configEn: block.blockKey === "home-hero" ? configEn : JSON.parse(block.configEn) as Record<string, unknown>, configFr: block.blockKey === "home-hero" ? configFr : JSON.parse(block.configFr) as Record<string, unknown> }));
    await api(author).admin.saveBlocks({ pageId: homeId, blocks: next });
    expect(await api().public.page({ slug: "home", language: "en" })).toBeNull();
    await api(author).admin.setStatus({ entity: "pages", id: homeId, status: "in_review" });
    await expect(api(author).admin.setStatus({ entity: "pages", id: homeId, status: "approved" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(reviewer).admin.setStatus({ entity: "pages", id: homeId, status: "approved" });
    await expect(api(reviewer).admin.setStatus({ entity: "pages", id: homeId, status: "published" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(executive).admin.setStatus({ entity: "pages", id: homeId, status: "published" });
    const published = await api().public.page({ slug: "home", language: "en" });
    expect(published?.blocks.find((block) => block.blockKey === "home-hero")?.configEn.title).toBe("Automated reviewed homepage verification");
  });

  it("publishes a bilingual article through independent review", async () => {
    const saved = await api(author).admin.saveNews({ slugEn: `workflow-article-${run}`, slugFr: `article-flux-${run}`, titleEn: "Workflow article", titleFr: "Article du flux", summaryEn: "A non-sensitive bilingual editorial workflow test.", summaryFr: "Un test éditorial bilingue sans information sensible.", bodyEn: "English reviewed body", bodyFr: "Corps français revu", categoryEn: "Institutional", categoryFr: "Institutionnel", featured: false });
    newsId = saved.id;
    await api(author).admin.setStatus({ entity: "news", id: newsId, status: "in_review" });
    await api(reviewer).admin.setStatus({ entity: "news", id: newsId, status: "approved" });
    await api(reviewer).admin.setStatus({ entity: "news", id: newsId, status: "published" });
    expect((await api().public.article({ slug: `workflow-article-${run}`, language: "en" }))?.bodyEn).toBe("English reviewed body");
    expect((await api().public.article({ slug: `article-flux-${run}`, language: "fr" }))?.bodyFr).toBe("Corps français revu");
  });

  it("keeps programme background, objectives and activities distinct", async () => {
    const saved = await api(programmeAuthor).admin.saveProgramme({ slugEn: `programme-workflow-${run}`, slugFr: `programme-flux-${run}`, titleEn: "Programme workflow", titleFr: "Flux de programme", summaryEn: "A programme editing and review workflow test.", summaryFr: "Un test de modification et de revue de programme.", bodyEn: "Background only", bodyFr: "Contexte uniquement", objectivesEn: "Objective only", objectivesFr: "Objectif uniquement", activitiesEn: "Activity only", activitiesFr: "Activité uniquement", implementationStatus: "under_development", pillar: "prevention", featured: false });
    programmeId = saved.id;
    const draft = await getDb().select().from(programmes).where(eq(programmes.id, programmeId)).limit(1);
    expect(draft[0].backgroundEn).toBe("Background only");
    expect(draft[0].objectivesEn).toBe("Objective only");
    expect(draft[0].activitiesEn).toBe("Activity only");
    await api(programmeAuthor).admin.setStatus({ entity: "programmes", id: programmeId, status: "in_review" });
    await api(programmeReviewer).admin.setStatus({ entity: "programmes", id: programmeId, status: "approved" });
    await api(programmeReviewer).admin.setStatus({ entity: "programmes", id: programmeId, status: "published" });
    expect((await api().public.programme({ slug: `programme-workflow-${run}`, language: "en" }))?.implementationStatus).toBe("under_development");
  });

  it("keeps a global setting draft private until independent executive publication", async () => {
    const saved = await api(author).admin.saveSetting({ settingKey: "default_seo_description_en", value: "Reviewed test description that must not appear while still a draft." });
    settingId = saved.id;
    expect((await api().public.settings()).default_seo_description_en).toBeUndefined();
    await api(author).admin.setStatus({ entity: "settings", id: settingId, status: "in_review" });
    await api(reviewer).admin.setStatus({ entity: "settings", id: settingId, status: "approved" });
    await expect(api(reviewer).admin.setStatus({ entity: "settings", id: settingId, status: "published" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await api(executive).admin.setStatus({ entity: "settings", id: settingId, status: "published" });
    expect((await api().public.settings()).default_seo_description_en).toContain("Reviewed test description");
  });

  it("publishes approved aggregates while suppressing unsafe small cells", async () => {
    const saved = await api(dataAuthor).admin.saveDataset({ titleEn: "Small-cell safety test", titleFr: "Test de suppression des petits groupes", descriptionEn: "Synthetic automated test record, removed after verification.", descriptionFr: "Enregistrement synthétique de test automatisé, supprimé après vérification.", sourceLabel: "Automated verification only", methodology: "Synthetic values used exclusively to test server-side publication safeguards; not institutional evidence.", aggregationLevel: "Test aggregate", categoryEn: "Verification", categoryFr: "Vérification", data: { label: "Test counts", unit: "records", points: [{ label: "Unsafe", value: 4 }, { label: "Safe", value: 8 }, { label: "Zero", value: 0 }] } });
    datasetId = saved.id;
    await api(dataAuthor).admin.setStatus({ entity: "datasets", id: datasetId, status: "in_review" });
    await api(dataReviewer).admin.setStatus({ entity: "datasets", id: datasetId, status: "approved" });
    await api(dataReviewer).admin.setStatus({ entity: "datasets", id: datasetId, status: "published" });
    const published = (await api().public.datasets()).find((row) => row.id === datasetId);
    expect(published?.data.points).toEqual([{ label: "Safe", value: 8 }, { label: "Zero", value: 0 }]);
  });

  it("records restricted form review and audit attribution", async () => {
    const created = await api().forms.contact({ name: "Review Queue Test", email: `review-${run}@example.org`, category: "general", message: "A non-sensitive review queue verification message.", language: "en", consent: true });
    contactId = Number(created.reference.split("-").at(-1));
    await api(author).admin.reviewSubmission({ kind: "contacts", id: contactId, status: "in_review" });
    const row = (await getDb().select().from(contactEnquiries).where(eq(contactEnquiries.id, contactId)).limit(1))[0];
    expect(row.reviewStatus).toBe("in_review");
    expect(row.reviewedBy).toBe(author.id);
    const notices = await getDb().select().from(notificationDeliveries).where(eq(notificationDeliveries.submissionId, contactId));
    notificationIds.push(...notices.map((row) => row.id));
  });

  it("queues minimal mock notifications and records transport acceptance honestly", async () => {
    const submissionId = 980000 + Math.floor(Math.random() * 1000);
    const result = await notifySubmission("protection_guidance", submissionId);
    expect(result).toEqual({ delivered: true, reason: "transport_accepted" });
    const rows = await getDb().select().from(notificationDeliveries).where(eq(notificationDeliveries.submissionId, submissionId));
    notificationIds.push(...rows.map((row) => row.id));
    expect(rows[0].status).toBe("sent");
    expect(rows[0].transport).toBe("mock");
    expect(rows[0].providerMessageId).toMatch(/^mock-/);
    expect(rows[0].textBody).not.toContain("Test Protection");
    expect(rows[0].textBody).not.toContain("@");
    expect(rows[0].textBody).toContain(`/admin?review=protection_guidance&id=${submissionId}`);
  });

  it("records a retryable failure when no transport is configured", async () => {
    process.env.EMAIL_TRANSPORT = "disabled";
    const submissionId = 990000 + Math.floor(Math.random() * 1000);
    const result = await notifySubmission("contact", submissionId);
    expect(result.delivered).toBe(false);
    const rows = await getDb().select().from(notificationDeliveries).where(eq(notificationDeliveries.submissionId, submissionId));
    notificationIds.push(...rows.map((row) => row.id));
    expect(rows[0].status).toBe("retry_scheduled");
    expect(rows[0].lastError).toContain("No email transport");
    process.env.EMAIL_TRANSPORT = "mock";
  });

  it("revokes sessions on role changes and supports staff deactivation", async () => {
    await expect(api(executive).admin.setStaffAccess({ id: executive.id, active: false })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await api(executive).admin.setStaffRole({ id: target.id, staffRole: "auditor" });
    let row = (await getDb().select().from(users).where(eq(users.id, target.id)).limit(1))[0];
    expect(row.staffRole).toBe("auditor");
    expect(row.sessionRevokedAt).toBeTruthy();
    await api(executive).admin.setStaffAccess({ id: target.id, active: false });
    row = (await getDb().select().from(users).where(eq(users.id, target.id)).limit(1))[0];
    expect(row.disabledAt).toBeTruthy();
  });
});
