import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { getDb } from "../queries/connection";
import { mediaStorage } from "../media-storage";
import { mediaAssets, newsArticles, programmes, redirects, resources } from "@db/schema";
import { pageDefinitions } from "../../src/content/site";
import { log } from "../lib/logger";
import { env } from "../lib/env";

const publicOrigin = () => env.publicOrigin;

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] ?? char);
}

export const publicRoutes = new Hono()
  .get("/robots.txt", (c) => c.text(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${publicOrigin()}/sitemap.xml\n`))
  .get("/api/media/:id", async (c) => {
    const id = Number(c.req.param("id"));
    if (!Number.isInteger(id) || id < 1) return c.notFound();
    const media = await getDb().query.mediaAssets.findFirst({ where: and(eq(mediaAssets.id, id), eq(mediaAssets.status, "published"), eq(mediaAssets.publicationApproved, true)) });
    if (!media) return c.notFound();
    const { url } = await mediaStorage.getPresignedUrl({ key: media.storageKey, download: c.req.query("download") === "1" });
    return c.redirect(url, 302);
  })
  .get("/sitemap.xml", async (c) => {
    const db = getDb();
    const [news, programmeRows, resourceRows] = await Promise.all([
      db.select({ slugEn: newsArticles.slugEn, slugFr: newsArticles.slugFr, date: newsArticles.publishedAt }).from(newsArticles).where(eq(newsArticles.status, "published")),
      db.select({ slugEn: programmes.slugEn, slugFr: programmes.slugFr, date: programmes.publishedAt }).from(programmes).where(eq(programmes.status, "published")),
      db.select({ slugEn: resources.slugEn, slugFr: resources.slugFr, date: resources.publishedAt }).from(resources).where(eq(resources.status, "published")),
    ]);
    const staticPaths = [
      ...pageDefinitions.flatMap((page) => [`/en/${page.en}`, `/fr/${page.fr}`]),
      "/en", "/fr", "/en/check", "/fr/check", "/en/search", "/fr/search",
    ];
    const urls = [
      ...staticPaths.map((path) => ({ path, date: null as Date | null })),
      ...news.flatMap((row) => [
        { path: `/en/news/${row.slugEn}`, date: row.date },
        { path: `/fr/actualites/${row.slugFr}`, date: row.date },
      ]),
      ...programmeRows.flatMap((row) => [
        { path: `/en/programmes/${row.slugEn}`, date: row.date },
        { path: `/fr/programmes/${row.slugFr}`, date: row.date },
      ]),
      ...resourceRows.flatMap((row) => [
        { path: `/en/resources/${row.slugEn}`, date: row.date },
        { path: `/fr/ressources/${row.slugFr}`, date: row.date },
      ]),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((row) => `<url><loc>${escapeXml(`${publicOrigin()}${row.path}`)}</loc>${row.date ? `<lastmod>${row.date.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`).join("")}</urlset>`;
    return c.text(xml, 200, { "content-type": "application/xml; charset=UTF-8" });
  });

type RedirectRow = { legacyPath: string; destination: string };
export type ActiveRedirectLoader = () => Promise<RedirectRow[]>;

const loadActiveRedirects: ActiveRedirectLoader = async () => getDb()
  .select({ legacyPath: redirects.legacyPath, destination: redirects.destination })
  .from(redirects)
  .where(eq(redirects.active, true));

let redirectCache: { at: number; rows: RedirectRow[] } = { at: 0, rows: [] };

export function resetLegacyRedirectCacheForTests() {
  redirectCache = { at: 0, rows: [] };
}

export async function findLegacyRedirect(path: string, load: ActiveRedirectLoader = loadActiveRedirects) {
  if (Date.now() - redirectCache.at > 60_000) {
    try {
      redirectCache = { at: Date.now(), rows: await load() };
    } catch (error) {
      // A redirect-store outage must not convert every public 404 into a 500.
      // Reuse the last good rows, or cache an empty miss briefly to avoid a
      // database connection attempt on every static/unknown request.
      redirectCache = { at: Date.now(), rows: redirectCache.rows };
      log.error("legacy redirect lookup failed", {
        path,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return redirectCache.rows.find((row) => row.legacyPath === path)?.destination;
}
