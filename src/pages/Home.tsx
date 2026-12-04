import { ArrowDown, ArrowRight, FileCheck2, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useLocale, usePageMeta } from "@/hooks/useLocale";
import { pageByKey } from "@/content/site";
import { newsImageOrientation, newsImageSrcSet, responsiveTeamSrcSet } from "@/content/media";
import { ActionLink, EmptyBlock, SectionHeading, StatusBadge, TextLink, formatDate } from "@/components/UI";
import WarningGuide from "@/components/WarningGuide";
import { SupportLedger } from "@/components/Forms";
import { BlockView, blockConfig, configText, safeLocalPath, safeMediaPath, type CmsBlock } from "@/components/ContentBlocks";

const copy = {
  en: {
    eyebrow: "African Safe Migration Initiative · Cameroun",
    title: "Safer decisions.\nStronger protection.\nEvidence with dignity.",
    intro: "An independent Cameroonian nonprofit helping communities recognise migration and recruitment risks, supporting survivor-centred orientation, and building responsible evidence for action.",
    declared: "Legally declared in Moungo Division",
    declaration: "Declaration N° 051/RDA/C16/SASC.- · 10 September 2026",
    photoCaption: "ASMI-Cameroun members during the September 2026 General Assembly in Nkongsamba. Existing institutional photograph.",
    local: "Local roots. Clear limits.",
    localTitle: "Built in Nkongsamba, with accountability before scale.",
    localBody: "ASMI-Cameroun is an emerging civil society association—not a government agency, emergency provider, recruiter or immigration service. We publish what is proposed, what is developing and what has actually happened without blurring those categories.",
    legalName: "African Safe Migration Initiative – Cameroun",
    approach: "One connected approach",
    pillarsTitle: "Prevention, protection and evidence should not operate in isolation.",
    pillars: [
      ["01", "Prevent early", "Practical education on fake jobs, recruitment payments, digital safety and migration planning—before money, documents or safety are at risk.", "work/prevention"],
      ["02", "Protect with choice", "Non-judgmental guidance and qualified referral without demanding a public testimony or promising unavailable assistance.", "work/protection"],
      ["03", "Evidence-Based Advocacy", "Responsible evidence informs practical recommendations and institutional dialogue. Data Sentinel supports this pillar; it does not replace it.", "work/advocacy"],
    ],
    checkTitle: "A careful pause can change the outcome.",
    checkBody: "Answer eight questions about an employment or migration opportunity. Nothing is sent to ASMI. The result is educational guidance, not a fraud determination.",
    programmeTitle: "Programmes with an honest status.",
    programmeBody: "Concepts, proposals and active work are different things. Each programme says where it stands.",
    newsTitle: "The institutional record.",
    supportTitle: "Community support, carefully reconciled.",
    supportBody: "A recorded pledge is not a completed contribution. Confirmed totals change only after authorised finance review; this website does not process card or mobile-money payments.",
    latest: "Latest updates", viewProgramme: "View programme", noNews: "No published news is available.",
  },
  fr: {
    eyebrow: "African Safe Migration Initiative · Cameroun",
    title: "Des décisions plus sûres.\nUne protection renforcée.\nDes données avec dignité.",
    intro: "Une association camerounaise indépendante qui aide les communautés à reconnaître les risques migratoires et de recrutement, facilite l’orientation des survivants et construit des données responsables pour l’action.",
    declared: "Association déclarée dans le Moungo",
    declaration: "Déclaration n° 051/RDA/C16/SASC.- · 10 septembre 2026",
    photoCaption: "Membres d’ASMI-Cameroun à l’Assemblée générale de septembre 2026 à Nkongsamba. Photographie institutionnelle existante.",
    local: "Ancrage local. Limites claires.",
    localTitle: "Construite à Nkongsamba, avec la redevabilité avant l’expansion.",
    localBody: "ASMI-Cameroun est une association émergente de la société civile, et non un organisme public, un service d’urgence, un recruteur ou un service d’immigration. Nous distinguons clairement les propositions, les développements et les activités réalisées.",
    legalName: "African Safe Migration Initiative – Cameroun",
    approach: "Une approche connectée",
    pillarsTitle: "Prévention, protection et données ne doivent pas fonctionner isolément.",
    pillars: [
      ["01", "Prévenir tôt", "Une éducation pratique sur les faux emplois, les frais, la sécurité numérique et la planification, avant que l’argent, les documents ou la sécurité ne soient menacés.", "notre-travail/prevention"],
      ["02", "Protéger par le choix", "Une écoute sans jugement et une orientation qualifiée, sans exiger de témoignage public ni promettre une aide indisponible.", "notre-travail/protection"],
      ["03", "Plaidoyer fondé sur les données", "Des données responsables éclairent des recommandations pratiques et le dialogue institutionnel. Data Sentinel soutient ce pilier sans le remplacer.", "notre-travail/plaidoyer"],
    ],
    checkTitle: "Une pause attentive peut changer l’issue.",
    checkBody: "Répondez à huit questions sur une opportunité d’emploi ou de migration. Rien n’est transmis à ASMI. Le résultat est éducatif et ne conclut pas à une fraude.",
    programmeTitle: "Des programmes au statut honnête.",
    programmeBody: "Un concept, une proposition et une activité ne sont pas identiques. Chaque programme précise sa situation.",
    newsTitle: "Le dossier institutionnel.",
    supportTitle: "Un soutien communautaire soigneusement rapproché.",
    supportBody: "Une promesse enregistrée n’est pas un don réalisé. Les totaux confirmés évoluent uniquement après revue financière autorisée ; ce site ne traite ni carte ni mobile money.",
    latest: "Dernières informations", viewProgramme: "Voir le programme", noNews: "Aucune actualité publiée n’est disponible.",
  },
};

