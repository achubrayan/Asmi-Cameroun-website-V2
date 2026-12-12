import { createHash } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../queries/connection";
import { newsArticles, pageBlocks, pages, programmes, researchReports, resources } from "@db/schema";
import { pageDefinitions, type Lang, type PageDefinition } from "../../src/content/site";
import { frenchPages } from "../../src/content/fr";
import { env } from "./env";

const SITE_ORIGIN = env.publicOrigin;
const DEFAULT_IMAGE = "/assets/icons/icon-512.png";

type Seo = {
  title: string;
  description: string;
  lang: Lang;
  path: string;
  alternatePath: string;
  body: string;
  image?: string;
  article?: { publishedAt: Date | null; modifiedAt: Date | null; section: string };
};

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[<>&'"]/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}

function localUrl(value: string | null | undefined, fallback = DEFAULT_IMAGE) {
  return value && /^\/(assets|api\/media)\//.test(value) && !value.startsWith("//") ? `${SITE_ORIGIN}${value}` : `${SITE_ORIGIN}${fallback}`;
}

function paragraphs(value: string | null | undefined) {
  return (value ?? "").split(/\n{2,}/).filter(Boolean).map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`).join("");
}

function navigation(lang: Lang) {
  const items: Array<[string, string, string, string]> = lang === "en"
    ? [["About", "about", "À propos", "a-propos"], ["Our work", "work", "Notre action", "notre-travail"], ["Programmes", "programmes", "Programmes", "programmes"], ["News", "news", "Actualités", "actualites"], ["Resources", "resources", "Ressources", "ressources"], ["Contact", "contact", "Contact", "contact"]]
    : [["About", "about", "À propos", "a-propos"], ["Our work", "work", "Notre action", "notre-travail"], ["Programmes", "programmes", "Programmes", "programmes"], ["News", "news", "Actualités", "actualites"], ["Resources", "resources", "Ressources", "ressources"], ["Contact", "contact", "Contact", "contact"]];
  return `<nav aria-label="${lang === "en" ? "Primary navigation" : "Navigation principale"}"><a href="/${lang}">${lang === "en" ? "Home" : "Accueil"}</a>${items.map((item) => `<a href="/${lang}/${item[lang === "en" ? 1 : 3]}">${escapeHtml(item[lang === "en" ? 0 : 2])}</a>`).join("")}</nav>`;
}

function pageSeo(definition: PageDefinition, lang: Lang, row?: typeof pages.$inferSelect, blockRows: Array<typeof pageBlocks.$inferSelect> = []): Seo {
  const local = lang === "fr" ? frenchPages[definition.key] ?? definition : definition;
  const title = row ? (lang === "en" ? row.titleEn : row.titleFr) : local.title;
  const description = row ? (lang === "en" ? row.summaryEn : row.summaryFr) : local.intro;
  const sections = local.sections;
  const blocks = blockRows.flatMap((block) => {
    try {
      const config: unknown = JSON.parse(lang === "en" ? block.configEn : block.configFr);
      if (!config || typeof config !== "object" || Array.isArray(config)) return [];
      const record = config as Record<string, unknown>;
      const heading = typeof record.title === "string" ? `<h2>${escapeHtml(record.title)}</h2>` : "";
      const body = typeof record.body === "string" ? paragraphs(record.body) : "";
      const items = Array.isArray(record.items) ? record.items.flatMap((item) => item && typeof item === "object" && "title" in item && typeof item.title === "string" ? [`<section><h3>${escapeHtml(item.title)}</h3>${"body" in item && typeof item.body === "string" ? paragraphs(item.body) : ""}</section>`] : []) : [];
      return [`<section>${heading}${body}${items.join("")}</section>`];
    } catch { return []; }
  });
  const body = `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${row && (lang === "en" ? row.bodyEn : row.bodyFr) ? paragraphs(lang === "en" ? row.bodyEn : row.bodyFr) : sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${paragraphs(section.body)}${section.bullets ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>` : ""}</section>`).join("")}${blocks.join("")}`;
  return { title, description, lang, path: `/${lang}/${definition[lang]}`, alternatePath: `/${lang === "en" ? "fr" : "en"}/${definition[lang === "en" ? "fr" : "en"]}`, body };
}

async function publishedPage(slug: string, lang: Lang) {
  const db = getDb();
  const rows = await db.select().from(pages).where(and(eq(lang === "en" ? pages.slugEn : pages.slugFr, slug), eq(pages.status, "published"))).limit(1);
  if (!rows[0]) return null;
  const blocks = await db.select().from(pageBlocks).where(and(eq(pageBlocks.pageId, rows[0].id), eq(pageBlocks.visible, true))).orderBy(pageBlocks.sortOrder);
  return { row: rows[0], blocks };
}

async function homeSeo(lang: Lang): Promise<Seo | null> {
  const result = await publishedPage(lang === "en" ? "home" : "accueil", lang);
  if (!result) return null;
  const hero = result.blocks.find((block) => block.blockType === "hero");
  let config: Record<string, unknown> = {};
  try { const parsed: unknown = JSON.parse(hero ? (lang === "en" ? hero.configEn : hero.configFr) : "{}"); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) config = parsed as Record<string, unknown>; } catch { /* use reviewed page fields */ }
  const fallbackTitle = lang === "en" ? "Safer decisions. Stronger protection. Evidence with dignity." : "Des décisions plus sûres. Une protection renforcée. Des données dans la dignité.";
  const title = typeof config.title === "string" ? config.title : (lang === "en" ? result.row.titleEn : result.row.titleFr) || fallbackTitle;
  const description = typeof config.intro === "string" ? config.intro : (lang === "en" ? result.row.summaryEn : result.row.summaryFr);
  const slogan = typeof config.slogan === "string" ? config.slogan : lang === "en" ? "Check Before You Pay. Check Before You Travel." : "Vérifiez avant de payer. Vérifiez avant de voyager.";
  const definition: PageDefinition = { key: "home", en: "", fr: "", title, intro: description, eyebrow: "ASMI-Cameroun", sections: [] };
  const seo = pageSeo(definition, lang, result.row, result.blocks.filter((block) => block.blockType !== "hero"));
  return { ...seo, title, description, path: `/${lang}`, alternatePath: lang === "en" ? "/fr" : "/en", body: `<h1>${escapeHtml(title)}</h1><p><strong>${escapeHtml(slogan)}</strong></p><p>${escapeHtml(description)}</p>${seo.body.replace(`<h1>${escapeHtml(lang === "en" ? result.row.titleEn : result.row.titleFr)}</h1><p>${escapeHtml(description)}</p>`, "")}` };
}

async function resolveSeo(pathname: string): Promise<{ seo: Seo; status: 200 | 404 } | null> {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (["/", "/login", "/unsubscribe"].includes(clean) || clean.startsWith("/admin")) return null;
  const match = clean.match(/^\/(en|fr)(?:\/(.*))?$/);
  if (!match) return { status: 404, seo: { title: "Page not found", description: "The requested page is not publicly available.", lang: "en", path: clean, alternatePath: "/en", body: "<h1>Page not found</h1><p>The requested page is not publicly available.</p>" } };
  const lang = match[1] as Lang;
  const rest = match[2] ?? "";
  if (!rest) {
    const seo = await homeSeo(lang);
    if (seo) return { seo, status: 200 };
  }
  if (rest === "check" || rest === "search") {
    const title = rest === "check" ? (lang === "en" ? "Check Before You Pay. Check Before You Travel." : "Vérifiez avant de payer. Vérifiez avant de voyager.") : (lang === "en" ? "Search institutional content" : "Rechercher le contenu institutionnel");
    return { status: 200, seo: { title, description: title, lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}/${rest}`, body: `<h1>${escapeHtml(title)}</h1><p>${lang === "en" ? "Use ASMI’s public institutional information and practical prevention guidance. No online check can guarantee that an offer is genuine." : "Utilisez les informations institutionnelles et les conseils pratiques de prévention d’ASMI. Aucune vérification en ligne ne garantit l’authenticité d’une offre."}</p>` } };
  }
  const parts = rest.split("/");
  const db = getDb();
  if (parts.length === 2) {
    const [collection, slug] = parts;
    if (collection === "programmes") {
      const rows = await db.select().from(programmes).where(and(eq(lang === "en" ? programmes.slugEn : programmes.slugFr, slug), eq(programmes.status, "published"))).limit(1);
      const row = rows[0];
      if (row) {
        const other = lang === "en" ? row.slugFr : row.slugEn;
        return { status: 200, seo: { title: lang === "en" ? row.titleEn : row.titleFr, description: lang === "en" ? row.summaryEn : row.summaryFr, lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}/programmes/${other}`, body: `<h1>${escapeHtml(lang === "en" ? row.titleEn : row.titleFr)}</h1><p>${escapeHtml(lang === "en" ? row.summaryEn : row.summaryFr)}</p>${paragraphs(lang === "en" ? row.backgroundEn : row.backgroundFr)}<h2>${lang === "en" ? "Implementation status" : "Statut de mise en œuvre"}</h2><p>${escapeHtml(row.implementationStatus)}</p>` } };
      }
    }
    if (collection === (lang === "en" ? "news" : "actualites")) {
      const rows = await db.select().from(newsArticles).where(and(eq(lang === "en" ? newsArticles.slugEn : newsArticles.slugFr, slug), eq(newsArticles.status, "published"))).limit(1);
      const row = rows[0];
      if (row) {
        const title = lang === "en" ? row.titleEn : row.titleFr;
        const description = lang === "en" ? row.excerptEn : row.excerptFr;
        return { status: 200, seo: { title, description, lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}/${lang === "en" ? "actualites" : "news"}/${lang === "en" ? row.slugFr : row.slugEn}`, image: row.imagePath ?? undefined, article: { publishedAt: row.publishedAt, modifiedAt: row.updatedAt, section: lang === "en" ? row.categoryEn : row.categoryFr }, body: `<article><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${paragraphs(lang === "en" ? row.bodyEn : row.bodyFr)}</article>` } };
      }
    }
    if (collection === (lang === "en" ? "resources" : "ressources")) {
      const rows = await db.select().from(resources).where(and(eq(lang === "en" ? resources.slugEn : resources.slugFr, slug), eq(resources.status, "published"))).limit(1);
      const row = rows[0];
      if (row) {
        const title = lang === "en" ? row.titleEn : row.titleFr;
        const description = lang === "en" ? row.summaryEn : row.summaryFr;
        return { status: 200, seo: { title, description, lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}/${lang === "en" ? "ressources" : "resources"}/${lang === "en" ? row.slugFr : row.slugEn}`, body: `<article><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${paragraphs(lang === "en" ? row.bodyEn : row.bodyFr)}</article>` } };
      }
    }
  }
  const definition = pageDefinitions.find((page) => page[lang] === rest);
  if (definition) {
    const published = await publishedPage(rest, lang);
    if (!published) return { status: 404, seo: { title: lang === "en" ? "Page not found" : "Page introuvable", description: lang === "en" ? "The requested page is not publicly available." : "La page demandée n’est pas disponible publiquement.", lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}/${definition[lang === "en" ? "fr" : "en"]}`, body: `<h1>${lang === "en" ? "Page not found" : "Page introuvable"}</h1><p>${lang === "en" ? "This content is unpublished or under review." : "Ce contenu est dépublié ou en revue."}</p>` } };
    const seo = pageSeo(definition, lang, published.row, published.blocks);
    if (rest === (lang === "en" ? "programmes" : "programmes")) {
      const rows = await db.select().from(programmes).where(eq(programmes.status, "published")).orderBy(programmes.id);
      seo.body += rows.map((row) => `<article><h2>${escapeHtml(lang === "en" ? row.titleEn : row.titleFr)}</h2><p>${escapeHtml(lang === "en" ? row.summaryEn : row.summaryFr)}</p><p>${escapeHtml(row.implementationStatus)}</p></article>`).join("");
    }
    if (rest === (lang === "en" ? "news" : "actualites")) {
      const rows = await db.select().from(newsArticles).where(eq(newsArticles.status, "published")).orderBy(desc(newsArticles.publishedAt));
      seo.body += rows.map((row) => `<article><h2>${escapeHtml(lang === "en" ? row.titleEn : row.titleFr)}</h2><p>${escapeHtml(lang === "en" ? row.excerptEn : row.excerptFr)}</p></article>`).join("");
    }
    if (rest === (lang === "en" ? "resources" : "ressources")) {
      const rows = await db.select().from(resources).where(eq(resources.status, "published")).orderBy(resources.id);
      seo.body += rows.map((row) => `<article><h2>${escapeHtml(lang === "en" ? row.titleEn : row.titleFr)}</h2><p>${escapeHtml(lang === "en" ? row.summaryEn : row.summaryFr)}</p></article>`).join("");
    }
    if (rest === (lang === "en" ? "research" : "recherche")) {
      const rows = await db.select().from(researchReports).where(eq(researchReports.status, "published")).orderBy(desc(researchReports.publishedAt));
      seo.body += rows.length ? rows.map((row) => `<article><h2>${escapeHtml(lang === "en" ? row.titleEn : row.titleFr)}</h2><p>${escapeHtml(lang === "en" ? row.abstractEn : row.abstractFr)}</p><h3>${lang === "en" ? "Methodology" : "Méthodologie"}</h3>${paragraphs(lang === "en" ? row.methodologyEn : row.methodologyFr)}</article>`).join("") : `<p>${lang === "en" ? "No research report has been approved for public release." : "Aucun rapport de recherche n’a été approuvé pour publication."}</p>`;
    }
    return { seo, status: 200 };
  }
  return { status: 404, seo: { title: lang === "en" ? "Page not found" : "Page introuvable", description: lang === "en" ? "The requested page is not publicly available." : "La page demandée n’est pas disponible publiquement.", lang, path: clean, alternatePath: `/${lang === "en" ? "fr" : "en"}`, body: `<h1>${lang === "en" ? "Page not found" : "Page introuvable"}</h1><p>${lang === "en" ? "The content may be unpublished or the address may have changed." : "Le contenu peut être dépublié ou l’adresse a peut-être changé."}</p>` } };
}

