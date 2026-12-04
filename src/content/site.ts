export type Lang = "en" | "fr";
export type Section = { heading: string; body: string; bullets?: string[] };
export type PageDefinition = {
  key: string; en: string; fr: string; title: string; intro: string;
  eyebrow: string; sections: Section[]; note?: string;
};

export const ui = {
  en: {
    home: "Home", about: "About us", work: "Our work", sentinel: "Data Sentinel", programmes: "Programmes",
    news: "News & events", resources: "Resources", involved: "Get involved", contact: "Contact",
    search: "Search", searchPlaceholder: "Search programmes, guides and news", menu: "Menu", close: "Close",
    explore: "Explore our work", check: "Check before you pay", support: "Support ASMI", readMore: "Read more",
    viewAll: "View all", backNews: "Back to news", backResources: "Back to resources", backProgrammes: "Back to programmes",
    loading: "Loading institutional content…", error: "Live content could not be loaded. Please try again.",
    empty: "No published content is currently available.", published: "Published", draft: "Draft",
    language: "Français", languageLabel: "Switch to French", skip: "Skip to content",
    notFound: "This page could not be found", notFoundBody: "The address may have changed. Use the search or return to the homepage.",
    emergency: "This website is not an emergency service. If anyone is in immediate danger, contact competent local emergency or protection services.",
    verified: "Declared Cameroonian nonprofit", headquarters: "Nkongsamba · Moungo · Cameroon",
    newsletter: "Occasional institutional updates", newsletterBody: "Consent-based email updates. No survivor stories or sensitive case information.",
    email: "Email address", subscribe: "Subscribe", consentNews: "I consent to receive institutional email updates and can unsubscribe at any time.",
    subscribed: "Subscription recorded. Keep your private unsubscribe link:", unsubscribe: "Unsubscribe",
    footerNote: "Independent, apolitical, non-union and non-denominational civil society association.",
    staff: "Staff access", privacy: "Privacy", terms: "Terms", accessibility: "Accessibility", cookies: "Cookies & choices",
    previous: "Previous", next: "Next", required: "Please complete the required fields and provide consent.",
    formError: "Your submission could not be recorded. Please try again or use the official email.",
  },
  fr: {
    home: "Accueil", about: "À propos", work: "Notre action", sentinel: "Data Sentinel", programmes: "Programmes",
    news: "Actualités et événements", resources: "Ressources", involved: "S’engager", contact: "Contact",
    search: "Rechercher", searchPlaceholder: "Rechercher programmes, guides et actualités", menu: "Menu", close: "Fermer",
    explore: "Découvrir notre action", check: "Vérifiez avant de payer", support: "Soutenir ASMI", readMore: "Lire la suite",
    viewAll: "Tout voir", backNews: "Retour aux actualités", backResources: "Retour aux ressources", backProgrammes: "Retour aux programmes",
    loading: "Chargement du contenu institutionnel…", error: "Le contenu en direct n’a pas pu être chargé. Réessayez.",
    empty: "Aucun contenu publié n’est disponible actuellement.", published: "Publié", draft: "Brouillon",
    language: "English", languageLabel: "Passer à l’anglais", skip: "Aller au contenu",
    notFound: "Cette page est introuvable", notFoundBody: "L’adresse a peut-être changé. Utilisez la recherche ou retournez à l’accueil.",
    emergency: "Ce site n’est pas un service d’urgence. Si une personne est en danger immédiat, contactez les services locaux compétents d’urgence ou de protection.",
    verified: "Association camerounaise déclarée à but non lucratif", headquarters: "Nkongsamba · Moungo · Cameroun",
    newsletter: "Informations institutionnelles occasionnelles", newsletterBody: "Courriels avec consentement. Aucun témoignage de survivant ni information sensible.",
    email: "Adresse électronique", subscribe: "S’abonner", consentNews: "Je consens à recevoir les informations institutionnelles et peux me désabonner à tout moment.",
    subscribed: "Abonnement enregistré. Conservez votre lien privé de désabonnement :", unsubscribe: "Se désabonner",
    footerNote: "Association de la société civile indépendante, apolitique, non syndicale et non confessionnelle.",
    staff: "Accès équipe", privacy: "Confidentialité", terms: "Conditions", accessibility: "Accessibilité", cookies: "Cookies et choix",
    previous: "Précédent", next: "Suivant", required: "Veuillez remplir les champs obligatoires et donner votre consentement.",
    formError: "Votre envoi n’a pas pu être enregistré. Réessayez ou utilisez l’adresse électronique officielle.",
  },
} as const;