export default function Home() {
  const { lang } = useLocale();
  const t = copy[lang];
  const query = trpc.public.home.useQuery();
  const pageQuery = trpc.public.page.useQuery({ slug: lang === "en" ? "home" : "accueil", language: lang });
  const blocks = (pageQuery.data?.blocks ?? []) as CmsBlock[];
  const heroBlock = blocks.find((block) => block.blockType === "hero");
  const hero = blockConfig(heroBlock, lang);
  const heroTitle = configText(hero, "title", pageQuery.data ? (lang === "en" ? pageQuery.data.titleEn : pageQuery.data.titleFr) : t.title);
  const heroIntro = configText(hero, "intro", pageQuery.data ? (lang === "en" ? pageQuery.data.summaryEn : pageQuery.data.summaryFr) : t.intro);
  const heroImage = safeMediaPath(hero.image) || "/assets/team/asmi-cameroun-team-general-assembly-2026-01-1024w.webp";
  const pillarBlock = blocks.find((block) => block.blockKey === "home-pillars");
  const advocacyBlock = blocks.find((block) => block.blockKey === "home-advocacy");
  const additionalBlocks = blocks.filter((block) => !["hero", "pillars"].includes(block.blockType) && block.blockKey !== "home-advocacy");
  usePageMeta(heroTitle.replaceAll("\n", " "), heroIntro, lang);
  const p = (key: string) => `/${lang}/${pageByKey[key][lang]}`;

  return <>
    <section className="home-hero">
      <div className="shell home-hero-grid">
        <div className="home-hero-copy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{heroTitle.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="hero-intro">{heroIntro}</p>
          <p className="home-safety-slogan">{configText(hero, "slogan", lang === "en" ? "Check Before You Pay. Check Before You Travel." : "Vérifiez avant de payer. Vérifiez avant de voyager.")}</p>
          <div className="hero-actions"><ActionLink to={safeLocalPath(hero.primaryHref, p("work"))}>{configText(hero, "primaryLabel", lang === "en" ? "Explore our work" : "Découvrir notre action")}</ActionLink><ActionLink to={safeLocalPath(hero.secondaryHref, `/${lang}/check`)} secondary>{configText(hero, "secondaryLabel", lang === "en" ? "Check before you pay" : "Vérifiez avant de payer")}</ActionLink></div>
          <div className="hero-legal"><FileCheck2 aria-hidden="true" size={20} /><div><strong>{t.declared}</strong><span>{t.declaration}</span></div></div>
        </div>
        <div className="home-hero-visual">
          <figure><img src={heroImage} srcSet={heroImage.includes("asmi-cameroun-team-general-assembly-2026-01") ? responsiveTeamSrcSet(heroImage) : undefined} sizes="(max-width: 1080px) 85vw, 42vw" alt={configText(hero, "alt", lang === "en" ? "ASMI-Cameroun members gathered for the September 2026 General Assembly" : "Membres d’ASMI-Cameroun réunis pour l’Assemblée générale de septembre 2026")} width="1024" height="683" fetchPriority="high" /><figcaption><span>Nkongsamba · 2026</span>{t.photoCaption}</figcaption></figure>
          <div className="hero-coordinate" aria-hidden="true"><span>04°57′N</span><span>09°56′E</span><ArrowDown /></div>
        </div>
      </div>
    </section>

    <section className="institution-strip" aria-label={lang === "en" ? "Institutional details" : "Informations institutionnelles"}><div className="shell institution-strip-grid"><div><MapPin size={18} aria-hidden="true" /><span>{lang === "en" ? "Headquarters" : "Siège"}</span><strong>Nkongsamba 3e · Littoral</strong></div><div><ShieldCheck size={18} aria-hidden="true" /><span>{lang === "en" ? "Independent status" : "Statut indépendant"}</span><strong>{lang === "en" ? "Apolitical · Non-denominational" : "Apolitique · Non confessionnelle"}</strong></div><div><span>NIU</span><strong>M092618964610Q</strong></div></div></section>

    <section className="section home-intro"><div className="shell intro-editorial"><p className="eyebrow">{t.local}</p><div><h2>{t.localTitle}</h2><p>{t.localBody}</p><TextLink to={p("about")}>{lang === "en" ? "Who we are" : "Qui sommes-nous"}</TextLink></div><aside><span>{lang === "en" ? "Registered name" : "Nom enregistré"}</span><strong>{t.legalName}</strong><Link to={p("verification")}>{lang === "en" ? "Verify the institution" : "Vérifier l’institution"}<ArrowRight size={16} /></Link></aside></div></section>

    {pillarBlock ? <BlockView block={pillarBlock} lang={lang} /> : <section className="section pillars-section"><div className="shell"><SectionHeading eyebrow={t.approach} title={t.pillarsTitle} /><div className="pillars-list">{t.pillars.map(([number, title, body, path]) => <Link to={`/${lang}/${path}`} className="pillar-row" key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p><ArrowRight aria-hidden="true" /></Link>)}</div></div></section>}

    <section className="section checker-section"><div className="shell checker-layout"><div className="checker-copy"><p className="eyebrow">{lang === "en" ? "Interactive safety guide" : "Guide interactif de sécurité"}</p><h2>{t.checkTitle}</h2><p>{t.checkBody}</p><div className="checker-note"><span>08</span><p>{lang === "en" ? "questions · approximately two minutes · private to your browser" : "questions · environ deux minutes · privé dans votre navigateur"}</p></div></div><WarningGuide compact /></div></section>

    <section className="section programmes-home"><div className="shell"><div className="section-split-heading"><SectionHeading eyebrow={lang === "en" ? "Programme portfolio" : "Portefeuille de programmes"} title={t.programmeTitle} body={t.programmeBody} /><TextLink to={p("programmes")}>{lang === "en" ? "All programmes" : "Tous les programmes"}</TextLink></div>{query.isError && <EmptyBlock title={lang === "en" ? "Programmes could not be loaded" : "Impossible de charger les programmes"} />}{query.data?.programmes.length === 0 && <EmptyBlock />}<div className="programme-home-grid">{query.data?.programmes.map((programme, index) => <article className="programme-home-item" key={programme.id}><div className="programme-number">{String(index + 1).padStart(2, "0")}</div><StatusBadge status={programme.implementationStatus} /><h3>{lang === "en" ? programme.titleEn : programme.titleFr}</h3><p>{lang === "en" ? programme.summaryEn : programme.summaryFr}</p><TextLink to={`/${lang}/programmes/${lang === "en" ? programme.slugEn : programme.slugFr}`}>{t.viewProgramme}</TextLink></article>)}</div></div></section>

    <section className="section sentinel-home"><div className="shell sentinel-home-grid"><div><p className="eyebrow">ASMI Data Sentinel · {lang === "en" ? "Under development" : "En développement"}</p><h2>{lang === "en" ? "Signals are useful only when people remain protected." : "Les signaux ne sont utiles que si les personnes restent protégées."}</h2><p>{lang === "en" ? "A developing workflow for listening, verification, protection, aggregation and prevention action. No survivor case files. No invented public data." : "Un processus en développement pour écouter, vérifier, protéger, agréger et agir. Aucun dossier de survivant. Aucune donnée publique inventée."}</p><ActionLink to={p("sentinel")} secondary>{lang === "en" ? "How Data Sentinel works" : "Fonctionnement de Data Sentinel"}</ActionLink></div><ol className="sentinel-process">{(lang === "en" ? ["Listen", "Verify", "Protect", "Analyse", "Act & learn"] : ["Écouter", "Vérifier", "Protéger", "Analyser", "Agir et apprendre"]).map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item}</strong></li>)}</ol></div></section>

    {advocacyBlock ? <BlockView block={advocacyBlock} lang={lang} /> : <section className="section cms-block cms-cta"><div className="shell"><SectionHeading eyebrow={lang === "en" ? "Evidence-Based Advocacy" : "Plaidoyer fondé sur les données"} title={lang === "en" ? "Evidence must lead to responsible institutional action." : "Les données doivent conduire à une action institutionnelle responsable."} body={lang === "en" ? "ASMI turns reviewed learning into practical recommendations and dialogue. Data Sentinel supports this work without replacing advocacy." : "ASMI transforme les apprentissages vérifiés en recommandations pratiques et en dialogue. Data Sentinel soutient ce travail sans remplacer le plaidoyer."} /><ActionLink to={p("advocacy")}>{lang === "en" ? "Explore evidence-based advocacy" : "Découvrir le plaidoyer"}</ActionLink></div></section>}
    {additionalBlocks.map((block) => <BlockView key={block.id} block={block} lang={lang} />)}

    <section className="section news-home"><div className="shell"><div className="section-split-heading"><SectionHeading eyebrow={t.latest} title={t.newsTitle} /><TextLink to={p("news")}>{lang === "en" ? "News & events" : "Actualités et événements"}</TextLink></div>{query.data?.news.length === 0 && <EmptyBlock title={t.noNews} />}<div className="news-home-grid">{query.data?.news.map((article, index) => <article className={`news-home-card ${index === 0 ? "news-home-featured" : ""} ${article.imagePath ? newsImageOrientation(article.imagePath) : "no-image"}`} key={article.id}>{article.imagePath && <Link to={`/${lang}/${lang === "en" ? "news" : "actualites"}/${lang === "en" ? article.slugEn : article.slugFr}`} className={`news-image ${newsImageOrientation(article.imagePath)}`}><img src={article.imagePath} srcSet={newsImageSrcSet(article.imagePath)} sizes="(max-width: 760px) 100vw, 33vw" alt={lang === "en" ? article.imageAltEn ?? "" : article.imageAltFr ?? ""} loading="lazy" decoding="async" /></Link>}<div><p className="news-meta">{lang === "en" ? article.categoryEn : article.categoryFr} · {formatDate(article.publishedAt, lang)}</p><h3><Link to={`/${lang}/${lang === "en" ? "news" : "actualites"}/${lang === "en" ? article.slugEn : article.slugFr}`}>{lang === "en" ? article.titleEn : article.titleFr}</Link></h3><p>{lang === "en" ? article.excerptEn : article.excerptFr}</p></div></article>)}</div></div></section>

    <section className="section support-home"><div className="shell support-home-grid"><div><p className="eyebrow">{lang === "en" ? "Transparent contribution ledger" : "Registre transparent des contributions"}</p><h2>{t.supportTitle}</h2><p>{t.supportBody}</p><ActionLink to={p("support")}>{lang === "en" ? "Support responsibly" : "Soutenir responsablement"}</ActionLink></div><SupportLedger /></div></section>

    <div className="shell emergency-note"><strong>{lang === "en" ? "Not an emergency service" : "Pas un service d’urgence"}</strong><p>{lang === "en" ? "ASMI does not guarantee visas, jobs, cash, repatriation, treatment, accommodation, legal representation, recruitment verification or an immediate response. If someone is in immediate danger, contact competent local emergency or protection services." : "ASMI ne garantit ni visa, ni emploi, ni argent, ni rapatriement, ni traitement, ni logement, ni représentation juridique, ni vérification de recrutement, ni réponse immédiate. En cas de danger immédiat, contactez les services locaux compétents d’urgence ou de protection."}</p></div>
  </>;
}
