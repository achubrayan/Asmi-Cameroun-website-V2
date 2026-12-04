import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Download, MapPin, Search } from "lucide-react";
import { Link, useParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { useLocale, usePageMeta } from "@/hooks/useLocale";
import { pageByKey } from "@/content/site";
import { cphiaArticlePhotos, institutionalGallery, newsImageOrientation, newsImageSrcSet } from "@/content/media";
import { frenchPages } from "@/content/fr";
import { Breadcrumbs, DataEmpty, EmptyBlock, ErrorBlock, FramedImage, LoadingBlock, PageHero, StatusBadge, TextLink, formatDate, formatFcfa } from "@/components/UI";
import { RichText } from "./StaticPage";

function localPage(key: string, lang: "en" | "fr") {
  const definition = pageByKey[key];
  return lang === "fr" ? frenchPages[key] : definition;
}

function CollectionHero({ pageKey }: { pageKey: string }) {
  const { lang } = useLocale();
  const page = localPage(pageKey, lang);
  return <><Breadcrumbs current={page.title} /><PageHero eyebrow={page.eyebrow} title={page.title} intro={page.intro} /></>;
}

export function ProgrammesPage() {
  const { lang } = useLocale();
  const page = localPage("programmes", lang);
  const query = trpc.public.programmes.useQuery();
  usePageMeta(page.title, page.intro, lang);
  return <><CollectionHero pageKey="programmes" /><section className="section"><div className="shell">{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{query.data?.length === 0 && <EmptyBlock />}<div className="programme-index">{query.data?.map((programme, index) => <article id={programme.pillar === "prevention" ? "community" : undefined} key={programme.id}><div className="programme-index-top"><span>{String(index + 1).padStart(2, "0")}</span><StatusBadge status={programme.implementationStatus} /></div><h2>{lang === "en" ? programme.titleEn : programme.titleFr}</h2><p>{lang === "en" ? programme.summaryEn : programme.summaryFr}</p><dl><div><dt>{lang === "en" ? "Geography" : "Géographie"}</dt><dd>{lang === "en" ? programme.geographyEn : programme.geographyFr}</dd></div><div><dt>{lang === "en" ? "Stage / timeline" : "Étape / calendrier"}</dt><dd>{lang === "en" ? programme.timelineEn : programme.timelineFr}</dd></div></dl><TextLink to={`/${lang}/programmes/${lang === "en" ? programme.slugEn : programme.slugFr}`}>{lang === "en" ? "Programme details" : "Détails du programme"}</TextLink></article>)}</div></div></section></>;
}

export function ProgrammeDetailPage() {
  const { lang } = useLocale();
  const { slug = "" } = useParams();
  const query = trpc.public.programme.useQuery({ slug, language: lang }, { enabled: Boolean(slug), retry: false });
  const programme = query.data;
  const title = programme ? (lang === "en" ? programme.titleEn : programme.titleFr) : (lang === "en" ? "Programme" : "Programme");
  const summary = programme ? (lang === "en" ? programme.summaryEn : programme.summaryFr) : "";
  usePageMeta(title, summary, lang);
  if (query.isLoading) return <div className="shell page-state"><LoadingBlock /></div>;
  if (query.isError) return <div className="shell page-state"><ErrorBlock /></div>;
  if (!programme) return <NotFoundInline />;
  const value = (en: string | null, fr: string | null) => lang === "en" ? en : fr;
  const sections = [
    [lang === "en" ? "The problem and context" : "Le problème et le contexte", value(programme.backgroundEn, programme.backgroundFr)],
    [lang === "en" ? "Objectives" : "Objectifs", value(programme.objectivesEn, programme.objectivesFr)],
    [lang === "en" ? "Intended activities" : "Activités prévues", value(programme.activitiesEn, programme.activitiesFr)],
    [lang === "en" ? "Intended participants" : "Participants visés", value(programme.targetGroupEn, programme.targetGroupFr)],
    [lang === "en" ? "Public indicators / targets" : "Indicateurs publics / cibles", value(programme.publicIndicatorsEn, programme.publicIndicatorsFr)],
  ].filter((item): item is [string, string] => Boolean(item[1]));
  return <><Breadcrumbs current={title} /><PageHero eyebrow={lang === "en" ? `Programme · ${programme.pillar.replaceAll("_", " ")}` : `Programme · ${programme.pillar.replaceAll("_", " ")}`} title={title} intro={summary}><StatusBadge status={programme.implementationStatus} /></PageHero>
    <section className="programme-facts"><div className="shell"><dl><div><dt>{lang === "en" ? "Implementation status" : "Statut de mise en œuvre"}</dt><dd><StatusBadge status={programme.implementationStatus} /></dd></div><div><dt>{lang === "en" ? "Geography" : "Géographie"}</dt><dd>{value(programme.geographyEn, programme.geographyFr) ?? "—"}</dd></div><div><dt>{lang === "en" ? "Timeline" : "Calendrier"}</dt><dd>{value(programme.timelineEn, programme.timelineFr) ?? "—"}</dd></div>{programme.budgetFcfa != null && programme.budgetApprovedForPublication && <div><dt>{lang === "en" ? "Proposed budget" : "Budget proposé"}</dt><dd>{formatFcfa(programme.budgetFcfa, lang)}</dd></div>}</dl></div></section>
    <section className="section"><div className="shell detail-layout"><div className="detail-body">{sections.map(([heading, body], index) => <section key={heading}><span className="section-index">{String(index + 1).padStart(2, "0")}</span><div><h2>{heading}</h2><RichText text={body} /></div></section>)}<section><span className="section-index">{String(sections.length + 1).padStart(2, "0")}</span><div><h2>{lang === "en" ? "Verified results" : "Résultats vérifiés"}</h2>{value(programme.verifiedResultsEn, programme.verifiedResultsFr) ? <><RichText text={value(programme.verifiedResultsEn, programme.verifiedResultsFr) ?? ""} /><p className="verified-note">{lang === "en" ? "These results were explicitly approved for publication." : "Ces résultats ont été explicitement approuvés pour publication."}</p></> : <div className="inline-empty"><strong>{lang === "en" ? "No verified results published" : "Aucun résultat vérifié publié"}</strong><p>{lang === "en" ? "The programme’s objectives and proposed targets are not presented as achievements." : "Les objectifs et cibles proposés ne sont pas présentés comme des réalisations."}</p></div>}</div></section></div><aside className="detail-aside"><p className="eyebrow">{lang === "en" ? "Responsible function" : "Fonction responsable"}</p><h3>{value(programme.responsibleFunctionEn, programme.responsibleFunctionFr)}</h3><p>{lang === "en" ? "Questions about this programme must use the non-sensitive institutional contact channel." : "Les questions sur ce programme doivent utiliser le canal institutionnel non sensible."}</p><TextLink to={`/${lang}/contact`}>{lang === "en" ? "Contact ASMI" : "Contacter ASMI"}</TextLink><TextLink to={`/${lang}/${pageByKey.status[lang]}`}>{lang === "en" ? "How status and impact work" : "Comprendre statut et impact"}</TextLink></aside></div></section>
    <div className="shell back-row"><Link to={`/${lang}/programmes`}><ArrowLeft size={16} />{lang === "en" ? "All programmes" : "Tous les programmes"}</Link></div></>;
}

export function NewsPage() {
  const { lang } = useLocale();
  const page = localPage("news", lang);
  const [category, setCategory] = useState("");
  const query = trpc.public.news.useQuery({ language: lang });
  usePageMeta(page.title, page.intro, lang);
  const categories = useMemo(() => Array.from(new Set(query.data?.map((row) => lang === "en" ? row.categoryEn : row.categoryFr) ?? [])), [query.data, lang]);
  const rows = query.data?.filter((row) => !category || (lang === "en" ? row.categoryEn : row.categoryFr) === category);
  return <><CollectionHero pageKey="news" /><section className="section"><div className="shell"><div className="collection-tools"><label><span>{lang === "en" ? "Filter by category" : "Filtrer par catégorie"}</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{lang === "en" ? "All categories" : "Toutes les catégories"}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><span>{rows?.length ?? 0} {lang === "en" ? "published items" : "éléments publiés"}</span></div>{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{rows?.length === 0 && <EmptyBlock />}<div className="news-index">{rows?.map((article) => <article key={article.id}>{article.imagePath ? <Link className={`news-index-image ${newsImageOrientation(article.imagePath)}`} to={`/${lang}/${lang === "en" ? "news" : "actualites"}/${lang === "en" ? article.slugEn : article.slugFr}`}><img src={article.imagePath} srcSet={newsImageSrcSet(article.imagePath)} sizes="(max-width: 760px) 100vw, 280px" alt={lang === "en" ? article.imageAltEn ?? "" : article.imageAltFr ?? ""} loading="lazy" decoding="async" /></Link> : <div className="news-index-placeholder" aria-hidden="true"><span>ASMI</span></div>}<div><p className="news-meta">{lang === "en" ? article.categoryEn : article.categoryFr} · {formatDate(article.publishedAt, lang)}</p><h2><Link to={`/${lang}/${lang === "en" ? "news" : "actualites"}/${lang === "en" ? article.slugEn : article.slugFr}`}>{lang === "en" ? article.titleEn : article.titleFr}</Link></h2><p>{lang === "en" ? article.excerptEn : article.excerptFr}</p><TextLink to={`/${lang}/${lang === "en" ? "news" : "actualites"}/${lang === "en" ? article.slugEn : article.slugFr}`}>{lang === "en" ? "Read the update" : "Lire l’actualité"}</TextLink></div></article>)}</div></div></section></>;
}

function ArticleNarrative({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((block, index) => block.startsWith("## ")
    ? <h2 key={index}>{block.slice(3)}</h2>
    : <p key={index}>{block}</p>)}</>;
}

export function ArticlePage() {
  const { lang } = useLocale();
  const { slug = "" } = useParams();
  const query = trpc.public.article.useQuery({ slug, language: lang }, { enabled: Boolean(slug), retry: false });
  const article = query.data;
  const title = article ? (lang === "en" ? article.titleEn : article.titleFr) : (lang === "en" ? "News article" : "Actualité");
  const summary = article ? (lang === "en" ? article.excerptEn : article.excerptFr) : "";
  usePageMeta(title, summary, lang);
  if (query.isLoading) return <div className="shell page-state"><LoadingBlock /></div>;
  if (query.isError) return <div className="shell page-state"><ErrorBlock /></div>;
  if (!article) return <NotFoundInline />;
  const isCphia = article.slugEn === "cphia-2026-addis-ababa";
  return <article className="article-page"><div className="shell article-header"><Link className="article-back" to={`/${lang}/${lang === "en" ? "news" : "actualites"}`}><ArrowLeft size={16} />{lang === "en" ? "News & activities" : "Actualités et activités"}</Link><p className="eyebrow">{lang === "en" ? article.categoryEn : article.categoryFr}</p><h1>{title}</h1><p className="hero-intro">{summary}</p><p className="article-date">{formatDate(article.publishedAt, lang)}</p></div>{article.imagePath && <figure className={`shell article-image ${isCphia ? "article-image-portrait" : "article-image-landscape"}`}><img src={article.imagePath} srcSet={newsImageSrcSet(article.imagePath)} sizes="(max-width: 1240px) calc(100vw - 64px), 1200px" alt={lang === "en" ? article.imageAltEn ?? "" : article.imageAltFr ?? ""} decoding="async" /><figcaption>{lang === "en" ? "Existing ASMI institutional photograph. Attendance does not imply endorsement or partnership." : "Photographie institutionnelle ASMI existante. La participation n’implique ni approbation ni partenariat."}</figcaption></figure>}<div className="shell article-body"><ArticleNarrative text={lang === "en" ? article.bodyEn : article.bodyFr} />{isCphia && <section className="article-gallery" aria-labelledby="cphia-gallery-title"><h2 id="cphia-gallery-title">{lang === "en" ? "Conference photo record" : "Regards sur la conférence"}</h2><div>{cphiaArticlePhotos.map((photo) => <figure key={photo.src}><FramedImage src={photo.src} srcSet={`${photo.smallSrc} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`} sizes="(max-width: 760px) min(100vw - 36px, 480px), 250px" width={photo.width} height={photo.height} ratio={photo.ratio} focus={photo.focus} alt={lang === "en" ? photo.altEn : photo.altFr} loading="lazy" decoding="async" /><figcaption>{lang === "en" ? photo.captionEn : photo.captionFr}</figcaption></figure>)}</div></section>}<div className="article-disclosure"><strong>{lang === "en" ? "Editorial standard" : "Norme éditoriale"}</strong><p>{lang === "en" ? "ASMI distinguishes completed activities, proposals, contacts and partnerships. Corrections can be requested through the official institutional email." : "ASMI distingue activités réalisées, propositions, contacts et partenariats. Les corrections peuvent être demandées via le courriel institutionnel officiel."}</p></div></div></article>;
}

export function ResourcesPage() {
  const { lang } = useLocale();
  const page = localPage("resources", lang);
  const [search, setSearch] = useState("");
  const deferred = useDeferredValue(search);
  const [category, setCategory] = useState("");
  const query = trpc.public.resources.useQuery({ language: lang, query: deferred || undefined });
  usePageMeta(page.title, page.intro, lang);
  const categories = useMemo(() => Array.from(new Set(query.data?.map((row) => lang === "en" ? row.categoryEn : row.categoryFr) ?? [])), [query.data, lang]);
  const rows = query.data?.filter((row) => !category || (lang === "en" ? row.categoryEn : row.categoryFr) === category);
  return <><CollectionHero pageKey="resources" /><section className="section"><div className="shell"><div className="resource-search"><Search aria-hidden="true" /><label><span className="sr-only">{lang === "en" ? "Search resources" : "Rechercher des ressources"}</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={lang === "en" ? "Search job offers, passports, digital safety…" : "Rechercher emploi, passeport, sécurité numérique…"} /></label><select aria-label={lang === "en" ? "Resource category" : "Catégorie de ressource"} value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{lang === "en" ? "All topics" : "Tous les sujets"}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{rows?.length === 0 && <EmptyBlock title={lang === "en" ? "No guide matches this search" : "Aucun guide ne correspond à cette recherche"} body={lang === "en" ? "Try a broader phrase or choose all topics." : "Essayez une expression plus large ou choisissez tous les sujets."} />}<div className="resource-grid">{rows?.map((resource, index) => <article key={resource.id}><div className="resource-card-top"><span>{String(index + 1).padStart(2, "0")}</span><span>{lang === "en" ? resource.categoryEn : resource.categoryFr}</span></div><h2>{lang === "en" ? resource.titleEn : resource.titleFr}</h2><p>{lang === "en" ? resource.summaryEn : resource.summaryFr}</p><TextLink to={`/${lang}/${lang === "en" ? "resources" : "ressources"}/${lang === "en" ? resource.slugEn : resource.slugFr}`}>{lang === "en" ? "Read guide" : "Lire le guide"}</TextLink></article>)}</div></div></section></>;
}

export function ResourceDetailPage() {
  const { lang } = useLocale();
  const { slug = "" } = useParams();
  const query = trpc.public.resource.useQuery({ slug, language: lang }, { enabled: Boolean(slug), retry: false });
  const resource = query.data;
  const title = resource ? (lang === "en" ? resource.titleEn : resource.titleFr) : (lang === "en" ? "Resource" : "Ressource");
  const summary = resource ? (lang === "en" ? resource.summaryEn : resource.summaryFr) : "";
  usePageMeta(title, summary, lang);
  if (query.isLoading) return <div className="shell page-state"><LoadingBlock /></div>;
  if (query.isError) return <div className="shell page-state"><ErrorBlock /></div>;
  if (!resource) return <NotFoundInline />;
  return <><Breadcrumbs current={title} /><PageHero eyebrow={lang === "en" ? resource.categoryEn : resource.categoryFr} title={title} intro={summary} /><section className="section"><div className="shell detail-layout"><div className="detail-body resource-body"><RichText text={lang === "en" ? resource.bodyEn : resource.bodyFr} />{resource.referencesText && <section><h2>{lang === "en" ? "References and review notes" : "Références et notes de revue"}</h2><RichText text={resource.referencesText} /></section>}{resource.downloadPath && <a className="download-link" href={resource.downloadPath} target="_blank" rel="noreferrer"><Download />{lang === "en" ? "Download authorised document" : "Télécharger le document autorisé"}</a>}</div><aside className="detail-aside"><p className="eyebrow">{lang === "en" ? "Use with care" : "Utilisation prudente"}</p><h3>{lang === "en" ? "General guidance, not a guarantee" : "Conseils généraux, sans garantie"}</h3><p>{lang === "en" ? "This resource cannot conclusively verify an employer, diagnose a legal situation or provide emergency help. Do not send identity documents or survivor case details through public forms." : "Cette ressource ne peut ni certifier un employeur, ni trancher une situation juridique, ni fournir une aide d’urgence. N’envoyez ni document d’identité ni dossier de survivant via les formulaires publics."}</p><TextLink to={`/${lang}/check`}>{lang === "en" ? "Check before you pay" : "Vérifiez avant de payer"}</TextLink><TextLink to={`/${lang}/contact`}>{lang === "en" ? "Safe institutional contact" : "Contact institutionnel sûr"}</TextLink>{resource.lastReviewedAt && <p>{lang === "en" ? "Last reviewed" : "Dernière revue"} · {formatDate(resource.lastReviewedAt, lang)}</p>}</aside></div></section></>;
}

export function ResearchPage() {
  const { lang } = useLocale();
  const page = localPage("research", lang);
  const query = trpc.public.research.useQuery();
  usePageMeta(page.title, page.intro, lang);
  return <><CollectionHero pageKey="research" /><section className="section"><div className="shell"><div className="research-standard"><span>01</span><p>{page.sections[0]?.body}</p></div>{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{query.data?.length === 0 && <EmptyBlock title={lang === "en" ? "No research report has been approved for public release" : "Aucun rapport de recherche n’a été approuvé pour publication"} body={lang === "en" ? "This library remains intentionally empty. Drafts, exploratory observations and synthetic examples are not presented as ASMI research." : "Cette bibliothèque reste volontairement vide. Brouillons, observations exploratoires et exemples synthétiques ne sont pas présentés comme des recherches ASMI."} />}<div className="research-list">{query.data?.map((report) => <article key={report.id}><p className="eyebrow">{report.sourceLabel}</p><h2>{lang === "en" ? report.titleEn : report.titleFr}</h2><p>{lang === "en" ? report.abstractEn : report.abstractFr}</p><h3>{lang === "en" ? "Methodology" : "Méthodologie"}</h3><p>{lang === "en" ? report.methodologyEn : report.methodologyFr}</p>{report.downloadPath && <a href={report.downloadPath} target="_blank" rel="noreferrer"><Download />{lang === "en" ? "Download report" : "Télécharger le rapport"}</a>}</article>)}</div></div></section></>;
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function DashboardPage() {
  const { lang } = useLocale();
  const page = localPage("dashboard", lang);
  const [category, setCategory] = useState("");
  const [exported, setExported] = useState(false);
  const query = trpc.public.datasets.useQuery();
  usePageMeta(page.title, page.intro, lang);
  const categories = useMemo(() => Array.from(new Set(query.data?.map((row) => lang === "en" ? row.categoryEn : row.categoryFr) ?? [])), [query.data, lang]);
  const datasets = query.data?.filter((row) => !category || (lang === "en" ? row.categoryEn : row.categoryFr) === category);
  const exportCsv = () => {
    if (!datasets?.length) return;
    const header = lang === "en" ? ["Dataset", "Category", "Label", "Value", "Unit", "Source", "Aggregation", "Methodology", "Published"] : ["Jeu de données", "Catégorie", "Libellé", "Valeur", "Unité", "Source", "Agrégation", "Méthodologie", "Publication"];
    const rows = datasets.flatMap((dataset) => dataset.data.points.map((point) => [lang === "en" ? dataset.titleEn : dataset.titleFr, lang === "en" ? dataset.categoryEn : dataset.categoryFr, point.label, point.value, dataset.data.unit, dataset.sourceLabel, dataset.aggregationLevel, dataset.methodology, dataset.publishedAt ? new Date(dataset.publishedAt).toISOString() : ""]));
    const csv = `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `asmi-public-aggregates-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setExported(true);
  };
  return <><CollectionHero pageKey="dashboard" /><section className="section dashboard-section"><div className="shell"><div className="dashboard-method"><span>ASMI · Data Sentinel</span><p>{page.sections[0]?.body}</p><p>{lang === "en" ? "Safety rule: positive aggregate groups below five are suppressed by the server. Empty results are not interpreted as zero incidence." : "Règle de sécurité : les groupes agrégés positifs inférieurs à cinq sont supprimés par le serveur. Un résultat vide ne signifie pas une incidence nulle."}</p></div><div className="collection-tools"><label><span>{lang === "en" ? "Approved category" : "Catégorie approuvée"}</span><select value={category} onChange={(event) => { setCategory(event.target.value); setExported(false); }}><option value="">{lang === "en" ? "All approved categories" : "Toutes les catégories approuvées"}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><button className="button button-secondary" type="button" onClick={exportCsv} disabled={!datasets?.some((dataset) => dataset.data.points.length)}><Download size={16} />{lang === "en" ? "Export visible aggregates" : "Exporter les agrégats visibles"}</button></div>{exported && <p role="status" className="form-success">{lang === "en" ? "The visible, server-suppressed aggregates were exported. No draft or identifiable records are included." : "Les agrégats visibles et filtrés par le serveur ont été exportés. Aucun brouillon ni dossier identifiable n’est inclus."}</p>}{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{datasets?.length === 0 && <DataEmpty />}{datasets?.map((dataset) => { const max = Math.max(...dataset.data.points.map((point) => point.value), 1); return <article className="dataset" key={dataset.id}><div className="dataset-heading"><div><p className="eyebrow">{lang === "en" ? dataset.categoryEn : dataset.categoryFr} · {lang === "en" ? "Reviewed aggregate" : "Agrégat vérifié"}</p><h2>{lang === "en" ? dataset.titleEn : dataset.titleFr}</h2><p>{lang === "en" ? dataset.descriptionEn : dataset.descriptionFr}</p></div><span>{formatDate(dataset.publishedAt, lang)}</span></div>{dataset.data.points.length ? <div className="bar-chart" role="img" aria-label={`${dataset.data.label} · ${dataset.data.unit}`}><div className="bar-chart-title"><strong>{dataset.data.label}</strong><span>{dataset.data.unit}</span></div>{dataset.data.points.map((point) => <div className="bar-row" key={point.label}><span>{point.label}</span><div><i style={{ transform: `scaleX(${point.value / max})` }} /></div><strong>{new Intl.NumberFormat(lang === "en" ? "en-US" : "fr-FR").format(point.value)}</strong></div>)}</div> : <DataEmpty />}<table className="sr-only"><caption>{dataset.data.label}</caption><thead><tr><th>Label</th><th>Value</th></tr></thead><tbody>{dataset.data.points.map((point) => <tr key={point.label}><td>{point.label}</td><td>{point.value}</td></tr>)}</tbody></table><dl className="dataset-source"><div><dt>{lang === "en" ? "Source" : "Source"}</dt><dd>{dataset.sourceLabel}</dd></div><div><dt>{lang === "en" ? "Aggregation level" : "Niveau d’agrégation"}</dt><dd>{dataset.aggregationLevel}</dd></div><div><dt>{lang === "en" ? "Methodology and limitations" : "Méthodologie et limites"}</dt><dd>{dataset.methodology}</dd></div></dl></article>; })}</div></section></>;
}

export function EventsPage() {
  const { lang } = useLocale();
  const page = localPage("events", lang);
  const query = trpc.public.events.useQuery();
  usePageMeta(page.title, page.intro, lang);
  return <><CollectionHero pageKey="events" /><section className="section"><div className="shell">{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{query.data?.length === 0 && <EmptyBlock />}<div className="event-list">{query.data?.map((event) => <article key={event.id}><div className="event-date"><strong>{new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { day: "2-digit" }).format(new Date(event.startsAt))}</strong><span>{new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { month: "short", year: "numeric" }).format(new Date(event.startsAt))}</span></div><div><StatusBadge status={event.eventStatus} /><h2>{lang === "en" ? event.titleEn : event.titleFr}</h2><p>{lang === "en" ? event.descriptionEn : event.descriptionFr}</p><p className="event-location"><MapPin size={16} />{lang === "en" ? event.locationEn : event.locationFr}<CalendarDays size={16} />{formatDate(event.startsAt, lang)}{event.endsAt ? ` – ${formatDate(event.endsAt, lang)}` : ""}</p></div></article>)}</div></div></section></>;
}

export function GalleryPage() {
  const { lang } = useLocale();
  const page = localPage("gallery", lang);
  usePageMeta(page.title, page.intro, lang);
  return <><CollectionHero pageKey="gallery" /><section className="section"><div className="shell"><div className="gallery-grid">{institutionalGallery.map((image, index) => <figure key={image.src} className={index === 0 ? "gallery-wide" : ""}><FramedImage src={image.src} srcSet={image.srcSet} sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1440px) 50vw, 660px" width={image.width} height={image.height} ratio={image.ratio} focus={image.focus} alt={lang === "en" ? image.altEn : image.altFr} loading={index > 1 ? "lazy" : "eager"} decoding="async" /><figcaption><span>{String(index + 1).padStart(2, "0")}</span><strong>{lang === "en" ? image.en : image.fr}</strong><small>{lang === "en" ? "Existing official ASMI public image" : "Image publique officielle ASMI existante"}</small></figcaption></figure>)}</div><p className="gallery-note">{lang === "en" ? "Conference participation is documented as institutional learning only. It does not establish partnerships, funding or endorsement." : "La participation aux conférences documente uniquement l’apprentissage institutionnel. Elle n’établit ni partenariat, ni financement, ni approbation."}</p></div></section></>;
}

function NotFoundInline() {
  const { lang } = useLocale();
  return <section className="not-found shell"><p className="eyebrow">404</p><h1>{lang === "en" ? "This content is not publicly available." : "Ce contenu n’est pas disponible publiquement."}</h1><p>{lang === "en" ? "It may be unpublished, under review, or the address may have changed." : "Il peut être dépublié, en revue, ou son adresse a peut-être changé."}</p><TextLink to={`/${lang}`}>{lang === "en" ? "Return to homepage" : "Retour à l’accueil"}</TextLink></section>;
}
