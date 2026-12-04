import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { useLocale } from "@/hooks/useLocale";

type Answer = "yes" | "no" | "unsure";
type Question = { id: string; en: string; fr: string; helpEn: string; helpFr: string; weight: number };

export const warningQuestions: Question[] = [
  { id: "payment", en: "Are you being asked to pay before the employment terms are clear?", fr: "Vous demande-t-on de payer avant que les conditions d’emploi soient claires ?", helpEn: "Processing, medical, visa, travel or equipment fees all deserve a written explanation.", helpFr: "Les frais de dossier, médicaux, de visa, de voyage ou de matériel exigent une explication écrite.", weight: 2 },
  { id: "pressure", en: "Are you being pressured to pay, decide or travel immediately?", fr: "Vous presse-t-on de payer, décider ou partir immédiatement ?", helpEn: "A legitimate opportunity should allow time for independent checks.", helpFr: "Une offre légitime devrait laisser le temps d’effectuer des vérifications indépendantes.", weight: 2 },
  { id: "secrecy", en: "Are you being told to keep the offer or journey secret?", fr: "Vous demande-t-on de garder l’offre ou le voyage secrets ?", helpEn: "Isolation can prevent trusted people from noticing risks.", helpFr: "L’isolement peut empêcher vos proches de repérer les risques.", weight: 2 },
  { id: "passport", en: "Are you being asked to surrender your passport or original documents?", fr: "Vous demande-t-on de remettre votre passeport ou vos documents originaux ?", helpEn: "Loss of document control can increase dependency and risk.", helpFr: "Perdre le contrôle de ses documents peut accroître la dépendance et les risques.", weight: 2 },
  { id: "identity", en: "Can you confirm the employer through contact details you found independently?", fr: "Pouvez-vous confirmer l’employeur via des coordonnées trouvées indépendamment ?", helpEn: "A website, badge or document supplied by the recruiter is not independent confirmation.", helpFr: "Un site, un badge ou un document fourni par le recruteur n’est pas une confirmation indépendante.", weight: 2 },
  { id: "contract", en: "Do the advertisement, messages and written contract agree with each other?", fr: "L’annonce, les messages et le contrat écrit sont-ils cohérents entre eux ?", helpEn: "Check duties, salary, location, hours, deductions, travel and conditions for leaving.", helpFr: "Vérifiez les fonctions, le salaire, le lieu, les horaires, les retenues, le voyage et les conditions de départ.", weight: 1 },
  { id: "salary", en: "Does the promised salary or ease of recruitment seem unrealistic?", fr: "Le salaire promis ou la facilité du recrutement semble-t-il irréaliste ?", helpEn: "Exceptional promises can be used to stop people asking ordinary questions.", helpFr: "Des promesses exceptionnelles peuvent servir à décourager les questions ordinaires.", weight: 1 },
  { id: "codes", en: "Has anyone asked for a password, one-time code or identity-document upload?", fr: "Vous a-t-on demandé un mot de passe, un code à usage unique ou un document d’identité ?", helpEn: "Never share passwords or one-time codes. Do not upload identity documents here.", helpFr: "Ne partagez jamais vos mots de passe ou codes. Ne téléversez aucun document d’identité ici.", weight: 2 },
];

export function warningResult(answers: Record<string, Answer>) {
  let score = 0;
  for (const question of warningQuestions) {
    const answer = answers[question.id];
    if (question.id === "identity" || question.id === "contract") {
      if (answer === "no") score += question.weight;
      if (answer === "unsure") score += 1;
    } else {
      if (answer === "yes") score += question.weight;
      if (answer === "unsure") score += 1;
    }
  }
  return { score, answered: Object.keys(answers).length, level: score >= 6 ? "high" : score >= 2 ? "pause" : "low" };
}

