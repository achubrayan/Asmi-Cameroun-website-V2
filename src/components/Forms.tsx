import { useState, type FormEvent, type ReactNode } from "react";
import { Check, ShieldAlert } from "lucide-react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useLocale } from "@/hooks/useLocale";
import { ui } from "@/content/site";
import { formatFcfa } from "./UI";

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="form-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function Honeypot() {
  return <div className="form-honeypot" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>;
}

function Submit({ pending, children }: { pending: boolean; children: string }) {
  return <button className="form-submit" type="submit" disabled={pending}>{pending ? "…" : children}</button>;
}

function FormError({ message }: { message: string }) {
  return <p className="form-message form-message-error" role="alert">{message}</p>;
}

export function NewsletterForm() {
  const { lang } = useLocale();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [path, setPath] = useState("");
  const subscribe = trpc.forms.subscribe.useMutation({ onSuccess: (data) => { setPath(data.unsubscribePath); setEmail(""); setConsent(false); } });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    subscribe.mutate({ email, language: lang, consent: consent as true, website: String(form.get("website") ?? "") });
  };
  if (path) return <div className="newsletter-success" role="status"><Check aria-hidden="true" /><p>{ui[lang].subscribed} <Link to={path}>{ui[lang].unsubscribe}</Link></p><button type="button" onClick={() => setPath("")}>{lang === "en" ? "Add another email" : "Ajouter une autre adresse"}</button></div>;
  return <form className="newsletter-form" onSubmit={submit}><Honeypot /><Field label={ui[lang].email}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={320} autoComplete="email" /></Field><label className="consent-row"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required /><span>{ui[lang].consentNews}</span></label>{subscribe.isError && <FormError message={ui[lang].formError} />}<Submit pending={subscribe.isPending}>{ui[lang].subscribe}</Submit></form>;
}

const contactCategories = [
  ["general", "General enquiry", "Demande générale"], ["programmes", "Programmes & community awareness", "Programmes et sensibilisation"],
  ["partnership", "Partnership & funding", "Partenariat et financement"], ["research", "Research & data", "Recherche et données"],
  ["media", "Media & communications", "Médias et communication"], ["volunteering", "Volunteering", "Bénévolat"],
  ["privacy", "Privacy & data protection", "Confidentialité et données"], ["protection_guidance", "Protection guidance", "Orientation en protection"],
] as const;

export function ContactForm() {
  const { lang } = useLocale();
  const [reference, setReference] = useState("");
  const mutation = trpc.forms.contact.useMutation({ onSuccess: (data) => setReference(data.reference) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    mutation.mutate({
      name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), category: String(data.get("category") ?? "general") as typeof contactCategories[number][0],
      message: String(data.get("message") ?? ""), language: lang, consent: data.get("consent") === "on" ? true : false as never, website: String(data.get("website") ?? ""),
    });
  };
  if (reference) return <SuccessPanel title={lang === "en" ? "Enquiry recorded" : "Demande enregistrée"} body={lang === "en" ? `Reference ${reference}. An authorised reviewer can now process this enquiry.` : `Référence ${reference}. Un réviseur autorisé peut maintenant traiter cette demande.`} />;
  return <form className="institutional-form" onSubmit={submit}><Honeypot />
    <div className="form-grid"><Field label={lang === "en" ? "Name" : "Nom"}><input name="name" required minLength={2} maxLength={180} autoComplete="name" /></Field><Field label={ui[lang].email}><input name="email" type="email" required maxLength={320} autoComplete="email" /></Field></div>
    <Field label={lang === "en" ? "Enquiry category" : "Catégorie de demande"}><select name="category" defaultValue="general">{contactCategories.map(([value, en, fr]) => <option key={value} value={value}>{lang === "en" ? en : fr}</option>)}</select></Field>
    <Field label={lang === "en" ? "Non-sensitive message" : "Message non sensible"} hint={lang === "en" ? "Do not include identity documents, medical details, exact protected locations or a survivor case narrative." : "N’incluez ni pièce d’identité, ni donnée médicale, ni lieu protégé précis, ni récit de cas de survivant."}><textarea name="message" required minLength={10} maxLength={4000} rows={6} /></Field>
    <label className="consent-row"><input name="consent" type="checkbox" required /><span>{lang === "en" ? "I consent to ASMI using this information to review and respond to my enquiry." : "Je consens à ce qu’ASMI utilise ces informations pour examiner et répondre à ma demande."}</span></label>
    {mutation.isError && <FormError message={ui[lang].formError} />}<Submit pending={mutation.isPending}>{lang === "en" ? "Send enquiry" : "Envoyer la demande"}</Submit>
  </form>;
}

