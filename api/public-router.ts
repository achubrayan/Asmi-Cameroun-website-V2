import { and, desc, eq, like, or } from "drizzle-orm";
import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  collaborationRecords,
  donationPledges,
  events,
  newsArticles,
  pageBlocks,
  pages,
  programmes,
  publicDatasets,
  publicPolicies,
  researchReports,
  resources,
  siteSettings,
  teamProfiles,
} from "@db/schema";

const language = z.enum(["en", "fr"]);
const slugInput = z.object({ slug: z.string().min(1).max(180), language });

export const PUBLIC_DATASET_SMALL_CELL_MINIMUM = 5;

const datasetSchema = z.object({
  label: z.string().max(180),
  unit: z.string().max(80),
  points: z.array(z.object({ label: z.string().max(120), value: z.number().finite().min(0) })).max(100),
});

// Public dashboard values are aggregate counts. Positive groups below the
// publication threshold are removed server-side before charts, tables or CSV
// exports can access them. Zero remains a valid aggregate value.
export function suppressSmallDatasetCells(points: Array<{ label: string; value: number }>) {
  return points.filter((point) => point.value === 0 || point.value >= PUBLIC_DATASET_SMALL_CELL_MINIMUM);
}

export const publicRouter = createRouter({
  home: publicQuery.query(async () => {
    const db = getDb();
    const [news, programmeRows] = await Promise.all([
      db.select().from(newsArticles).where(eq(newsArticles.status, "published")).orderBy(desc(newsArticles.publishedAt)).limit(3),
      db.select().from(programmes).where(and(eq(programmes.status, "published"), eq(programmes.featured, true))).orderBy(programmes.id).limit(3),
    ]);
    return { news, programmes: programmeRows };
  }),

  page: publicQuery.input(slugInput).query(async ({ input }) => {
    const column = input.language === "en" ? pages.slugEn : pages.slugFr;
    const rows = await getDb().select().from(pages).where(and(eq(column, input.slug), eq(pages.status, "published"))).limit(1);
    if (!rows[0]) return null;
    const blocks = await getDb().select().from(pageBlocks).where(and(eq(pageBlocks.pageId, rows[0].id), eq(pageBlocks.visible, true))).orderBy(pageBlocks.sortOrder);
    return { ...rows[0], blocks: blocks.map((block) => {
      try { return { ...block, configEn: JSON.parse(block.configEn) as Record<string, unknown>, configFr: JSON.parse(block.configFr) as Record<string, unknown> }; }
      catch { return { ...block, visible: false, configEn: {}, configFr: {} }; }
    }).filter((block) => block.visible) };
  }),

  programmes: publicQuery.query(async () => getDb().select().from(programmes)
    .where(eq(programmes.status, "published")).orderBy(programmes.id)),

  programme: publicQuery.input(slugInput).query(async ({ input }) => {
    const column = input.language === "en" ? programmes.slugEn : programmes.slugFr;
    const rows = await getDb().select().from(programmes).where(and(eq(column, input.slug), eq(programmes.status, "published"))).limit(1);
    return rows[0] ?? null;
  }),

  news: publicQuery.input(z.object({ category: z.string().max(160).optional(), language }).optional()).query(async ({ input }) => {
    const rows = await getDb().select().from(newsArticles).where(eq(newsArticles.status, "published")).orderBy(desc(newsArticles.publishedAt));
    if (!input?.category) return rows;
    return rows.filter((row) => (input.language === "fr" ? row.categoryFr : row.categoryEn) === input.category);
  }),

  article: publicQuery.input(slugInput).query(async ({ input }) => {
    const column = input.language === "en" ? newsArticles.slugEn : newsArticles.slugFr;
    const rows = await getDb().select().from(newsArticles).where(and(eq(column, input.slug), eq(newsArticles.status, "published"))).limit(1);
    return rows[0] ?? null;
  }),

  resources: publicQuery.input(z.object({ query: z.string().trim().max(120).optional(), category: z.string().max(160).optional(), language })).query(async ({ input }) => {
    const rows = await getDb().select().from(resources).where(eq(resources.status, "published")).orderBy(resources.id);
    const query = input.query?.toLocaleLowerCase();
    return rows.filter((row) => {
      const category = input.language === "en" ? row.categoryEn : row.categoryFr;
      if (input.category && category !== input.category) return false;
      if (!query) return true;
      const haystack = input.language === "en"
        ? `${row.titleEn} ${row.summaryEn} ${row.bodyEn} ${row.categoryEn}`
        : `${row.titleFr} ${row.summaryFr} ${row.bodyFr} ${row.categoryFr}`;
      return haystack.toLocaleLowerCase().includes(query);
    });
  }),

  resource: publicQuery.input(slugInput).query(async ({ input }) => {
    const column = input.language === "en" ? resources.slugEn : resources.slugFr;
    const rows = await getDb().select().from(resources).where(and(eq(column, input.slug), eq(resources.status, "published"))).limit(1);
    return rows[0] ?? null;
  }),

  research: publicQuery.query(async () => getDb().select().from(researchReports)
    .where(eq(researchReports.status, "published")).orderBy(desc(researchReports.publishedAt))),

  events: publicQuery.query(async () => getDb().select().from(events)
    .where(eq(events.status, "published")).orderBy(desc(events.startsAt))),

  team: publicQuery.query(async () => getDb().select().from(teamProfiles)
    .where(and(eq(teamProfiles.status, "published"), eq(teamProfiles.publicApproved, true))).orderBy(teamProfiles.sortOrder)),

  policies: publicQuery.query(async () => getDb().select().from(publicPolicies)
    .where(eq(publicPolicies.status, "published")).orderBy(publicPolicies.approvedAt)),

  collaborations: publicQuery.query(async () => getDb().select().from(collaborationRecords)
    .where(and(eq(collaborationRecords.status, "published"), eq(collaborationRecords.verified, true), eq(collaborationRecords.displayPublic, true)))),

  datasets: publicQuery.query(async () => {
    const rows = await getDb().select().from(publicDatasets).where(eq(publicDatasets.status, "published")).orderBy(desc(publicDatasets.publishedAt));
    return rows.flatMap((row) => {
      try {
        const parsed = datasetSchema.safeParse(JSON.parse(row.dataJson));
        if (!parsed.success) return [];
        return [{ ...row, data: { ...parsed.data, points: suppressSmallDatasetCells(parsed.data.points) } }];
      } catch {
        // A malformed record must never break the public dashboard. It remains
        // unavailable until a data reviewer corrects and re-approves it.
        return [];
      }
    });
  }),

  settings: publicQuery.query(async () => {
    const rows = await getDb().select({ key: siteSettings.settingKey, value: siteSettings.valueText }).from(siteSettings)
      .where(and(eq(siteSettings.publicVisible, true), eq(siteSettings.status, "published")));
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }),

  supportTotals: publicQuery.query(async () => {
    const db = getDb();
    const [pledges, settings] = await Promise.all([
      db.select({ status: donationPledges.pledgeStatus, amount: donationPledges.amountFcfa, confirmed: donationPledges.confirmedAmountFcfa }).from(donationPledges),
      db.select().from(siteSettings).where(eq(siteSettings.settingKey, "contribution_target_fcfa")).limit(1),
    ]);
    const confirmed = pledges.filter((p) => p.status === "confirmed").reduce((sum, p) => sum + (p.confirmed ?? p.amount), 0);
    const pendingRows = pledges.filter((p) => p.status === "pledged");
    const pledged = pendingRows.reduce((sum, p) => sum + p.amount, 0);
    return { confirmed, pledged, openPledges: pendingRows.length, target: Number(settings[0]?.valueText ?? 2880000) };
  }),

  translate: publicQuery.input(z.object({ path: z.string().trim().min(3).max(500).regex(/^\/(en|fr)\//) })).query(async ({ input }) => {
    const current = input.path.startsWith("/fr/") ? "fr" : "en";
    const target = current === "en" ? "fr" : "en";
    const parts = input.path.replace(/^\/(en|fr)\//, "").split("/");
    if (parts.length !== 2) return null;
    const [collection, slug] = parts;
    const db = getDb();
    if (collection === "news" || collection === "actualites") {
      const rows = await db.select({ slugEn: newsArticles.slugEn, slugFr: newsArticles.slugFr }).from(newsArticles)
        .where(and(eq(current === "en" ? newsArticles.slugEn : newsArticles.slugFr, slug), eq(newsArticles.status, "published"))).limit(1);
      return rows[0] ? { path: `/${target}/${target === "en" ? "news" : "actualites"}/${rows[0][target === "en" ? "slugEn" : "slugFr"]}` } : null;
    }
    if (collection === "resources" || collection === "ressources") {
      const rows = await db.select({ slugEn: resources.slugEn, slugFr: resources.slugFr }).from(resources)
        .where(and(eq(current === "en" ? resources.slugEn : resources.slugFr, slug), eq(resources.status, "published"))).limit(1);
      return rows[0] ? { path: `/${target}/${target === "en" ? "resources" : "ressources"}/${rows[0][target === "en" ? "slugEn" : "slugFr"]}` } : null;
    }
    if (collection === "programmes") {
      const rows = await db.select({ slugEn: programmes.slugEn, slugFr: programmes.slugFr }).from(programmes)
        .where(and(eq(current === "en" ? programmes.slugEn : programmes.slugFr, slug), eq(programmes.status, "published"))).limit(1);
      return rows[0] ? { path: `/${target}/programmes/${rows[0][target === "en" ? "slugEn" : "slugFr"]}` } : null;
    }
    return null;
  }),

  search: publicQuery.input(z.object({ query: z.string().trim().min(2).max(120), language })).query(async ({ input }) => {
    const db = getDb();
    const q = `%${input.query}%`;
    const title = input.language === "en" ? pages.titleEn : pages.titleFr;
    const summary = input.language === "en" ? pages.summaryEn : pages.summaryFr;
    const newsTitle = input.language === "en" ? newsArticles.titleEn : newsArticles.titleFr;
    const newsSummary = input.language === "en" ? newsArticles.excerptEn : newsArticles.excerptFr;
    const programmeTitle = input.language === "en" ? programmes.titleEn : programmes.titleFr;
    const programmeSummary = input.language === "en" ? programmes.summaryEn : programmes.summaryFr;
    const resourceTitle = input.language === "en" ? resources.titleEn : resources.titleFr;
    const resourceSummary = input.language === "en" ? resources.summaryEn : resources.summaryFr;
    const [pageRows, newsRows, programmeRows, resourceRows] = await Promise.all([
      db.select().from(pages).where(and(eq(pages.status, "published"), or(like(title, q), like(summary, q)))).limit(20),
      db.select().from(newsArticles).where(and(eq(newsArticles.status, "published"), or(like(newsTitle, q), like(newsSummary, q)))).limit(20),
      db.select().from(programmes).where(and(eq(programmes.status, "published"), or(like(programmeTitle, q), like(programmeSummary, q)))).limit(20),
      db.select().from(resources).where(and(eq(resources.status, "published"), or(like(resourceTitle, q), like(resourceSummary, q)))).limit(20),
    ]);
    const slug = (row: { slugEn: string; slugFr: string }) => input.language === "en" ? row.slugEn : row.slugFr;
    const prefix = `/${input.language}`;
    return [
      ...pageRows.map((row) => ({ type: "page", title: input.language === "en" ? row.titleEn : row.titleFr, summary: input.language === "en" ? row.summaryEn : row.summaryFr, path: `${prefix}/${slug(row)}` })),
      ...newsRows.map((row) => ({ type: "news", title: input.language === "en" ? row.titleEn : row.titleFr, summary: input.language === "en" ? row.excerptEn : row.excerptFr, path: `${prefix}/${input.language === "en" ? "news" : "actualites"}/${slug(row)}` })),
      ...programmeRows.map((row) => ({ type: "programme", title: input.language === "en" ? row.titleEn : row.titleFr, summary: input.language === "en" ? row.summaryEn : row.summaryFr, path: `${prefix}/programmes/${slug(row)}` })),
      ...resourceRows.map((row) => ({ type: "resource", title: input.language === "en" ? row.titleEn : row.titleFr, summary: input.language === "en" ? row.summaryEn : row.summaryFr, path: `${prefix}/${input.language === "en" ? "resources" : "ressources"}/${slug(row)}` })),
    ];
  }),
});