export const pageDefinitions: PageDefinition[] = [
  {
    key: "about", en: "about", fr: "a-propos", eyebrow: "Independent Cameroonian civil society",
    title: "A small organisation with a clear public purpose.",
    intro: "ASMI-Cameroun is an emerging, legally declared nonprofit headquartered in Nkongsamba. We work to prevent migration-related exploitation, strengthen community risk awareness, connect survivors to reliable services and generate responsible evidence for action.",
    sections: [
      { heading: "Why ASMI exists", body: "Deceptive recruitment and unsafe migration promises can turn hope into debt, coercion or exploitation. Practical information is often fragmented, while people returning home may face stigma and uncertain support. ASMI exists to make prevention more usable and evidence more responsible." },
      { heading: "What makes our approach distinct", body: "We connect community education, survivor-informed practice and structured learning. Our developing Data Sentinel approach is designed to turn ethical signals into patterns that can guide prevention—without turning people into data points.", bullets: ["Start locally in Moungo Division.", "Expand in Littoral and nationally only as capacity develops.", "Cooperate across borders and with the diaspora where authorised and feasible.", "Protect dignity, consent and confidentiality before publication or storytelling."] },
      { heading: "Our scale, stated honestly", body: "ASMI is not a large international network, an emergency provider, a hospital, an immigration agency or a guaranteed source of financial assistance. We are building an accountable Cameroonian institution and publish programme status, limitations and evidence carefully." },
    ],
  },
  {
    key: "mission", en: "mission-vision", fr: "mission-vision", eyebrow: "Purpose and principles",
    title: "Human dignity before institutional ambition.",
    intro: "Our mission is to prevent migration-related exploitation, strengthen communities’ ability to recognise risks, connect survivors to reliable services and generate responsible evidence for action, while placing human dignity, informed consent and safety at the centre of every decision.",
    sections: [
      { heading: "Our vision", body: "A Cameroon where every person can make informed migration decisions, access safer pathways and seek help without fear, stigma or further harm." },
      { heading: "Values in practice", body: "Values matter only when they shape a decision, a referral or a publication.", bullets: ["Human dignity and survivor-centred practice.", "Informed consent, confidentiality and do no harm.", "Integrity, accountability and institutional independence.", "Evidence-based decisions and responsible innovation.", "Data protection, inclusion and non-discrimination.", "Transparency about resources, relationships and results."] },
      { heading: "Sustainable Development Goals", body: "ASMI’s mission is thematically relevant to SDG 8, SDG 10, SDG 16 and SDG 17. This describes alignment only; it is not United Nations accreditation, endorsement or partnership." },
    ],
  },
  {
    key: "leadership", en: "leadership", fr: "direction", eyebrow: "Statutory and operational roles",
    title: "Clear authority. Distinct responsibilities.",
    intro: "The statutory Executive Bureau recorded in ASMI’s declaration is presented separately from operational appointments. This distinction protects institutional continuity and prevents an operational title from silently replacing the legal governance record.",
    sections: [
      { heading: "Statutory mandate", body: "The Executive Bureau has a renewable three-year mandate under the Statutes. Changes to statutory membership must follow the competent governance process." },
      { heading: "Operational team", body: "Operational functions include programme management; monitoring, evaluation and data analytics; digital communication; community mobilisation; administration; data protection and safeguarding. Profiles are published only after authorisation. Private addresses, identity details, personal telephone numbers and unrelated personal information are not published." },
    ],
  },
  {
    key: "governance", en: "governance", fr: "gouvernance", eyebrow: "Accountability by design",
    title: "Who decides, who checks, and where the record lives.",
    intro: "ASMI’s governance framework separates legal authority, daily implementation, financial authorisation and publication control. Growth should strengthen—not dilute—accountability.",
    sections: [
      { heading: "Governing bodies", body: "The General Assembly is the supreme governing body. The Executive Bureau is the statutory management body. Operational teams implement approved responsibilities within that authority.", bullets: ["Documented decisions and minutes.", "Member accountability and conflict-of-interest controls.", "Safeguarding and responsible data management.", "Public release only for authorised document versions."] },
      { heading: "Financial authorisation", body: "The Statutes require joint financial authorisation involving the President and Treasurer, with the Secretary General acting as alternate co-signatory under prescribed conditions. Online pledges remain separate from confirmed receipts until authorised reconciliation." },
      { heading: "Safeguarding and data protection", body: "The Safeguarding and Data Protection Policy ASMI-SDP-001 v1.0 was approved by the Executive Bureau on 3 October 2026. Restricted safeguarding records, internal minutes, member identity cards and finance registers are not exposed through the public website." },
    ],
  },
  {
    key: "legal", en: "legal", fr: "informations-juridiques", eyebrow: "Institutional verification",
    title: "A declared association—not a government body.",
    intro: "African Safe Migration Initiative – Cameroun is an independent Cameroonian nonprofit civil society association. Declaration under Cameroonian law does not mean government ownership, accreditation or endorsement.",
    sections: [
      { heading: "Governing framework", body: "Cameroon Law No. 90/053 of 19 December 1990 relating to freedom of association, and applicable amendments. Specialist legal requirements are marked for legal review where appropriate rather than presented as certified compliance." },
      { heading: "Due diligence", body: "Donors, institutions and technology providers can confirm the association’s legal identity and request appropriate documents through the official contact channel. Release remains subject to confidentiality, data protection and document-control requirements." },
    ],
  },
  {
    key: "work", en: "work", fr: "notre-travail", eyebrow: "Three connected pillars",
    title: "Prevent early. Protect with dignity. Advocate with evidence.",
    intro: "ASMI’s three strategic pillars reinforce each other: responsible prevention generates learning, survivor-centred practice informs better questions, and credible evidence supports practical institutional engagement.",
    sections: [
      { heading: "1 · Data-driven prevention", body: "Community risk awareness, employment-offer verification education, scam warning signs, digital safety, ethical surveys, migration-risk monitoring and aggregated analysis." },
      { heading: "2 · Survivor-centred protection and reintegration", body: "Non-judgmental listening, voluntary guidance, safe referral, peer-support opportunities and reintegration coordination where qualified services and resources exist." },
      { heading: "3 · Evidence-based advocacy", body: "Research briefs, policy recommendations, public education and engagement with public authorities, civil society, international organisations and diplomatic missions—without implying unconfirmed partnerships." },
    ],
  },
  {
    key: "prevention", en: "work/prevention", fr: "notre-travail/prevention", eyebrow: "Pillar one",
    title: "Better questions can interrupt a harmful decision.",
    intro: "Prevention focuses on human trafficking, unsafe migration, fraudulent recruitment, fake overseas employment and cyber-enabled exploitation. It combines accessible education with responsible monitoring and analysis.",
    sections: [
      { heading: "Community-facing prevention", body: "Practical warning-sign checklists, international employment-offer education, safe migration planning and digital safety campaigns help people pause before paying, travelling or sharing documents." },
      { heading: "Developing data capacity", body: "ASMI uses or develops capacities around KoboToolbox, Excel, Power BI, data analytics and structured monitoring. Functioning tools are distinguished from systems under development. No public dataset is presented as validated before review.", bullets: ["Ethical community surveys.", "Scam typology research and pattern identification.", "Aggregated risk monitoring and early-warning communication.", "Data-informed public education and outreach evaluation."] },
    ],
  },
  {
    key: "protection", en: "work/protection", fr: "notre-travail/protection", eyebrow: "Pillar two",
    title: "Support begins with choice, not a story.",
    intro: "Survivor-centred protection means non-judgmental listening, confidentiality, informed consent and voluntary guidance. A person never has to provide a public testimony to deserve support or referral.",
    sections: [
      { heading: "What responsible orientation can include", body: "Initial guidance, peer-support opportunities, safe referral to qualified providers, legal and psychosocial orientation, reintegration planning and livelihood referral where feasible and resourced." },
      { heading: "What ASMI does not promise", body: "ASMI is not a hospital, emergency-response service or immigration agency. We do not promise cash, repatriation, jobs, visas, accommodation, treatment or livelihood grants without confirmed resources and authority." },
      { heading: "Protection from re-exploitation", body: "Programme design should be survivor-informed and should minimise pressure, stigma, identifying disclosure and repeated retelling. Qualified providers remain responsible for services within their mandate." },
    ],
  },
  {
    key: "advocacy", en: "work/advocacy", fr: "notre-travail/plaidoyer", eyebrow: "Pillar three",
    title: "Evidence should lead to a practical next step.",
    intro: "ASMI seeks to translate responsible field evidence into practical recommendations, public learning and institutional dialogue. Advocacy does not require exaggerating organisational scale or relationships.",
    sections: [
      { heading: "From field learning to dialogue", body: "Potential outputs include research briefs, policy recommendations, community evidence summaries, safer recruitment proposals and survivor-protection recommendations. Every publication requires an authorised review." },
      { heading: "Relationship accuracy", body: "Contact, meeting attendance, a conference invitation or exploratory discussion is not a formal partnership. We distinguish contact, exploratory dialogue, letters of intent, informal collaboration, formal agreements, funded partnerships and implementing partnerships." },
    ],
  },
  {
    key: "awareness", en: "work/safe-migration", fr: "notre-travail/migration-sure", eyebrow: "Practical public education",
    title: "Before you pay. Before you travel. Before you share.",
    intro: "Safe migration awareness is not about telling people whether to move. It is about informed decisions, independent checks, document control and access to reliable help.",
    sections: [
      { heading: "A simple verification sequence", body: "Confirm the employer independently; understand every payment; read the contract; verify travel arrangements; keep your passport under your control; tell a trusted person your plan; and preserve messages and receipts." },
      { heading: "Limits of online guidance", body: "ASMI provides prevention information and orientation—not guaranteed recruitment verification, legal representation, immigration approval or emergency response. A warning-sign guide cannot conclusively determine fraud." },
    ],
  },
  {
    key: "sentinel", en: "data-sentinel", fr: "data-sentinel", eyebrow: "Responsible digital intelligence",
    title: "Listen carefully. Publish cautiously. Act responsibly.",
    intro: "Data Sentinel is ASMI’s developing framework for connecting community signals, ethical research and prevention decisions. It is not a public case-management system and never displays identifiable survivor records.",
    sections: [
      { heading: "Listen → Verify → Protect → Analyse → Act & learn", body: "Listen to voluntary signals; verify source, consent and quality; protect identities and restrict access; analyse only appropriate aggregates; act through education, referral or advocacy and evaluate the result." },
      { heading: "What the public can expect", body: "Approved research, source-labelled aggregate data, scam education and clear methodology. If no validated dataset is available, the public dashboard says so rather than filling the space with synthetic numbers." },
      { heading: "Publication controls", body: "The data model supports future reviewed CSV or API imports. A Data Reviewer and authorised Publisher control release. Exact protected locations, personal contacts, identifiable case details and unsafe small-cell statistics are excluded." },
    ],
  },
  {
    key: "research", en: "research", fr: "recherche", eyebrow: "Research library",
    title: "Sources, methods and limitations belong together.",
    intro: "This repository is reserved for approved reports, briefs and analyses. Every item should identify its source, geography, timeframe, methodology and limitations. Empty is more credible than invented.",
    sections: [{ heading: "Editorial standard", body: "Research outputs enter a draft, internal review, approval and publication workflow. Exploratory observations are not presented as representative findings, and no synthetic sample is labelled as ASMI evidence." }],
  },
  {
    key: "dashboard", en: "dashboard", fr: "tableau-de-bord", eyebrow: "Public evidence",
    title: "Only reviewed, aggregated data appears here.",
    intro: "The dashboard can display scam categories, reporting trends, awareness indicators, safe geographic summaries and public survey results after authorised review. It currently reflects only published database records.",
    sections: [{ heading: "Privacy by aggregation", body: "Charts must not reveal identities, personal contacts, exact protected locations or small-cell details that could enable re-identification. Source and methodology accompany every published dataset." }],
  },
  {
    key: "scams", en: "scam-typologies", fr: "typologies-arnaques", eyebrow: "Educational library",
    title: "Recognise a pattern without making an accusation.",
    intro: "Scam typologies explain recurring methods in general terms. They are not allegations against named people or companies and cannot replace an official investigation or employment verification.",
    sections: [
      { heading: "Fake international jobs", body: "Unrealistic salary, vague duties, unverifiable employer identity and pressure to pay quickly can appear together. Pause and check through independent channels." },
      { heading: "Advance-payment scams", body: "A recruiter may introduce sequential fees for processing, medical checks, visas, travel or equipment. Understand the legal and contractual basis of each payment and never assume a receipt proves legitimacy." },
      { heading: "Cyber-recruitment fraud", body: "Impersonated organisations, lookalike websites, informal messaging accounts and requests for one-time codes or identity documents can expose people to financial and identity harm." },
      { heading: "Deceptive travel arrangements", body: "Pressure to keep travel secret, surrender a passport, accept unclear transit or depart immediately can increase dependency and risk. Seek independent advice before acting." },
    ],
  },
  {
    key: "ethics", en: "data-ethics", fr: "ethique-donnees", eyebrow: "Methodology and safeguarding",
    title: "Collect less. Protect more. Explain the limits.",
    intro: "Ethical evidence begins before a survey opens. Purpose, consent, minimisation, quality, retention, anonymisation and publication risk all require review.",
    sections: [
      { heading: "Survey controls", body: "Only approved KoboToolbox links or integrations should be enabled. Public forms must not request survivor testimonies, passport scans, medical history, immigration records or exact safe-house locations. No approved external survey is currently embedded in this platform." },
      { heading: "Quality and anonymity", body: "Review completeness, sampling, consent and interpretation. Remove direct identifiers, assess indirect identification risks and aggregate geography to a safe level. Small or sensitive cells should be suppressed or combined." },
      { heading: "Publication review", body: "Data Reviewers assess the dataset, methodology and public visualisation before an authorised release. Corrections, archiving and audit records remain part of the data lifecycle." },
    ],
  },
  {
    key: "programmes", en: "programmes", fr: "programmes", eyebrow: "Programme portfolio",
    title: "Every programme has an honest status.",
    intro: "Concepts, proposals, pilots and active work are clearly distinguished. Targets are not results; proposed geographies are not established operational networks.",
    sections: [],
  },
  {
    key: "status", en: "programme-status", fr: "statut-impact", eyebrow: "Accountability for results",
    title: "Objectives, targets and verified results are different things.",
    intro: "Programme pages separate the problem, intended activities, implementation status, public indicators and verified results. Where no verified result exists, none is displayed.",
    sections: [
      { heading: "Status categories", body: "Concept · Under Development · Proposed / Seeking Funding · Approved Pilot · Active · Completed · Suspended · Archived." },
      { heading: "Impact discipline", body: "People reached does not automatically equal trafficking prevented. Responsible reporting considers changes in knowledge, access to help, safety, quality and unintended effects, with sources and timeframes." },
    ],
  },
  {
    key: "news", en: "news", fr: "actualites", eyebrow: "Editorial record",
    title: "What ASMI has done—and what is still proposed.",
    intro: "Factual updates on governance, programmes, institutional learning and approved activities. Conference attendance is not presented as partnership, funding or endorsement.",
    sections: [],
  },
  {
    key: "events", en: "events", fr: "evenements", eyebrow: "Events archive",
    title: "Participation with context.",
    intro: "Events are marked upcoming, completed, postponed or cancelled using verified information. An invitation or attendance record does not imply an institutional relationship.",
    sections: [],
  },
  {
    key: "gallery", en: "gallery", fr: "galerie", eyebrow: "Approved public photography",
    title: "Institutional moments, not staged impact.",
    intro: "This gallery preserves photography already published on ASMI’s official website. It contains no identifiable survivor imagery and no generated photographs presented as real ASMI activities.",
    sections: [],
  },
  {
    key: "updates", en: "institutional-updates", fr: "mises-a-jour", eyebrow: "Organisational development",
    title: "A traceable institutional timeline.",
    intro: "Key legal and governance milestones are presented as institutional development, not inflated programme impact.",
    sections: [
      { heading: "9 May 2026 · Constitutive General Assembly", body: "The certified Statutes record adoption by the Constitutive General Assembly in Nkongsamba." },
      { heading: "10 September 2026 · Association declaration", body: "Declaration receipt N° 051/RDA/C16/SASC.- issued by the Prefect of Moungo Division." },
      { heading: "20 September 2026 · General Assembly", body: "Members reviewed responsibilities, participation, learning and initial outreach preparation." },
      { heading: "3 October 2026 · Safeguarding and data protection", body: "Executive Bureau approval of ASMI-SDP-001 v1.0 and operational designation of the Data Protection Officer." },
      { heading: "21–27 November 2026 · Institutional learning", body: "Representation at the Africa CDC Youth Pre-Conference and CPHIA 2026 in Addis Ababa, without implying partnership or endorsement." },
    ],
  },
  {
    key: "resources", en: "resources", fr: "ressources", eyebrow: "Resource centre",
    title: "Practical help for a safer decision.",
    intro: "Search bilingual guides on international job offers, recruitment payments, digital safety, migration planning, document control and responsible survivor support.",
    sections: [],
  },
  {
    key: "fakeJobs", en: "resources/fake-job-offers", fr: "ressources/fausses-offres-emploi", eyebrow: "Warning-sign guide",
    title: "A real opportunity should survive careful questions.",
    intro: "No single sign proves fraud. Several warning signs mean pause, avoid further payments or sensitive disclosure, and seek reliable independent advice.",
    sections: [
      { heading: "High-pressure signals", body: "Advance payment, immediate departure, secrecy, passport surrender, inconsistent contracts and unrealistic salaries deserve particular attention.", bullets: ["Confirm employer identity using independently sourced contact details.", "Do not rely only on a recruiter’s documents or messaging account.", "Keep records of advertisements, messages, contracts and payments.", "Ask a qualified or competent service when legal or immigration questions arise."] },
    ],
  },
  {
    key: "digital", en: "resources/digital-safety", fr: "ressources/securite-numerique", eyebrow: "Cyber-employment safety",
    title: "An official-looking profile is not independent proof.",
    intro: "Protect accounts and identity information while checking an online opportunity. ASMI never needs your one-time code, password or identity-document upload through an ordinary public form.",
    sections: [
      { heading: "Account hygiene", body: "Use unique passwords, enable multi-factor authentication, check website addresses and avoid sharing one-time codes. Be cautious when a recruiter refuses any channel that can be independently verified." },
      { heading: "Document caution", body: "Ask why a document is needed, who will store it and how it will be protected. Avoid sending identity documents to unverified accounts. Do not submit them through this website." },
    ],
  },
  {
    key: "publications", en: "publications", fr: "publications", eyebrow: "Controlled public documents",
    title: "Original documents, current versions.",
    intro: "Authorised public versions of ASMI’s statutes, declaration receipt and safeguarding policy are preserved here. Internal minutes, identity documents, finance registers and restricted safeguarding records are not public downloads.",
    sections: [],
  },
  {
    key: "faq", en: "faq", fr: "faq", eyebrow: "Practical answers",
    title: "What ASMI can—and cannot—do.",
    intro: "Clear boundaries help people make safer decisions and prevent ordinary website enquiries from becoming unprotected case-management channels.",
    sections: [],
  },
  {
    key: "volunteer", en: "volunteer", fr: "benevolat", eyebrow: "Volunteer interest",
    title: "Offer useful skills within clear boundaries.",
    intro: "Community awareness, data and research, programme support, communications, legal and policy research, administration and other skills may be relevant. Submitting an interest form does not imply automatic membership, selection or access to sensitive information.",
    sections: [{ heading: "Review and safeguarding", body: "Applications enter a restricted administrative review. Roles involving sensitive communities or information require appropriate authorisation, confidentiality and safeguarding controls." }],
  },
  {
    key: "collaborate", en: "collaborate", fr: "collaborer", eyebrow: "Start a conversation",
    title: "Bring a capability, not just a logo.",
    intro: "ASMI welcomes non-sensitive proposals for technical collaboration, research, community awareness, training, equipment, responsible referrals and programme funding.",
    sections: [{ heading: "What happens next", body: "Your enquiry is recorded for authorised institutional review. Contact or a meeting does not automatically create a partnership, and no organisation’s logo is displayed without formal status and usage permission." }],
  },
  {
    key: "partnerships", en: "partnerships", fr: "partenariats", eyebrow: "Institutional collaboration",
    title: "A precise relationship is a credible relationship.",
    intro: "ASMI is developing capacities in community prevention, responsible data, survivor-centred orientation and institutional learning. Collaboration should match actual scale, governance and safeguarding commitments.",
    sections: [
      { heading: "Collaboration opportunities", body: "Technical and research collaboration; community-awareness support; programme funding; training and equipment; responsible referral pathways; and capacity building." },
      { heading: "Relationship stages", body: "Organisation contacted · Exploratory discussion · Letter of intent · Informal collaboration · Formal memorandum of understanding · Confirmed funded partnership · Implementing partnership." },
      { heading: "Current public position", body: "Exploratory engagement with EOS Collective and a letter of intent relating to Survivors’ Network are not presented as funded or implementing partnerships. IOM, Africa CDC, the African Union and other institutions are not listed as formal ASMI partners without evidence." },
    ],
  },
  {
    key: "support", en: "support", fr: "soutenir", eyebrow: "Responsible support",
    title: "Support prevention without creating false promises.",
    intro: "Community contributions support the proposed launch of Safe Choices, Safe Return in Littoral, starting in Moungo. A pledge is not a completed contribution. No card or mobile-money payment is collected here.",
    sections: [{ heading: "How the ledger works", body: "New pledges appear as awaiting payment. Only an authorised Finance Reviewer can mark a contribution confirmed after reconciliation. The migrated opening aggregate is labelled for source-record review before production migration." }],
  },
  {
    key: "contact", en: "contact", fr: "contact", eyebrow: "Institutional contact",
    title: "Reach the right function safely.",
    intro: "Use the general enquiry form for non-sensitive institutional matters. Do not submit survivor testimonies, passport scans, medical or immigration records, exact protected locations or other sensitive case details.",
    sections: [{ heading: "Protection guidance", body: "A separate minimal-contact pathway is available for protection-related orientation. It collects no case narrative. This website is not an emergency service and does not guarantee an immediate response." }],
  },
  {
    key: "verification", en: "verification", fr: "verification", eyebrow: "Due diligence",
    title: "Verify ASMI through official channels.",
    intro: "Legitimate donors, institutions and technology providers may confirm the association’s legal identity and request appropriate due-diligence documents through contact@asmi-cameroun.org.",
    sections: [
      { heading: "What can be confirmed", body: "Registered name, declaration reference and date, tax identification, registered headquarters, official domain and institutional email channels." },
      { heading: "Controlled document release", body: "Public versions are available in the document library. Additional legal, governance or fiscal documents are reviewed for confidentiality, data protection and document control before release." },
    ],
  },
  {
    key: "privacy", en: "privacy", fr: "confidentialite", eyebrow: "Privacy notice · editorial legal review required",
    title: "Collect only what the interaction needs.",
    intro: "This notice describes the website’s implemented data practices. Cameroon-applicable legal wording and retention periods require specialist validation before production publication.",
    sections: [
      { heading: "Information submitted", body: "Contact, volunteer, partnership, newsletter and pledge forms collect the fields shown and consent timestamps. Public forms do not request survivor case files or identity documents. Administrative authentication is managed through the configured OAuth provider." },
      { heading: "Purpose and access", body: "Information is used to review and respond to the relevant request, manage subscriptions or reconcile pledges. Access is restricted by role and actions are auditable. Notification delivery is optional and configured through a server-side webhook." },
      { heading: "Retention and your choices", body: "Production retention and deletion schedules require institutional and legal approval. Newsletter users can unsubscribe through their private link. Privacy requests may be sent to salif@asmi-cameroun.org. Do not email sensitive case records." },
    ],
  },
  {
    key: "safeguarding", en: "safeguarding", fr: "protection-donnees", eyebrow: "ASMI-SDP-001 v1.0",
    title: "Survivor safety takes priority over publicity.",
    intro: "The Executive Bureau approved ASMI’s Safeguarding and Data Protection Policy on 3 October 2026. The public website is deliberately not designed as a survivor case-management database.",
    sections: [
      { heading: "Communication principles", body: "Trauma-informed, non-stigmatising communication; informed and specific consent; no pressure to provide testimony; no identifiable survivor imagery; and careful assessment of indirect identification." },
      { heading: "Raise a concern", body: "Contact the Data Protection Officer at salif@asmi-cameroun.org or the official institutional email. Avoid including sensitive case details in an initial website enquiry. Immediate danger should be directed to competent local emergency or protection services." },
    ],
  },
  {
    key: "terms", en: "terms", fr: "conditions", eyebrow: "Website use · legal review required",
    title: "Public information with clear limits.",
    intro: "ASMI provides prevention information and orientation, not guaranteed recruitment verification, legal representation, immigration approval, emergency response or financial assistance.",
    sections: [
      { heading: "Educational tools", body: "The warning-sign guide offers general educational feedback, not a conclusive fraud determination or an accusation against any person or company. External service decisions remain with the user and qualified providers." },
      { heading: "Content and documents", body: "Programme targets and proposals are not delivered results. Relationship descriptions are limited to their verified stage. Downloaded policy copies may become uncontrolled when a newer approved version is published." },
    ],
  },
  {
    key: "cookies", en: "cookies", fr: "cookies", eyebrow: "Privacy choices",
    title: "Essential preferences, no advertising trackers.",
    intro: "The site uses an essential language-preference cookie and secure authentication cookies for staff. No advertising or cross-site tracking cookies are enabled by this implementation.",
    sections: [
      { heading: "Your choice", body: "You can clear the language preference below. Secure staff session cookies cannot be managed from this public control. Privacy-conscious analytics are not enabled unless separately configured and disclosed." },
    ],
  },
  {
    key: "accessibility", en: "accessibility", fr: "accessibilite", eyebrow: "WCAG 2.2 AA target",
    title: "Designed for keyboards, small screens and lower bandwidth.",
    intro: "The platform uses semantic structure, keyboard-operable navigation, visible focus, readable contrast, reduced-motion support, responsive images and text alternatives for institutional photography.",
    sections: [{ heading: "Report a barrier", body: "If any content or interaction is difficult to use, contact contact@asmi-cameroun.org with the page address and a short description of the barrier. Avoid including personal or sensitive information." }],
  },
];

