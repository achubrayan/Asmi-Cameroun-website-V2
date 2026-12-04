import { Download, FileText, Mail, MapPin, Phone, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useLocale, usePageMeta } from "@/hooks/useLocale";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { pageByKey, type PageDefinition } from "@/content/site";
import { aboutPhotoRecord, preventionPhotos, responsiveTeamSrcSet } from "@/content/media";
import { frenchPages } from "@/content/fr";
import { Breadcrumbs, EmptyBlock, ErrorBlock, LoadingBlock, PageHero, PhotoFigure, TextLink, formatDate } from "@/components/UI";
import { ContactForm, PartnershipForm, PledgeForm, ProtectionGuidanceForm, SupportLedger, VolunteerForm } from "@/components/Forms";
import { BlockView, blockConfig, configText, safeLocalPath, safeMediaPath, type CmsBlock } from "@/components/ContentBlocks";

export function RichText({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>;
}

function LegalRecord() {
  const { lang } = useLocale();
  const rows = lang === "en" ? [
    ["Legal name", "African Safe Migration Initiative – Cameroun"], ["Declaration receipt", "N° 051/RDA/C16/SASC.-"],
    ["Declaration date", "10 September 2026"], ["Registration authority", "Prefect of Moungo Division"],
    ["Tax identification (NIU)", "M092618964610Q"], ["Tax centre", "CFLP Nkongsamba"],
    ["Registered headquarters", "Baressoumtou Aviation, Nkongsamba 3e, Moungo, Littoral, Cameroon"],
  ] : [
    ["Nom légal", "African Safe Migration Initiative – Cameroun"], ["Récépissé de déclaration", "N° 051/RDA/C16/SASC.-"],
    ["Date de déclaration", "10 septembre 2026"], ["Autorité d’enregistrement", "Préfet du département du Moungo"],
    ["Identifiant fiscal (NIU)", "M092618964610Q"], ["Centre des impôts", "CFLP Nkongsamba"],
    ["Siège social", "Baressoumtou Aviation, Nkongsamba 3e, Moungo, Littoral, Cameroun"],
  ];
  return <dl className="legal-record">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function TeamList() {
  const { lang } = useLocale();
  const query = trpc.public.team.useQuery();
  if (query.isLoading) return <LoadingBlock />;
  if (query.isError) return <ErrorBlock />;
  if (!query.data?.length) return <EmptyBlock />;
  return <div className="team-list">{query.data.map((person) => <article className="team-person" key={person.id}>{person.photoPath ? <img src={person.photoPath} srcSet={responsiveTeamSrcSet(person.photoPath)} sizes="(max-width: 680px) 85px, 130px" width="130" height="160" alt={lang === "en" ? `${person.fullName}, authorised institutional portrait` : `${person.fullName}, portrait institutionnel autorisé`} loading="lazy" decoding="async" /> : <div className="team-monogram" aria-hidden="true">{person.fullName.split(" ").slice(0, 2).map((word) => word[0]).join("")}</div>}<div><p className="eyebrow">{person.statutoryRoleEn ? (lang === "en" ? "Statutory role" : "Fonction statutaire") : (lang === "en" ? "Operational role" : "Fonction opérationnelle")}</p><h3>{person.fullName}</h3><p>{lang === "en" ? person.statutoryRoleEn ?? person.operationalRoleEn : person.statutoryRoleFr ?? person.operationalRoleFr}</p>{(person.biographyEn || person.biographyFr) && <p>{lang === "en" ? person.biographyEn : person.biographyFr}</p>}</div></article>)}</div>;
}

function PolicyDocuments() {
  const { lang } = useLocale();
  const query = trpc.public.policies.useQuery();
  if (query.isLoading) return <LoadingBlock />;
  if (query.isError) return <ErrorBlock />;
  if (!query.data?.length) return <EmptyBlock />;
  return <div className="document-list">{query.data.map((document) => <article key={document.id}><FileText aria-hidden="true" /><div><p className="eyebrow">{document.version}</p><h3>{lang === "en" ? document.titleEn : document.titleFr}</h3><p>{document.approvedAt ? `${lang === "en" ? "Approved / adopted" : "Approuvé / adopté"} · ${formatDate(document.approvedAt, lang)}` : ""}</p></div><a href={document.filePath} target="_blank" rel="noreferrer" aria-label={`${lang === "en" ? "Open" : "Ouvrir"} ${lang === "en" ? document.titleEn : document.titleFr}`}><Download aria-hidden="true" /><span>{lang === "en" ? "Open PDF" : "Ouvrir le PDF"}</span></a></article>)}</div>;
}

const faq = {
  en: [
    ["Is ASMI-Cameroun a government agency or recruitment company?", "No. ASMI is an independent, legally declared Cameroonian civil society association. It does not issue visas, recruit workers or represent a government."],
    ["Can ASMI verify that a job offer is genuine?", "ASMI provides general education and can help you identify questions to ask. It does not guarantee recruitment verification or certify employers. Use independent employer channels and qualified authorities or advisers."],
    ["Can I request emergency rescue, money or repatriation here?", "No emergency, rescue, cash, repatriation or immediate-response service is guaranteed. If anyone is in immediate danger, contact competent local emergency or protection services."],
    ["Should I send my passport or describe a survivor case in the contact form?", "No. Never submit passport scans, identity documents, medical histories, immigration files, exact protected locations or a survivor narrative through these public forms."],
    ["Does conference attendance mean ASMI is a partner of the organiser?", "No. Attendance, invitations and exploratory meetings are recorded as exactly that. They do not imply partnership, endorsement or funding."],
    ["Is an online pledge a completed donation?", "No. A pledge records an intention. Only an authorised Finance Reviewer can confirm a contribution after reconciliation. No online card or mobile-money payment is taken."],
    ["Are ASMI programmes already delivering their proposed targets?", "Not unless a programme is explicitly marked active or completed and verified results are published. Proposed targets are not achievements."],
    ["How can I report a privacy or accessibility concern?", "Email contact@asmi-cameroun.org with the relevant page and a short non-sensitive description. Privacy-specific requests may be sent to salif@asmi-cameroun.org."],
  ],
  fr: [
    ["ASMI-Cameroun est-elle un organisme public ou une entreprise de recrutement ?", "Non. ASMI est une association camerounaise indépendante de la société civile, légalement déclarée. Elle ne délivre pas de visa, ne recrute pas de travailleurs et ne représente pas le Gouvernement."],
    ["ASMI peut-elle garantir l’authenticité d’une offre d’emploi ?", "ASMI fournit une éducation générale et aide à formuler les bonnes questions. Elle ne garantit pas la vérification du recrutement et ne certifie pas les employeurs. Utilisez des canaux indépendants et des conseillers ou autorités qualifiés."],
    ["Puis-je demander ici un sauvetage urgent, de l’argent ou un rapatriement ?", "Aucun service d’urgence, de sauvetage, d’aide financière, de rapatriement ou de réponse immédiate n’est garanti. En danger immédiat, contactez les services locaux compétents d’urgence ou de protection."],
    ["Dois-je envoyer mon passeport ou décrire un cas de survivant dans le formulaire ?", "Non. Ne transmettez jamais de passeport, pièce d’identité, dossier médical ou migratoire, lieu protégé précis ou récit de survivant via ces formulaires publics."],
    ["La participation à une conférence signifie-t-elle un partenariat avec l’organisateur ?", "Non. Une participation, une invitation ou une réunion exploratoire est présentée comme telle. Elle n’implique ni partenariat, ni approbation, ni financement."],
    ["Une promesse en ligne est-elle un don réalisé ?", "Non. Elle enregistre une intention. Seul un réviseur financier autorisé peut confirmer une contribution après rapprochement. Aucun paiement par carte ou mobile money n’est prélevé."],
    ["Les programmes atteignent-ils déjà leurs cibles proposées ?", "Uniquement si un programme est explicitement actif ou terminé et si des résultats vérifiés sont publiés. Les cibles proposées ne sont pas des réalisations."],
    ["Comment signaler un problème de confidentialité ou d’accessibilité ?", "Écrivez à contact@asmi-cameroun.org avec la page concernée et une brève description non sensible. Les demandes de confidentialité peuvent être adressées à salif@asmi-cameroun.org."],
  ],
};

function ContactDetails() {
  const { lang } = useLocale();
  const { settings } = useSiteSettings();
  const email = settings.contact_email || "contact@asmi-cameroun.org";
  const phone = settings.contact_phone || "+237 650 80 17 59";
  const whatsapp = settings.whatsapp_number || "+237 692 01 13 34";
  const address = settings[`address_${lang}`] || `Baressoumtou Aviation, Nkongsamba 3e, Moungo, Littoral, ${lang === "en" ? "Cameroon" : "Cameroun"}`;
  return <div className="contact-details"><a href={`mailto:${email}`}><Mail aria-hidden="true" /><span>{lang === "en" ? "General institutional email" : "Courriel institutionnel général"}<strong>{email}</strong></span></a><a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><Phone aria-hidden="true" /><span>WhatsApp<strong>{whatsapp}</strong></span></a><div><MapPin aria-hidden="true" /><span>{lang === "en" ? "Headquarters" : "Siège"}<strong>{address}</strong></span></div><p>{lang === "en" ? `Public calls: ${phone} — provisional, pending final administrative verification.` : `Appels publics : ${phone} — provisoire, en attente de vérification administrative finale.`}</p></div>;
}

function CookieControl() {
  const { lang } = useLocale();
  const [cleared, setCleared] = useState(false);
  const clear = () => { document.cookie = "asmi_lang=; Path=/; Max-Age=0; SameSite=Lax"; setCleared(true); };
  return <div className="cookie-control"><button type="button" onClick={clear}><Trash2 aria-hidden="true" size={18} />{lang === "en" ? "Clear language preference" : "Effacer la préférence de langue"}</button>{cleared && <p role="status">{lang === "en" ? "The language-preference cookie has been cleared." : "Le cookie de préférence de langue a été effacé."}</p>}</div>;
}

function ContextPhotoRecord({ kind }: { kind: "about" | "protection" }) {
  const { lang } = useLocale();
  const about = kind === "about";
  const photos = about ? aboutPhotoRecord : preventionPhotos;
  const title = about
    ? (lang === "en" ? "General Assembly and institutional record" : "Assemblée générale et dossier institutionnel")
    : (lang === "en" ? "Prevention messages, visible and practical" : "Des messages de prévention visibles et pratiques");
  const body = about
    ? (lang === "en" ? "Photographs from ASMI-Cameroun’s September 2026 General Assembly in Nkongsamba, including team members holding institutional documents." : "Photographies de l’Assemblée générale d’ASMI-Cameroun de septembre 2026 à Nkongsamba, avec des membres de l’équipe tenant des documents institutionnels.")
    : (lang === "en" ? "ASMI-Cameroun’s Stop Human Trafficking polos carry the prevention message: data, prevention and protection." : "Les polos Stop Human Trafficking d’ASMI-Cameroun portent le message de prévention : données, prévention et protection.");
  return <section className="section contextual-photos" aria-labelledby={`${kind}-photo-title`}><div className="shell"><div className="context-photo-heading"><p className="eyebrow">ASMI · {lang === "en" ? "Photographic record" : "Registre photographique"}</p><div><h2 id={`${kind}-photo-title`}>{title}</h2><p>{body}</p></div></div><div className={`context-photo-grid context-${kind}-grid`}>{photos.map((photo) => <PhotoFigure key={photo.src} photo={photo} sizes={about ? "(max-width: 680px) 100vw, (max-width: 1080px) 50vw, 570px" : "(max-width: 680px) 100vw, (max-width: 1080px) 50vw, 390px"} />)}</div></div></section>;
}

function PageSlot({ pageKey }: { pageKey: string }) {
  const { lang } = useLocale();
  if (pageKey === "legal" || pageKey === "verification") return <LegalRecord />;
  if (pageKey === "leadership") return <TeamList />;
  if (pageKey === "publications" || pageKey === "safeguarding") return <PolicyDocuments />;
  if (pageKey === "faq") return <div className="faq-list">{faq[lang].map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{String(index + 1).padStart(2, "0")}</span>{question}</summary><p>{answer}</p></details>)}</div>;
  if (pageKey === "contact") return <div className="contact-page-grid"><div><ContactDetails /><ContactForm /></div><ProtectionGuidanceForm /></div>;
  if (pageKey === "volunteer") return <div className="form-page-panel"><VolunteerForm /></div>;
  if (pageKey === "collaborate" || pageKey === "partnerships") return <div className="form-page-panel"><PartnershipForm /></div>;
  if (pageKey === "support") return <div className="support-page-grid"><div><SupportLedger /><div className="payment-boundary"><ShieldCheck aria-hidden="true" /><h3>{lang === "en" ? "No payment is taken on this website" : "Aucun paiement n’est prélevé sur ce site"}</h3><p>{lang === "en" ? "After recording a pledge, use only payment instructions confirmed by ASMI’s authorised Treasurer. Never send card credentials, PINs or one-time codes through this form." : "Après une promesse, utilisez uniquement les instructions confirmées par le Trésorier autorisé d’ASMI. Ne transmettez jamais de carte, code PIN ou code à usage unique via ce formulaire."}</p></div></div><div className="form-page-panel"><PledgeForm /></div></div>;
  if (pageKey === "protection") return <div className="form-page-panel"><ProtectionGuidanceForm /></div>;
  if (pageKey === "cookies") return <CookieControl />;
  return null;
}

export default function StaticPage({ definition }: { definition: PageDefinition }) {
  const { lang } = useLocale();
  const local = lang === "fr" ? frenchPages[definition.key] : definition;
  const query = trpc.public.page.useQuery({ slug: definition[lang], language: lang });
  const cms = query.data;
  const blocks = (cms?.blocks ?? []) as CmsBlock[];
  const heroBlock = blocks.find((block) => block.blockType === "hero");
  const heroContent = blockConfig(heroBlock, lang);
  const body = cms ? (lang === "en" ? cms.bodyEn : cms.bodyFr) : null;
  const hasOverride = Boolean(body);
  const title = configText(heroContent, "title", cms ? (lang === "en" ? cms.titleEn : cms.titleFr) : local.title);
  const intro = configText(heroContent, "intro", cms ? (lang === "en" ? cms.summaryEn : cms.summaryFr) : local.intro);
  const heroImage = safeMediaPath(heroContent.image) || (definition.key === "about"
    ? "/assets/team/asmi-cameroun-team-general-assembly-2026-01-640w.webp"
    : definition.key === "protection"
      ? "/assets/team/asmi-cameroun-stop-human-trafficking-polo-2026-03-640w.webp"
      : undefined);
  const heroImageAlt = configText(heroContent, "alt", definition.key === "protection"
    ? (lang === "en" ? "ASMI-Cameroun team members wearing official Stop Human Trafficking polos" : "Membres d’ASMI-Cameroun portant les polos officiels Stop Human Trafficking")
    : (lang === "en" ? "ASMI-Cameroun General Assembly, September 2026" : "Assemblée générale d’ASMI-Cameroun, septembre 2026"));
  const heroCaption = configText(heroContent, "caption", definition.key === "protection"
    ? (lang === "en" ? "ASMI-Cameroun prevention messaging: Data • Prevention • Protection." : "Message de prévention d’ASMI-Cameroun : Données • Prévention • Protection.")
    : (lang === "en" ? "Team members during ASMI-Cameroun’s September 2026 General Assembly." : "Membres de l’équipe lors de l’Assemblée générale de septembre 2026."));
  const heroRatio = definition.key === "about" ? "3 / 2" : definition.key === "protection" ? "16 / 9" : undefined;
  const heroFocus = definition.key === "about" ? "50% 46%" : "50% 50%";
  usePageMeta(title, intro, lang);
  return <>
    <Breadcrumbs current={title} />
    <PageHero eyebrow={local.eyebrow} title={title} intro={intro} image={heroImage} imageSrcSet={heroImage?.startsWith("/assets/") ? responsiveTeamSrcSet(heroImage) : undefined} imageAlt={heroImageAlt} imageRatio={heroRatio} imageFocus={heroFocus} caption={heroImage ? heroCaption : undefined}>
      {definition.key === "awareness" && <TextLink to={`/${lang}/check`}>{lang === "en" ? "Use the interactive guide" : "Utiliser le guide interactif"}</TextLink>}
      {definition.key === "verification" && <TextLink to={`/${lang}/publications`}>{lang === "en" ? "Open public documents" : "Ouvrir les documents publics"}</TextLink>}
      {heroBlock && configText(heroContent, "linkLabel") && <TextLink to={safeLocalPath(heroContent.href, `/${lang}/contact`)}>{configText(heroContent, "linkLabel")}</TextLink>}
    </PageHero>
    {(!blocks.length || hasOverride) && <section className="section static-content"><div className="shell static-layout"><div className="static-sections">
      {!blocks.length && local.sections.map((section, index) => <section key={section.heading} id={definition.key === "ethics" && index === 0 ? "surveys" : undefined}><span className="section-index">{String(index + 1).padStart(2, "0")}</span><div><h2>{section.heading}</h2><RichText text={section.body} />{section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}</div></section>)}
      {hasOverride && <section><span className="section-index">+</span><div><h2>{lang === "en" ? "Reviewed institutional update" : "Mise à jour institutionnelle revue"}</h2><RichText text={body ?? ""} /></div></section>}
    </div><aside className="static-aside"><p className="eyebrow">ASMI · {lang === "en" ? "Related" : "À découvrir"}</p><Link to={`/${lang}/${pageByKey.resources[lang]}`}>{lang === "en" ? "Practical resources" : "Ressources pratiques"}</Link><Link to={`/${lang}/${pageByKey.safeguarding[lang]}`}>{lang === "en" ? "Safeguarding & data protection" : "Protection et données"}</Link><Link to={`/${lang}/${pageByKey.contact[lang]}`}>{lang === "en" ? "Contact safely" : "Nous contacter"}</Link></aside></div></section>}
    {blocks.filter((block) => block.blockType !== "hero").map((block) => <BlockView key={block.id} block={block} lang={lang} />)}
    {(definition.key === "about" || definition.key === "protection") && <ContextPhotoRecord kind={definition.key} />}
    <section className="section page-slot"><div className="shell"><PageSlot pageKey={definition.key} /></div></section>
    {["contact", "protection", "volunteer", "support"].includes(definition.key) && <div className="shell emergency-note"><strong>{lang === "en" ? "Important service boundary" : "Limite de service importante"}</strong><p>{lang === "en" ? "This website is not an emergency service and does not guarantee visas, jobs, cash, repatriation, treatment, accommodation, legal representation, recruitment verification or an immediate response." : "Ce site n’est pas un service d’urgence et ne garantit ni visa, ni emploi, ni argent, ni rapatriement, ni traitement, ni logement, ni représentation juridique, ni vérification de recrutement, ni réponse immédiate."}</p></div>}
  </>;
}
