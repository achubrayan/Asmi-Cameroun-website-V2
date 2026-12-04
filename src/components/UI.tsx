import type { CSSProperties, ImgHTMLAttributes, ReactNode } from "react";
import { ArrowRight, ChevronRight, Database, SearchX } from "lucide-react";
import { Link } from "react-router";
import { useLocale } from "@/hooks/useLocale";
import { ui } from "@/content/site";
import type { GalleryImage } from "@/content/media";

export function OfficialLogo({ alt = "ASMI-Cameroun", className = "" }: { alt?: string; className?: string }) {
  return <span className={`official-logo ${className}`}><img src="/assets/brand/asmi-logo-transparent.png" alt={alt} width="84" height="84" decoding="sync" /></span>;
}

type FramedImageProps = ImgHTMLAttributes<HTMLImageElement> & { ratio?: string; focus?: string };

export function FramedImage({ ratio, focus = "50% 50%", style, ...props }: FramedImageProps) {
  const frameStyle: CSSProperties = { ...style, aspectRatio: ratio, objectPosition: focus };
  return <img {...props} style={frameStyle} />;
}

export function PhotoFigure({ photo, sizes, className = "", loading = "lazy" }: { photo: GalleryImage; sizes: string; className?: string; loading?: "eager" | "lazy" }) {
  const { lang } = useLocale();
  return <figure className={className}><FramedImage src={photo.src} srcSet={photo.srcSet} sizes={sizes} width={photo.width} height={photo.height} ratio={photo.ratio} focus={photo.focus} alt={lang === "en" ? photo.altEn : photo.altFr} loading={loading} decoding="async" /><figcaption>{lang === "en" ? photo.en : photo.fr}</figcaption></figure>;
}

export function ActionLink({ to, children, secondary = false, className = "" }: { to: string; children: string; secondary?: boolean; className?: string }) {
  return (
    <Link className={`action-link ${secondary ? "action-secondary" : ""} ${className}`} to={to}>
      <span className="action-label">{children}</span>
      <ArrowRight aria-hidden="true" size={18} />
    </Link>
  );
}

export function TextLink({ to, children }: { to: string; children: string }) {
  return <Link className="text-link" to={to}>{children}<ArrowRight aria-hidden="true" size={17} /></Link>;
}

export function SectionHeading({ eyebrow, title, body, invert = false }: { eyebrow?: string; title: string; body?: string; invert?: boolean }) {
  return (
    <div className={`section-heading ${invert ? "section-heading-invert" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {body && <p className="section-intro">{body}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children, image, imageSrcSet, imageAlt, imageRatio, imageFocus, caption }: {
  eyebrow: string; title: string; intro: string; children?: ReactNode; image?: string; imageSrcSet?: string; imageAlt?: string; imageRatio?: string; imageFocus?: string; caption?: string;
}) {
  return (
    <section className={`page-hero ${image ? "page-hero-media" : ""}`}>
      <div className="shell page-hero-grid">
        <div className="page-hero-copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="hero-intro">{intro}</p>
          {children && <div className="hero-actions">{children}</div>}
        </div>
        {image && <figure className="page-hero-figure"><FramedImage src={image} srcSet={imageSrcSet} sizes="(max-width: 1080px) 100vw, 40vw" alt={imageAlt ?? ""} ratio={imageRatio} focus={imageFocus} decoding="async" />{caption && <figcaption>{caption}</figcaption>}</figure>}
      </div>
    </section>
  );
}

export function Breadcrumbs({ current }: { current: string }) {
  const { lang } = useLocale();
  return (
    <nav className="breadcrumbs shell" aria-label={lang === "en" ? "Breadcrumb" : "Fil d’Ariane"}>
      <Link to={`/${lang}`}>{ui[lang].home}</Link><ChevronRight aria-hidden="true" size={14} /><span aria-current="page">{current}</span>
    </nav>
  );
}

export function LoadingBlock() {
  const { lang } = useLocale();
  return <div className="state-block" role="status"><span className="loading-line" />{ui[lang].loading}</div>;
}

export function ErrorBlock() {
  const { lang } = useLocale();
  return <div className="state-block state-error" role="alert">{ui[lang].error}</div>;
}

export function EmptyBlock({ title, body }: { title?: string; body?: string }) {
  const { lang } = useLocale();
  return (
    <div className="empty-block">
      <SearchX aria-hidden="true" size={28} />
      <h3>{title ?? ui[lang].empty}</h3>
      <p>{body ?? (lang === "en" ? "New material will appear after authorised review and publication." : "Les nouveaux contenus apparaîtront après revue et publication autorisées.")}</p>
    </div>
  );
}

export function DataEmpty() {
  const { lang } = useLocale();
  return (
    <div className="data-empty">
      <Database aria-hidden="true" size={36} />
      <p className="eyebrow">{lang === "en" ? "Honest empty state" : "État vide transparent"}</p>
      <h3>{lang === "en" ? "Public data currently under review" : "Données publiques en cours de revue"}</h3>
      <p>{lang === "en" ? "No validated public dataset is currently available. Synthetic sample values are not displayed as ASMI evidence." : "Aucun jeu de données public validé n’est disponible. Aucune valeur synthétique n’est présentée comme une donnée ASMI."}</p>
    </div>
  );
}

export const statusLabels: Record<string, { en: string; fr: string }> = {
  concept: { en: "Concept", fr: "Concept" }, under_development: { en: "Under development", fr: "En développement" },
  proposed_seeking_funding: { en: "Proposed / Seeking funding", fr: "Proposé / Recherche de financement" },
  approved_pilot: { en: "Approved pilot", fr: "Pilote approuvé" }, active: { en: "Active", fr: "Actif" },
  completed: { en: "Completed", fr: "Terminé" }, suspended: { en: "Suspended", fr: "Suspendu" }, archived: { en: "Archived", fr: "Archivé" },
  upcoming: { en: "Upcoming", fr: "À venir" }, postponed: { en: "Postponed", fr: "Reporté" }, cancelled: { en: "Cancelled", fr: "Annulé" },
};

export function StatusBadge({ status }: { status: string }) {
  const { lang } = useLocale();
  return <span className={`status-badge status-${status}`}>{statusLabels[status]?.[lang] ?? status.replaceAll("_", " ")}</span>;
}

export function formatDate(value: Date | string | null | undefined, lang: "en" | "fr") {
  if (!value) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export function formatFcfa(value: number, lang: "en" | "fr") {
  return `${new Intl.NumberFormat(lang === "en" ? "en-US" : "fr-FR").format(value)} FCFA`;
}
