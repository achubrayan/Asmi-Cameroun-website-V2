import { useEffect, useRef, useState } from "react";
import { ChevronDown, Linkedin, Menu, MessageCircle, Search, X, Youtube } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { navigation, pageByKey, ui } from "@/content/site";
import { useLocale } from "@/hooks/useLocale";
import { NewsletterForm } from "./Forms";
import { OfficialLogo } from "./UI";
import { safeExternalUrl, useSiteSettings } from "@/hooks/useSiteSettings";

type Navigation = Array<{ label: string; items: string[][] }>;
function navigationOverride(raw: string | undefined, fallback: Navigation, lang: "en" | "fr"): Navigation {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    const items = parsed.flatMap((group: unknown): Navigation => {
      if (!group || typeof group !== "object" || !("label" in group) || !("items" in group) || typeof group.label !== "string" || !Array.isArray(group.items)) return [];
      const links = group.items.flatMap((entry: unknown): string[][] => Array.isArray(entry) && typeof entry[0] === "string" && typeof entry[1] === "string" && entry[1].startsWith(`/${lang}/`) ? [[entry[0], entry[1]]] : []);
      return links.length ? [{ label: group.label, items: links }] : [];
    });
    return items.length ? items : fallback;
  } catch { return fallback; }
}

function Brand({ onClick }: { onClick?: () => void }) {
  const { lang } = useLocale();
  return (
    <Link className="brand" to={`/${lang}`} onClick={onClick} aria-label="ASMI-Cameroun home">
      <OfficialLogo />
      <span><strong>ASMI</strong><small>Cameroun · Data Sentinel</small></span>
    </Link>
  );
}