export function ProtectionGuidanceForm() {
  const { lang } = useLocale();
  const [reference, setReference] = useState("");
  const mutation = trpc.forms.protectionGuidance.useMutation({ onSuccess: (data) => setReference(data.reference) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    mutation.mutate({ name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), language: lang, consent: data.get("consent") === "on" ? true : false as never, website: String(data.get("website") ?? "") });
  };
  return <div className="protection-form"><ShieldAlert aria-hidden="true" /><h3>{lang === "en" ? "Request a privacy-conscious response" : "Demander une réponse respectueuse de la confidentialité"}</h3><p>{lang === "en" ? "This pathway records only your name, email and request. Do not describe a case. It is not an emergency channel." : "Ce parcours enregistre uniquement votre nom, votre courriel et votre demande. Ne décrivez aucun cas. Ce n’est pas un canal d’urgence."}</p>{reference ? <SuccessPanel title={lang === "en" ? "Minimal request recorded" : "Demande minimale enregistrée"} body={`${lang === "en" ? "Reference" : "Référence"} ${reference}`} /> : <form className="institutional-form" onSubmit={submit}><Honeypot /><div className="form-grid"><Field label={lang === "en" ? "Name or preferred alias" : "Nom ou alias préféré"}><input name="name" required minLength={2} maxLength={180} /></Field><Field label={ui[lang].email}><input name="email" type="email" required /></Field></div><label className="consent-row"><input name="consent" type="checkbox" required /><span>{lang === "en" ? "I consent to a response to this minimal request and understand that no emergency response is guaranteed." : "Je consens à recevoir une réponse à cette demande minimale et comprends qu’aucune réponse d’urgence n’est garantie."}</span></label>{mutation.isError && <FormError message={ui[lang].formError} />}<Submit pending={mutation.isPending}>{lang === "en" ? "Request guidance" : "Demander une orientation"}</Submit></form>}</div>;
}

