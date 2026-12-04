import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, Search as SearchIcon } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { useLocale, usePageMeta } from "@/hooks/useLocale";
import { EmptyBlock, ErrorBlock, LoadingBlock, OfficialLogo, PageHero, TextLink } from "@/components/UI";
import WarningGuide from "@/components/WarningGuide";

export function RootRedirect() {
  const preferred = document.cookie.split("; ").find((item) => item.startsWith("asmi_lang="))?.split("=")[1];
  return <Navigate replace to={preferred === "fr" ? "/fr" : "/en"} />;
}

export function CheckPage() {
  const { lang } = useLocale();
  const title = lang === "en" ? "Check before you pay, travel or share." : "Vérifiez avant de payer, partir ou partager.";
  const intro = lang === "en" ? "Use eight practical questions to pause and assess warning signs in an employment or migration opportunity. No answer leaves your browser." : "Huit questions pratiques pour faire une pause et repérer les signaux d’alerte d’une offre d’emploi ou de migration. Aucune réponse ne quitte votre navigateur.";
  usePageMeta(title, intro, lang);
  return <><PageHero eyebrow={lang === "en" ? "Free interactive safety guide" : "Guide interactif de sécurité gratuit"} title={title} intro={intro} /><section className="section check-page"><div className="shell check-page-grid"><WarningGuide /><aside><p className="eyebrow">{lang === "en" ? "While you check" : "Pendant vos vérifications"}</p><ol><li>{lang === "en" ? "Do not rely solely on this tool or on documents supplied by a recruiter." : "Ne vous fiez pas uniquement à cet outil ou aux documents fournis par un recruteur."}</li><li>{lang === "en" ? "Keep your passport, passwords and one-time codes under your control." : "Gardez le contrôle de votre passeport, de vos mots de passe et codes à usage unique."}</li><li>{lang === "en" ? "Tell a trusted person and seek qualified advice when necessary." : "Informez une personne de confiance et demandez un avis qualifié si nécessaire."}</li></ol><div className="check-aside-note"><strong>{lang === "en" ? "Immediate danger?" : "Danger immédiat ?"}</strong><p>{lang === "en" ? "Contact competent local emergency or protection services. This website is not an emergency service." : "Contactez les services locaux compétents d’urgence ou de protection. Ce site n’est pas un service d’urgence."}</p></div></aside></div></section></>;
}

export function SearchPage() {
  const { lang } = useLocale();
  const [params, setParams] = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const term = params.get("q")?.trim() ?? "";
  const query = trpc.public.search.useQuery({ query: term, language: lang }, { enabled: term.length >= 2, retry: false });
  const title = lang === "en" ? "Search ASMI-Cameroun" : "Rechercher sur ASMI-Cameroun";
  usePageMeta(title, lang === "en" ? "Search published institutional pages, programmes, resources and news." : "Recherchez les pages institutionnelles, programmes, ressources et actualités publiés.", lang);
  const submit = (event: FormEvent) => { event.preventDefault(); setParams(value.trim().length >= 2 ? { q: value.trim() } : {}); };
  const typeLabel = (type: string) => ({ page: lang === "en" ? "Institutional page" : "Page institutionnelle", news: lang === "en" ? "News" : "Actualité", programme: "Programme", resource: lang === "en" ? "Guide" : "Guide" })[type] ?? type;
  return <><PageHero eyebrow={lang === "en" ? "Published public content" : "Contenus publics publiés"} title={title} intro={lang === "en" ? "Find approved information across the institutional website. Sensitive or internal records are never included." : "Trouvez les informations approuvées du site institutionnel. Les dossiers sensibles ou internes ne sont jamais inclus."} /><section className="section search-page"><div className="shell"><form className="global-search" onSubmit={submit} role="search"><SearchIcon aria-hidden="true" /><label><span className="sr-only">{title}</span><input type="search" minLength={2} maxLength={120} value={value} onChange={(event) => setValue(event.target.value)} placeholder={lang === "en" ? "Type at least two characters" : "Saisissez au moins deux caractères"} /></label><button type="submit">{lang === "en" ? "Search" : "Rechercher"}<ArrowRight size={17} /></button></form>{term.length < 2 ? <div className="search-start"><span>A–Z</span><p>{lang === "en" ? "Search prevention, governance, programmes, safe recruitment and more." : "Recherchez prévention, gouvernance, programmes, recrutement sûr et plus."}</p></div> : <><p className="search-count" aria-live="polite">{query.isLoading ? (lang === "en" ? "Searching…" : "Recherche…") : `${query.data?.length ?? 0} ${lang === "en" ? `results for “${term}”` : `résultats pour « ${term} »`}`}</p>{query.isLoading && <LoadingBlock />}{query.isError && <ErrorBlock />}{query.data?.length === 0 && <EmptyBlock title={lang === "en" ? "No published result" : "Aucun résultat publié"} body={lang === "en" ? "Try a shorter or broader search term." : "Essayez un terme plus court ou plus général."} />}<div className="search-results">{query.data?.map((result) => <article key={`${result.type}-${result.path}`}><p className="eyebrow">{typeLabel(result.type)}</p><h2><Link to={result.path}>{result.title}</Link></h2><p>{result.summary}</p><TextLink to={result.path}>{lang === "en" ? "Open result" : "Ouvrir le résultat"}</TextLink></article>)}</div></>}</div></section></>;
}

export function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const mutation = trpc.forms.unsubscribe.useMutation({ onSuccess: () => setDone(true) });
  usePageMeta("Newsletter preferences", "Manage an ASMI-Cameroun newsletter subscription.", "en");
  useEffect(() => { document.documentElement.lang = "en"; }, []);
  return <section className="unsubscribe-page"><div><Link to="/en"><OfficialLogo /></Link><p className="eyebrow">Newsletter · Confidentialité</p><h1>Email preference / Préférence de courriel</h1>{!token ? <p>This private link is incomplete. / Ce lien privé est incomplet.</p> : done ? <div className="form-success"><Check /><h2>Preference recorded / Préférence enregistrée</h2><p>If this subscription existed, it has been unsubscribed. / Si cet abonnement existait, il a été désactivé.</p></div> : <><p>Confirm that you no longer wish to receive institutional updates. / Confirmez que vous ne souhaitez plus recevoir les informations institutionnelles.</p><button className="form-submit" type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ token })}>Unsubscribe / Se désabonner</button>{mutation.isError && <p role="alert">The request could not be recorded. / La demande n’a pas pu être enregistrée.</p>}</>}<Link className="text-link" to="/en">Return to ASMI / Retour à ASMI<ArrowRight size={16} /></Link></div></section>;
}

export function NotFoundPage() {
  const { lang } = useLocale();
  const title = lang === "en" ? "This page could not be found." : "Cette page est introuvable.";
  usePageMeta(title, lang === "en" ? "Page not found" : "Page introuvable", lang);
  return <section className="not-found shell"><span className="not-found-number">404</span><p className="eyebrow">ASMI · {lang === "en" ? "Navigation" : "Navigation"}</p><h1>{title}</h1><p>{lang === "en" ? "The address may have changed, or the content may not be published. Try search or return to the homepage." : "L’adresse a peut-être changé ou le contenu n’est pas publié. Utilisez la recherche ou retournez à l’accueil."}</p><div className="hero-actions"><Link className="action-link" to={`/${lang}`}>{lang === "en" ? "Homepage" : "Accueil"}<ArrowRight size={17} /></Link><Link className="action-link action-secondary" to={`/${lang}/search`}>{lang === "en" ? "Search" : "Rechercher"}<SearchIcon size={17} /></Link></div></section>;
}
