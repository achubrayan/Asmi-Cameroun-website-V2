import { useEffect } from "react";
import { useLocation } from "react-router";
import { translatedPath, type Lang } from "@/content/site";
import { trpc } from "@/providers/trpc";
import { useSiteSettings } from "@/hooks/useSiteSettings";

function useTranslatedPath(target: Lang, currentPath: string) {
  const dynamic = /^\/(en|fr)\/(news|actualites|resources|ressources|programmes)\/[^/]+\/?$/.test(currentPath);
  const query = trpc.public.translate.useQuery({ path: currentPath }, {
    enabled: dynamic,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  return query.data?.path ?? translatedPath(target, currentPath);
}

export function useLocale() {
  const location = useLocation();
  const lang: Lang = location.pathname.startsWith("/fr") ? "fr" : "en";
  const otherPath = useTranslatedPath(lang === "en" ? "fr" : "en", location.pathname);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.cookie = `asmi_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [lang]);
  return { lang, path: location.pathname, otherPath };
}

function setMeta(selector: string, attribute: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (!element) {
    element = document.createElement(selector.startsWith("link") ? "link" : "meta");
    const match = selector.match(/\[(name|property|rel|hreflang)="([^"]+)"\]/g) ?? [];
    for (const part of match) {
      const attributeMatch = part.match(/\[(name|property|rel|hreflang)="([^"]+)"\]/);
      if (attributeMatch) element.setAttribute(attributeMatch[1], attributeMatch[2]);
    }
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

export function usePageMeta(title: string, description: string, lang: Lang) {
  const location = useLocation();
  const { settings } = useSiteSettings();
  const otherPath = useTranslatedPath(lang === "en" ? "fr" : "en", location.pathname);
  const resolvedTitle = title || settings[`default_seo_title_${lang}`] || "ASMI-Cameroun";
  const resolvedDescription = description || settings[`default_seo_description_${lang}`] || (lang === "en" ? "Safer decisions. Stronger protection. Evidence with dignity." : "Des décisions plus sûres. Une protection renforcée. Des données dans la dignité.");
  useEffect(() => {
    const enPath = lang === "en" ? location.pathname : otherPath;
    const frPath = lang === "fr" ? location.pathname : otherPath;
    document.title = `${resolvedTitle} | ASMI-Cameroun`;
    setMeta('meta[name="description"]', "content", resolvedDescription);
    setMeta('meta[property="og:title"]', "content", resolvedTitle);
    setMeta('meta[property="og:description"]', "content", resolvedDescription);
    setMeta('meta[property="og:type"]', "content", "website");
    setMeta('meta[property="og:site_name"]', "content", "ASMI-Cameroun");
    setMeta('meta[property="og:locale"]', "content", lang === "en" ? "en_CM" : "fr_CM");
    setMeta('meta[property="og:url"]', "content", `${window.location.origin}${location.pathname}`);
    setMeta('meta[property="og:image"]', "content", `${window.location.origin}/assets/social/asmi-og-preview.jpg`);
    setMeta('meta[property="og:image:width"]', "content", "1200");
    setMeta('meta[property="og:image:height"]', "content", "630");
    setMeta('meta[property="og:image:alt"]', "content", "ASMI-Cameroun — Check before you pay. Check before you travel.");
    setMeta('meta[name="twitter:card"]', "content", "summary_large_image");
    setMeta('link[rel="canonical"]', "href", `${window.location.origin}${location.pathname}`);
    setMeta('link[rel="alternate"][hreflang="en"]', "href", `${window.location.origin}${enPath}`);
    setMeta('link[rel="alternate"][hreflang="fr"]', "href", `${window.location.origin}${frPath}`);
    setMeta('link[rel="alternate"][hreflang="x-default"]', "href", `${window.location.origin}${enPath}`);
  }, [resolvedTitle, resolvedDescription, lang, location.pathname, otherPath]);
}