export function VolunteerForm() {
  const { lang } = useLocale();
  const [reference, setReference] = useState("");
  const mutation = trpc.forms.volunteer.useMutation({ onSuccess: (data) => setReference(data.reference) });
  const areas = [["community_awareness", "Community awareness", "Sensibilisation communautaire"], ["data_research", "Data & research", "Données et recherche"], ["programme_support", "Programme support", "Appui aux programmes"], ["communications", "Communications", "Communication"], ["legal_policy", "Legal and policy research", "Recherche juridique et politique"], ["administration", "Administration", "Administration"], ["other", "Other", "Autre"]] as const;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const d = new FormData(event.currentTarget);
    mutation.mutate({ name: String(d.get("name") ?? ""), email: String(d.get("email") ?? ""), location: String(d.get("location") ?? ""), skills: String(d.get("skills") ?? ""), preferredArea: String(d.get("preferredArea") ?? "other") as typeof areas[number][0], language: lang, motivation: String(d.get("motivation") ?? ""), consent: d.get("consent") === "on" ? true : false as never, website: String(d.get("website") ?? "") });
  };
  if (reference) return <SuccessPanel title={lang === "en" ? "Volunteer interest recorded" : "Intérêt de bénévolat enregistré"} body={lang === "en" ? `Reference ${reference}. This is not automatic membership or selection.` : `Référence ${reference}. Ceci ne constitue ni une adhésion ni une sélection automatique.`} />;
  return <form className="institutional-form" onSubmit={submit}><Honeypot /><div className="form-grid"><Field label={lang === "en" ? "Full name" : "Nom complet"}><input name="name" required autoComplete="name" /></Field><Field label={ui[lang].email}><input name="email" type="email" required autoComplete="email" /></Field></div><div className="form-grid"><Field label={lang === "en" ? "Country or general location" : "Pays ou localisation générale"}><input name="location" required maxLength={180} /></Field><Field label={lang === "en" ? "Preferred area" : "Domaine préféré"}><select name="preferredArea">{areas.map(([v, en, fr]) => <option key={v} value={v}>{lang === "en" ? en : fr}</option>)}</select></Field></div><Field label={lang === "en" ? "Professional skills" : "Compétences professionnelles"}><textarea name="skills" required minLength={3} maxLength={2000} rows={3} /></Field><Field label={lang === "en" ? "Short motivation" : "Brève motivation"}><textarea name="motivation" required minLength={20} maxLength={3000} rows={5} /></Field><label className="consent-row"><input name="consent" type="checkbox" required /><span>{lang === "en" ? "I consent to an authorised review of this application and understand that submission does not imply membership or selection." : "Je consens à la revue autorisée de cette candidature et comprends qu’elle n’implique ni adhésion ni sélection."}</span></label>{mutation.isError && <FormError message={ui[lang].formError} />}<Submit pending={mutation.isPending}>{lang === "en" ? "Submit volunteer interest" : "Envoyer ma proposition de bénévolat"}</Submit></form>;
}

export function PartnershipForm() {
  const { lang } = useLocale();
  const [reference, setReference] = useState("");
  const mutation = trpc.forms.partnership.useMutation({ onSuccess: (data) => setReference(data.reference) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const d = new FormData(event.currentTarget);
    mutation.mutate({ organisationName: String(d.get("organisation") ?? ""), contactName: String(d.get("name") ?? ""), email: String(d.get("email") ?? ""), interest: String(d.get("interest") ?? ""), proposal: String(d.get("proposal") ?? ""), consent: d.get("consent") === "on" ? true : false as never, website: String(d.get("website") ?? "") });
  };
  if (reference) return <SuccessPanel title={lang === "en" ? "Collaboration enquiry recorded" : "Demande de collaboration enregistrée"} body={`${lang === "en" ? "Reference" : "Référence"} ${reference}`} />;
  return <form className="institutional-form" onSubmit={submit}><Honeypot /><div className="form-grid"><Field label={lang === "en" ? "Organisation name" : "Nom de l’organisation"}><input name="organisation" required /></Field><Field label={lang === "en" ? "Representative name" : "Nom du représentant"}><input name="name" required /></Field></div><div className="form-grid"><Field label={lang === "en" ? "Professional email" : "Courriel professionnel"}><input name="email" type="email" required /></Field><Field label={lang === "en" ? "Collaboration interest" : "Intérêt de collaboration"}><input name="interest" required placeholder={lang === "en" ? "Research, training, funding…" : "Recherche, formation, financement…"} /></Field></div><Field label={lang === "en" ? "Brief non-sensitive proposal" : "Brève proposition non sensible"}><textarea name="proposal" required minLength={20} maxLength={4000} rows={6} /></Field><label className="consent-row"><input name="consent" type="checkbox" required /><span>{lang === "en" ? "I consent to institutional review of this proposal and understand that submission does not create a partnership." : "Je consens à la revue institutionnelle de cette proposition et comprends qu’elle ne crée pas de partenariat."}</span></label>{mutation.isError && <FormError message={ui[lang].formError} />}<Submit pending={mutation.isPending}>{lang === "en" ? "Submit for review" : "Soumettre pour revue"}</Submit></form>;
}

export function SupportLedger() {
  const { lang } = useLocale();
  const query = trpc.public.supportTotals.useQuery();
  if (!query.data) return null;
  const { confirmed, pledged, target, openPledges } = query.data;
  const percent = Math.min(100, target ? (confirmed / target) * 100 : 0);
  return <div className="support-ledger"><div className="ledger-heading"><span>{lang === "en" ? "Community contribution record" : "Registre des contributions communautaires"}</span><span>{percent.toFixed(1)}%</span></div><div className="ledger-track" role="progressbar" aria-label={lang === "en" ? "Confirmed contributions" : "Contributions confirmées"} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{ transform: `scaleX(${percent / 100})` }} /></div><div className="ledger-values"><div><strong>{formatFcfa(confirmed, lang)}</strong><span>{lang === "en" ? "Confirmed after reconciliation" : "Confirmé après rapprochement"}</span></div><div><strong>{formatFcfa(pledged, lang)}</strong><span>{lang === "en" ? `Pledged · ${openPledges} open` : `Promis · ${openPledges} en attente`}</span></div><div><strong>{formatFcfa(target, lang)}</strong><span>{lang === "en" ? "Community launch target" : "Objectif de lancement communautaire"}</span></div></div><p>{lang === "en" ? "The confirmed amount includes a labelled aggregate migrated from the previous public website. Underlying records require authorised source reconciliation." : "Le montant confirmé comprend un agrégat identifié, migré depuis l’ancien site public. Les pièces sources exigent un rapprochement autorisé."}</p></div>;
}