export default function WarningGuide({ compact = false }: { compact?: boolean }) {
  const { lang } = useLocale();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [complete, setComplete] = useState(false);
  const question = warningQuestions[step];
  const result = useMemo(() => warningResult(answers), [answers]);
  const labels = lang === "en" ? { yes: "Yes", no: "No", unsure: "Not sure" } : { yes: "Oui", no: "Non", unsure: "Je ne sais pas" };

  const reset = () => { setAnswers({}); setStep(0); setComplete(false); };
  const next = () => {
    if (!answers[question.id]) return;
    if (step === warningQuestions.length - 1) setComplete(true);
    else setStep(step + 1);
  };

  if (complete) {
    return <section className="checker checker-result" aria-live="polite">
      <div className="checker-result-mark"><ShieldCheck aria-hidden="true" size={34} /></div>
      <p className="eyebrow">{lang === "en" ? "Educational result" : "Résultat éducatif"}</p>
      <h2>{result.level === "high" ? (lang === "en" ? "Pause. Do not pay or travel yet." : "Faites une pause. Ne payez pas et ne partez pas encore.") : result.level === "pause" ? (lang === "en" ? "Several points need independent checks." : "Plusieurs points exigent des vérifications indépendantes.") : (lang === "en" ? "Keep checking before you commit." : "Continuez à vérifier avant de vous engager.")}</h2>
      <p>{lang === "en" ? "This guide cannot determine whether an offer is fraudulent. It identifies general warning signs from your answers; it does not accuse any person or organisation." : "Ce guide ne peut pas déterminer si une offre est frauduleuse. Il repère des signaux généraux à partir de vos réponses et n’accuse aucune personne ni organisation."}</p>
      <div className="checker-result-actions">
        <ol>
          <li>{lang === "en" ? "Pause further payments and sensitive disclosures while you verify." : "Suspendez les paiements et communications sensibles pendant vos vérifications."}</li>
          <li>{lang === "en" ? "Contact the employer through independently sourced channels and keep records." : "Contactez l’employeur via des canaux trouvés indépendamment et conservez les preuves."}</li>
          <li>{lang === "en" ? "Seek qualified advice for legal, immigration or protection questions." : "Demandez un avis qualifié pour les questions juridiques, migratoires ou de protection."}</li>
        </ol>
        <div className="checker-result-links"><Link to={`/${lang}/${lang === "en" ? "contact" : "contact"}`}>{lang === "en" ? "Contact ASMI safely" : "Contacter ASMI en sécurité"}<ArrowRight size={17} /></Link><button type="button" onClick={reset}><RotateCcw size={16} />{lang === "en" ? "Start again" : "Recommencer"}</button></div>
      </div>
    </section>;
  }

  return <section className={`checker ${compact ? "checker-compact" : ""}`} aria-label={lang === "en" ? "Check before you pay guide" : "Guide Vérifiez avant de payer"}>
    <div className="checker-top"><span>{String(step + 1).padStart(2, "0")} / {String(warningQuestions.length).padStart(2, "0")}</span><span>{lang === "en" ? "No personal details required" : "Aucune donnée personnelle requise"}</span></div>
    <div className="checker-progress" aria-hidden="true"><span style={{ transform: `scaleX(${(step + 1) / warningQuestions.length})` }} /></div>
    <fieldset className="checker-question">
      <legend>{lang === "en" ? question.en : question.fr}</legend>
      <p>{lang === "en" ? question.helpEn : question.helpFr}</p>
      <div className="checker-options">
        {(["yes", "no", "unsure"] as Answer[]).map((answer) => <label key={answer} className={answers[question.id] === answer ? "selected" : ""}><input type="radio" name={question.id} value={answer} checked={answers[question.id] === answer} onChange={() => setAnswers({ ...answers, [question.id]: answer })} /><span>{labels[answer]}</span>{answers[question.id] === answer && <Check aria-hidden="true" size={17} />}</label>)}
      </div>
    </fieldset>
    <div className="checker-controls"><button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={17} />{lang === "en" ? "Back" : "Retour"}</button><button className="checker-next" type="button" disabled={!answers[question.id]} onClick={next}>{step === warningQuestions.length - 1 ? (lang === "en" ? "See guidance" : "Voir les conseils") : (lang === "en" ? "Next question" : "Question suivante")}<ArrowRight size={17} /></button></div>
    <p className="checker-disclaimer">{lang === "en" ? "General education only · no data is submitted · not an emergency or verification service" : "Information générale · aucune donnée transmise · pas un service d’urgence ou de vérification"}</p>
  </section>;
}