export const pageByKey = Object.fromEntries(pageDefinitions.map((page) => [page.key, page])) as Record<string, PageDefinition>;
export const pageByPath = (lang: Lang, path: string) => pageDefinitions.find((page) => page[lang] === path);

export function translatedPath(target: Lang, currentPath: string) {
  const current: Lang = currentPath.startsWith("/fr") ? "fr" : "en";
  const clean = currentPath.replace(/^\/(en|fr)/, "").replace(/^\//, "");
  const page = pageByPath(current, clean);
  if (page) return `/${target}/${page[target]}`;
  if (clean === "search" || clean === "check") return `/${target}/${clean}`;
  const parts = clean.split("/");
  const dynamicMaps: Record<string, string> = { news: "actualites", actualites: "news", resources: "ressources", ressources: "resources" };
  if (parts.length === 2 && dynamicMaps[parts[0]]) return `/${target}/${dynamicMaps[parts[0]]}`;
  return `/${target}`;
}

export const navigation = (lang: Lang) => {
  const p = (key: string) => `/${lang}/${pageByKey[key][lang]}`;
  return [
    { label: ui[lang].about, items: [
      [ui[lang].about, p("about")], [lang === "en" ? "Mission, vision & values" : "Mission, vision et valeurs", p("mission")],
      [lang === "en" ? "Our leadership" : "Notre direction", p("leadership")], [lang === "en" ? "Governance & accountability" : "Gouvernance et redevabilité", p("governance")],
      [lang === "en" ? "Legal & institutional information" : "Informations juridiques et institutionnelles", p("legal")],
    ] },
    { label: ui[lang].work, items: [
      [lang === "en" ? "Our strategic approach" : "Notre approche stratégique", p("work")], [lang === "en" ? "Data-driven prevention" : "Prévention fondée sur les données", p("prevention")],
      [lang === "en" ? "Survivor protection & reintegration" : "Protection et réinsertion", p("protection")], [lang === "en" ? "Evidence-based advocacy" : "Plaidoyer fondé sur les données", p("advocacy")],
      [lang === "en" ? "Safe migration & recruitment awareness" : "Migration sûre et recrutement responsable", p("awareness")],
    ] },
    { label: ui[lang].sentinel, items: [
      [lang === "en" ? "Data Sentinel overview" : "Présentation de Data Sentinel", p("sentinel")], [lang === "en" ? "Research & insights" : "Recherche et analyses", p("research")],
      [lang === "en" ? "Public data dashboard" : "Tableau de bord public", p("dashboard")], [lang === "en" ? "Scam typologies" : "Typologies d’arnaques", p("scams")],
      [lang === "en" ? "Surveys & data ethics" : "Enquêtes et éthique des données", p("ethics")],
    ] },
    { label: ui[lang].programmes, items: [
      [lang === "en" ? "All programmes" : "Tous les programmes", p("programmes")], [lang === "en" ? "Safe Choices, Safe Return" : "Choix sûrs, retour sûr", `/${lang}/programmes/${lang === "en" ? "safe-choices-safe-return" : "choix-surs-retour-sur"}`],
      [lang === "en" ? "Community prevention initiatives" : "Initiatives de prévention communautaire", `/${lang}/programmes#community`], [lang === "en" ? "Programme status & impact" : "Statut et impact", p("status")],
    ] },
    { label: ui[lang].news, items: [
      [lang === "en" ? "Latest news" : "Dernières actualités", p("news")], [lang === "en" ? "Events & conferences" : "Événements et conférences", p("events")],
      [lang === "en" ? "Photo gallery" : "Galerie photo", p("gallery")], [lang === "en" ? "Institutional updates" : "Mises à jour institutionnelles", p("updates")],
    ] },
    { label: ui[lang].resources, items: [
      [lang === "en" ? "Safe migration guides" : "Guides de migration sûre", p("resources")], [lang === "en" ? "Fake job offer warning signs" : "Signaux des fausses offres", p("fakeJobs")],
      [lang === "en" ? "Digital safety" : "Sécurité numérique", p("digital")], [lang === "en" ? "Publications & downloads" : "Publications et téléchargements", p("publications")],
      [lang === "en" ? "Frequently asked questions" : "Questions fréquentes", p("faq")],
    ] },
    { label: ui[lang].involved, items: [
      [lang === "en" ? "Volunteer" : "Bénévolat", p("volunteer")], [lang === "en" ? "Collaborate with us" : "Collaborer avec nous", p("collaborate")],
      [lang === "en" ? "Institutional partnerships" : "Partenariats institutionnels", p("partnerships")], [lang === "en" ? "Support our work" : "Soutenir notre action", p("support")],
    ] },
  ];
};