function organisationData() {
  return { "@context": "https://schema.org", "@type": "NGO", name: "African Safe Migration Initiative – Cameroun", alternateName: "ASMI-Cameroun", url: SITE_ORIGIN, logo: `${SITE_ORIGIN}/assets/brand/asmi-logo-transparent.png`, email: "contact@asmi-cameroun.org", identifier: "N° 051/RDA/C16/SASC.-", address: { "@type": "PostalAddress", streetAddress: "Baressoumtou Aviation, Nkongsamba 3e", addressLocality: "Nkongsamba", addressRegion: "Littoral", addressCountry: "CM" }, areaServed: "CM" };
}

export async function renderPublicHtml(template: string, pathname: string) {
  const resolved = await resolveSeo(pathname);
  if (!resolved) return { html: template, status: 200 as const, structuredData: "" };
  const { seo, status } = resolved;
  const canonical = `${SITE_ORIGIN}${seo.path}`;
  const alternate = `${SITE_ORIGIN}${seo.alternatePath}`;
  const english = seo.lang === "en" ? canonical : alternate;
  const french = seo.lang === "fr" ? canonical : alternate;
  const imageUrl = localUrl(seo.image);
  const structured = seo.article ? { "@context": "https://schema.org", "@type": "Article", headline: seo.title, description: seo.description, inLanguage: seo.lang, mainEntityOfPage: canonical, image: imageUrl, datePublished: seo.article.publishedAt?.toISOString(), dateModified: (seo.article.modifiedAt ?? seo.article.publishedAt)?.toISOString(), articleSection: seo.article.section, author: organisationData(), publisher: organisationData() } : organisationData();
  const json = JSON.stringify(structured).replace(/</g, "\\u003c");
  let html = template.replace(/<html lang="[^"]+">/, `<html lang="${seo.lang}">`);
  html = html.replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(seo.title)} | ASMI-Cameroun</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeHtml(seo.description)}">`);
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeHtml(seo.title)}">`);
  html = html.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escapeHtml(seo.description)}">`);
  html = html.replace(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${seo.article ? "article" : "website"}">`);
  html = html.replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${escapeHtml(imageUrl)}">`);
  if (imageUrl !== `${SITE_ORIGIN}${DEFAULT_IMAGE}`) {
    html = html.replace(/<meta property="og:image:(width|height|alt)"[^>]*>\s*/g, "");
  }
  html = html.replace(/<script type="application\/ld\+json">.*?<\/script>/s, `<script type="application/ld+json">${json}</script>`);
  html = html.replace("</head>", `<meta property="og:url" content="${canonical}"><meta property="og:locale" content="${seo.lang === "en" ? "en_CM" : "fr_CM"}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${english}"><link rel="alternate" hreflang="fr" href="${french}"><link rel="alternate" hreflang="x-default" href="${english}"><meta name="robots" content="${status === 404 ? "noindex,follow" : "index,follow"}"></head>`);
  html = html.replace('<div id="root"></div>', `<div id="root"><header><a href="/${seo.lang}">ASMI-Cameroun</a>${navigation(seo.lang)}</header><main>${seo.body}</main><footer><a href="mailto:contact@asmi-cameroun.org">contact@asmi-cameroun.org</a><p>${seo.lang === "en" ? "Independent Cameroonian civil society association. This website is not an emergency service." : "Association camerounaise indépendante de la société civile. Ce site n’est pas un service d’urgence."}</p></footer></div>`);
  return { html, status, structuredData: json };
}

export function allowStructuredData(script: string) {
  const hash = createHash("sha256").update(script).digest("base64");
  return `default-src 'self'; img-src 'self' data: https:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'sha256-${hash}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`;
}
