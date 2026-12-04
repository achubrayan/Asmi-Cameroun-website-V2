import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { SectionHeading } from "./UI";
import { safeLocalPath, safeMediaPath } from "@/lib/safe-content";
export { safeLocalPath, safeMediaPath } from "@/lib/safe-content";
function PlainText({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>;
}

export type CmsBlock = {
  id: number;
  blockKey: string;
  blockType: "hero" | "rich_text" | "pillars" | "cta" | "image" | "links";
  sortOrder: number;
  visible: boolean;
  configEn: Record<string, unknown>;
  configFr: Record<string, unknown>;
};

export function blockConfig(block: CmsBlock | undefined, lang: "en" | "fr") {
  return (block ? (lang === "en" ? block.configEn : block.configFr) : {}) ?? {};
}

export function configText(config: Record<string, unknown>, key: string, fallback = "") {
  return typeof config[key] === "string" ? String(config[key]) : fallback;
}

export function BlockView({ block, lang }: { block: CmsBlock; lang: "en" | "fr" }) {
  const config = blockConfig(block, lang);
  const title = configText(config, "title");
  const body = configText(config, "body");
  if (block.blockType === "hero") return null;
  if (block.blockType === "pillars") {
    const items = Array.isArray(config.items) ? config.items.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object") : [];
    return <section className="section pillars-section cms-block" data-block={block.blockKey}><div className="shell"><SectionHeading eyebrow={configText(config, "eyebrow", lang === "en" ? "Strategic approach" : "Approche stratégique")} title={title} body={body || undefined} /><div className="pillars-list">{items.map((item, index) => <Link to={safeLocalPath(item.href, `/${lang}`)} className="pillar-row" key={configText(item, "title", String(index))}><span>{String(index + 1).padStart(2, "0")}</span><h3>{configText(item, "title")}</h3><p>{configText(item, "body")}</p><ArrowRight aria-hidden="true" /></Link>)}</div></div></section>;
  }
  if (block.blockType === "image") {
    const src = safeMediaPath(config.image);
    if (!src) return null;
    return <section className="section cms-block cms-image-block" data-block={block.blockKey}><figure className="shell"><img src={src} alt={configText(config, "alt")} loading="lazy" decoding="async" />{(title || body) && <figcaption><strong>{title}</strong>{body && <p>{body}</p>}</figcaption>}</figure></section>;
  }
  if (block.blockType === "links") {
    const items = Array.isArray(config.items) ? config.items.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object") : [];
    return <section className="section cms-block cms-links-block" data-block={block.blockKey}><div className="shell"><SectionHeading title={title} body={body || undefined} /><div>{items.map((item, index) => <Link className="text-link" key={index} to={safeLocalPath(item.href, `/${lang}`)}>{configText(item, "label")}<ArrowRight size={16} /></Link>)}</div></div></section>;
  }
  return <section className={`section cms-block cms-${block.blockType}`} data-block={block.blockKey}><div className="shell"><SectionHeading eyebrow={configText(config, "eyebrow") || undefined} title={title} body={block.blockType === "cta" ? body || undefined : undefined} />{block.blockType === "rich_text" && <PlainText text={body} />}{block.blockType === "cta" && <Link className="action-link" to={safeLocalPath(config.href, `/${lang}/contact`)}><span className="action-label">{configText(config, "linkLabel", lang === "en" ? "Learn more" : "En savoir plus")}</span><ArrowRight size={18} /></Link>}</div></section>;
}