function Header() {
  const { lang, otherPath } = useLocale();
  const [open, setOpen] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mobileMenu = useRef<HTMLDivElement>(null);
  const { settings } = useSiteSettings();
  const items = navigationOverride(settings[`navigation_${lang}`], navigation(lang), lang);
  const email = settings.contact_email || "contact@asmi-cameroun.org";
  const whatsapp = (settings.whatsapp_number || "+237692011334").replace(/[^\d+]/g, "");
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(null); setMobile(false); } };
    const outside = (event: MouseEvent) => { if (header.current && !header.current.contains(event.target as Node)) setOpen(null); };
    document.addEventListener("keydown", escape); document.addEventListener("mousedown", outside);
    return () => { document.removeEventListener("keydown", escape); document.removeEventListener("mousedown", outside); };
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobile]);
  useEffect(() => {
    if (!mobile || !mobileMenu.current) return;
    const previous = document.activeElement as HTMLElement | null;
    const menu = mobileMenu.current;
    const selector = 'a[href], button:not([disabled]), summary, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const items = () => Array.from(menu.querySelectorAll<HTMLElement>(selector)).filter((element) => element.getClientRects().length > 0);
    items()[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = items();
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    menu.addEventListener("keydown", trap);
    return () => { menu.removeEventListener("keydown", trap); previous?.focus(); };
  }, [mobile]);

  return (
    <>
      <a className="skip-link" href="#main">{ui[lang].skip}</a>
      <div className="utility-bar">
        <div className="shell utility-inner">
          <span>{ui[lang].verified}</span>
          <div><a href={`mailto:${email}`}>{email}</a><a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></div>
        </div>
      </div>
      <header className="site-header" ref={header}>
        <div className="shell header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label={lang === "en" ? "Primary navigation" : "Navigation principale"}>
            {items.map((item, index) => (
              <div className="nav-group" key={item.label}>
                <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>
                  {item.label}<ChevronDown aria-hidden="true" size={14} />
                </button>
                {open === index && <div className="nav-dropdown">
                  {item.items.map(([label, to]) => <NavLink key={to} to={to}>{label}</NavLink>)}
                </div>}
              </div>
            ))}
            <NavLink className="nav-contact" to={`/${lang}/${pageByKey.contact[lang]}`}>{ui[lang].contact}</NavLink>
          </nav>
          <div className="header-tools">
            <Link className="icon-link" to={`/${lang}/search`} aria-label={ui[lang].search}><Search aria-hidden="true" size={20} /></Link>
            <Link className="language-link" to={otherPath} aria-label={ui[lang].languageLabel}>{lang === "en" ? "FR" : "EN"}</Link>
            <Link className="header-check" to={`/${lang}/check`}>{ui[lang].check}</Link>
            <button className="mobile-trigger" type="button" onClick={() => setMobile(true)} aria-label={ui[lang].menu}><Menu aria-hidden="true" /></button>
          </div>
        </div>
      </header>
      {mobile && <div className="mobile-menu" ref={mobileMenu} role="dialog" aria-modal="true" aria-label={ui[lang].menu}>
        <div className="mobile-menu-top"><Brand onClick={() => setMobile(false)} /><button type="button" onClick={() => setMobile(false)} aria-label={ui[lang].close}><X aria-hidden="true" /></button></div>
        <nav className="mobile-nav">
          <Link to={`/${lang}`}>{ui[lang].home}</Link>
          {items.map((item) => <details key={item.label}><summary>{item.label}<ChevronDown aria-hidden="true" /></summary><div>{item.items.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</div></details>)}
          <Link to={`/${lang}/${pageByKey.contact[lang]}`}>{ui[lang].contact}</Link>
        </nav>
        <div className="mobile-menu-actions"><Link to={`/${lang}/check`}>{ui[lang].check}</Link><Link to={otherPath}>{ui[lang].language}</Link><Link to={`/${lang}/search`}>{ui[lang].search}</Link></div>
      </div>}
    </>
  );
}

function Footer() {
  const { lang } = useLocale();
  const { settings } = useSiteSettings();
  const p = (key: string) => `/${lang}/${pageByKey[key][lang]}`;
  const email = settings.contact_email || "contact@asmi-cameroun.org";
  const phone = settings.contact_phone || "+237 6 50 80 17 59";
  const whatsapp = settings.whatsapp_number || "+237 692 01 13 34";
  const whatsappHref = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  const address = settings[`address_${lang}`] || `Baressoumtou Aviation, Nkongsamba 3e, Moungo, Littoral, ${lang === "en" ? "Cameroon" : "Cameroun"}`;
  let social: Record<string, unknown> = {};
  try { const parsed: unknown = JSON.parse(settings.social_links ?? "{}"); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) social = parsed as Record<string, unknown>; } catch { /* retain approved institutional fallbacks */ }
  const linkedin = safeExternalUrl(social.linkedin, "https://www.linkedin.com/company/asmi-cameroun/");
  const youtube = safeExternalUrl(social.youtube, "https://www.youtube.com/@asmicameroun");
  const channel = safeExternalUrl(social.whatsapp, "https://whatsapp.com/channel/0029VbDo0dO7oQhV50i8uG2H");
  return (
    <footer className="site-footer">
      <div className="shell footer-newsletter">
        <div><p className="eyebrow">ASMI · {lang === "en" ? "Stay informed" : "Rester informé"}</p><h2>{ui[lang].newsletter}</h2><p>{ui[lang].newsletterBody}</p></div>
        <NewsletterForm />
      </div>
      <div className="shell footer-grid">
        <div className="footer-identity"><Brand /><p>{settings[`footer_${lang}`] || ui[lang].footerNote}</p><p>{lang === "en" ? "Récépissé de Déclaration d’Association N° 051/RDA/C16/SASC.- · 10 September 2026" : "Récépissé de Déclaration d’Association n° 051/RDA/C16/SASC.- · 10 septembre 2026"}</p></div>
        <div><h3>{ui[lang].about}</h3><Link to={p("about")}>{ui[lang].about}</Link><Link to={p("governance")}>{lang === "en" ? "Governance" : "Gouvernance"}</Link><Link to={p("legal")}>{lang === "en" ? "Legal identity" : "Identité juridique"}</Link><Link to={p("verification")}>{lang === "en" ? "Institutional verification" : "Vérification institutionnelle"}</Link></div>
        <div><h3>{lang === "en" ? "Knowledge" : "Connaissances"}</h3><Link to={p("sentinel")}>Data Sentinel</Link><Link to={p("resources")}>{ui[lang].resources}</Link><Link to={p("publications")}>{lang === "en" ? "Public documents" : "Documents publics"}</Link><Link to={p("news")}>{ui[lang].news}</Link></div>
        <div><h3>{ui[lang].contact}</h3><a href={`mailto:${email}`}>{email}</a><a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a><a href={whatsappHref} target="_blank" rel="noreferrer">{whatsapp} · WhatsApp</a><span>{address}</span></div>
      </div>
      <div className="shell footer-bottom">
        <div className="footer-policies"><Link to={p("privacy")}>{ui[lang].privacy}</Link><Link to={p("terms")}>{ui[lang].terms}</Link><Link to={p("cookies")}>{ui[lang].cookies}</Link><Link to={p("accessibility")}>{ui[lang].accessibility}</Link></div>
        <div className="footer-social"><a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin aria-hidden="true" size={19} /></a><a href={youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube aria-hidden="true" size={20} /></a><a href={channel} target="_blank" rel="noreferrer" aria-label="WhatsApp channel"><MessageCircle aria-hidden="true" size={19} /></a><Link to="/admin">{ui[lang].staff}</Link></div>
      </div>
      <p className="shell footer-verification">{lang === "en" ? "The existing public calls number is used provisionally and requires final administrative verification before production publication." : "Le numéro d’appel public existant est utilisé provisoirement et exige une vérification administrative finale avant la publication en production."}</p>
    </footer>
  );
}

export function SiteLayout() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) {
      window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 0);
    } else window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);
  return <><Header key={location.pathname} /><main id="main" tabIndex={-1}><Outlet /></main><Footer /></>;
}