export function PledgeForm() {
  const { lang } = useLocale();
  const utils = trpc.useUtils();
  const [reference, setReference] = useState("");
  const mutation = trpc.forms.pledge.useMutation({ onSuccess: (data) => { setReference(data.reference); void utils.public.supportTotals.invalidate(); } });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const d = new FormData(event.currentTarget);
    mutation.mutate({ displayName: String(d.get("name") ?? ""), contact: String(d.get("contact") ?? ""), amountFcfa: Number(d.get("amount")), showFirstName: d.get("showName") === "on", consent: d.get("consent") === "on" ? true : false as never, website: String(d.get("website") ?? "") });
  };
  if (reference) return <SuccessPanel title={lang === "en" ? "Pledge recorded—not yet a donation" : "Promesse enregistrée — pas encore un don"} body={lang === "en" ? `Reference ${reference}. The Treasurer can provide official payment details. The amount remains pledged until authorised reconciliation.` : `Référence ${reference}. Le Trésorier peut communiquer les modalités officielles. Le montant reste promis jusqu’au rapprochement autorisé.`} />;
  return <form className="institutional-form" onSubmit={submit}><Honeypot /><div className="form-grid"><Field label={lang === "en" ? "Full name" : "Nom complet"}><input name="name" required /></Field><Field label={lang === "en" ? "WhatsApp number or email" : "Numéro WhatsApp ou courriel"}><input name="contact" required minLength={5} /></Field></div><Field label={lang === "en" ? "Pledge amount (FCFA)" : "Montant de la promesse (FCFA)"}><input name="amount" type="number" min={100} max={1000000000} required /></Field><label className="consent-row"><input name="showName" type="checkbox" /><span>{lang === "en" ? "My first name may appear on a future authorised supporters list." : "Mon prénom pourra apparaître sur une future liste autorisée des contributeurs."}</span></label><label className="consent-row"><input name="consent" type="checkbox" required /><span>{lang === "en" ? "I consent to being contacted about this pledge. I understand no payment is taken and no donation is confirmed yet." : "Je consens à être contacté au sujet de cette promesse. Je comprends qu’aucun paiement n’est prélevé et qu’aucun don n’est encore confirmé."}</span></label>{mutation.isError && <FormError message={ui[lang].formError} />}<Submit pending={mutation.isPending}>{lang === "en" ? "Record pledge" : "Enregistrer la promesse"}</Submit></form>;
}

function SuccessPanel({ title, body }: { title: string; body: string }) {
  return <div className="form-success" role="status"><Check aria-hidden="true" size={30} /><h3>{title}</h3><p>{body}</p></div>;
}
