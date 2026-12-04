import { sql } from "drizzle-orm";
import { getDb } from "../api/queries/connection";
import {
  collaborationRecords,
  donationPledges,
  events,
  newsArticles,
  pageBlocks,
  pages,
  programmes,
  publicPolicies,
  redirects,
  resources,
  siteSettings,
  teamProfiles,
} from "./schema";

const published = "published" as const;
const pageRows = [
  ["home", "accueil", "Safer decisions. Stronger protection. Evidence with dignity.", "Des décisions plus sûres. Une protection renforcée. Des données avec dignité.", "Independent Cameroonian prevention, survivor-centred protection and evidence-based advocacy.", "Prévention camerounaise indépendante, protection centrée sur les survivants et plaidoyer fondé sur les données."],
  ["about", "a-propos", "Who we are", "Qui sommes-nous", "An independent Cameroonian nonprofit working from Nkongsamba for safer migration.", "Une association camerounaise indépendante basée à Nkongsamba pour une migration plus sûre."],
  ["mission-vision", "mission-vision", "Mission, vision & values", "Mission, vision et valeurs", "Human dignity, informed consent and responsible evidence guide every decision.", "La dignité humaine, le consentement éclairé et des données responsables guident chaque décision."],
  ["leadership", "direction", "Leadership & operational team", "Direction et équipe opérationnelle", "Statutory governance and operational responsibilities are presented separately.", "La gouvernance statutaire et les responsabilités opérationnelles sont présentées séparément."],
  ["governance", "gouvernance", "Governance & accountability", "Gouvernance et redevabilité", "Clear authority, joint financial controls, documented decisions and safeguarding.", "Des responsabilités claires, un double contrôle financier, des décisions documentées et la protection."],
  ["legal", "informations-juridiques", "Legal & institutional information", "Informations juridiques et institutionnelles", "Verify ASMI-Cameroun’s declared legal identity and official contact channels.", "Vérifiez l’identité juridique déclarée et les contacts officiels d’ASMI-Cameroun."],
  ["work", "notre-travail", "Our strategic approach", "Notre approche stratégique", "Three connected pillars: prevention, survivor-centred protection and evidence-based advocacy.", "Trois piliers liés : prévention, protection centrée sur les survivants et plaidoyer fondé sur les données."],
  ["work/prevention", "notre-travail/prevention", "Data-driven prevention", "Prévention fondée sur les données", "Recognise deceptive recruitment, digital scams and unsafe migration risks earlier.", "Repérer plus tôt le recrutement trompeur, les arnaques numériques et les risques migratoires."],
  ["work/protection", "notre-travail/protection", "Survivor protection & reintegration", "Protection et réinsertion des survivants", "Confidential listening, voluntary guidance and safe referral without unconfirmed promises.", "Écoute confidentielle, orientation volontaire et référencement sûr, sans promesses non confirmées."],
  ["work/advocacy", "notre-travail/plaidoyer", "Evidence-based advocacy", "Plaidoyer fondé sur les données", "Turn responsible field evidence into practical recommendations and institutional dialogue.", "Transformer des données de terrain responsables en recommandations pratiques et en dialogue institutionnel."],
  ["work/safe-migration", "notre-travail/migration-sure", "Safe migration & recruitment awareness", "Migration sûre et sensibilisation au recrutement", "Practical questions to ask before paying, travelling or sharing identity documents.", "Des questions pratiques avant de payer, de voyager ou de partager des documents d’identité."],
  ["data-sentinel", "data-sentinel", "Data Sentinel", "Data Sentinel", "A responsible workflow for turning community signals into prevention action.", "Un processus responsable pour transformer les signaux communautaires en actions de prévention."],
  ["research", "recherche", "Research & insights", "Recherche et analyses", "Approved reports and briefs with clear sources, methods and limitations.", "Des rapports et notes approuvés, avec sources, méthodes et limites clairement indiqués."],
  ["dashboard", "tableau-de-bord", "Public data dashboard", "Tableau de bord public", "Only reviewed, aggregated and source-labelled public data is displayed here.", "Seules des données publiques agrégées, vérifiées et accompagnées de leurs sources sont affichées ici."],
  ["scam-typologies", "typologies-arnaques", "Scam typology library", "Bibliothèque des types d’arnaque", "Understand common recruitment and migration scam patterns without accusing individuals.", "Comprendre les schémas d’arnaque au recrutement et à la migration sans accuser de personnes."],
  ["data-ethics", "ethique-donnees", "Surveys, methodology & data ethics", "Enquêtes, méthodologie et éthique des données", "Consent, minimisation, anonymisation and publication review come before analysis.", "Consentement, minimisation, anonymisation et revue de publication précèdent l’analyse."],
  ["programmes", "programmes", "Programmes", "Programmes", "Current concepts, proposals and approved work, each with an explicit implementation status.", "Concepts, propositions et activités approuvées, chacun avec un statut de mise en œuvre explicite."],
  ["programme-status", "statut-impact", "Programme status & impact", "Statut et impact des programmes", "Targets and verified results are never presented as the same thing.", "Les objectifs et les résultats vérifiés ne sont jamais présentés comme une même chose."],
  ["news", "actualites", "News & activities", "Actualités et activités", "Factual institutional updates, governance decisions and approved activity reports.", "Informations institutionnelles factuelles, décisions de gouvernance et comptes rendus approuvés."],
  ["events", "evenements", "Events & conferences", "Événements et conférences", "Verified upcoming and completed events, without implying institutional endorsement.", "Événements à venir et passés vérifiés, sans suggérer d’approbation institutionnelle."],
  ["gallery", "galerie", "Photo gallery", "Galerie photo", "Approved institutional photography with context, authorship and usage controls.", "Photographies institutionnelles approuvées, avec contexte, source et règles d’utilisation."],
  ["institutional-updates", "mises-a-jour", "Institutional updates", "Mises à jour institutionnelles", "A transparent record of legal, governance and organisational development.", "Un historique transparent du développement juridique, de la gouvernance et de l’organisation."],
  ["resources", "ressources", "Safe migration guides", "Guides de migration sûre", "Search practical, bilingual resources before making a migration or recruitment decision.", "Recherchez des ressources pratiques et bilingues avant une décision de migration ou de recrutement."],
  ["resources/fake-job-offers", "ressources/fausses-offres-emploi", "Fake job offer warning signs", "Signaux d’alerte des fausses offres d’emploi", "A real opportunity should survive independent checks and informed questions.", "Une véritable opportunité doit résister à des vérifications indépendantes et à des questions éclairées."],
  ["resources/digital-safety", "ressources/securite-numerique", "Digital safety", "Sécurité numérique", "Protect your accounts, documents and personal information during online recruitment.", "Protégez vos comptes, documents et informations personnelles lors d’un recrutement en ligne."],
  ["publications", "publications", "Publications & downloads", "Publications et téléchargements", "Authorised public policies, reports and practical documents.", "Politiques publiques, rapports et documents pratiques autorisés."],
  ["faq", "faq", "Frequently asked questions", "Questions fréquentes", "Clear answers about ASMI’s role, limitations, referrals and public information.", "Des réponses claires sur le rôle, les limites, l’orientation et les informations publiques d’ASMI."],
  ["volunteer", "benevolat", "Volunteer", "Devenir bénévole", "Express interest in a defined volunteer role. Submission does not imply automatic membership.", "Proposez votre aide pour un rôle défini. L’envoi du formulaire ne vaut pas adhésion automatique."],
  ["collaborate", "collaborer", "Collaborate with us", "Collaborer avec nous", "Start a non-sensitive conversation about research, skills, equipment or programme support.", "Engagez une discussion non sensible sur la recherche, les compétences, le matériel ou le soutien aux programmes."],
  ["partnerships", "partenariats", "Institutional partnerships", "Partenariats institutionnels", "A precise framework for technical, research, community and funding collaboration.", "Un cadre précis pour les collaborations techniques, scientifiques, communautaires et financières."],
  ["support", "soutenir", "Support our work", "Soutenir notre action", "Pledges are recorded separately and become confirmed only after authorised reconciliation.", "Les promesses de don sont distinctes et ne deviennent confirmées qu’après rapprochement autorisé."],
  ["contact", "contact", "Contact", "Contact", "Reach the appropriate institutional function without submitting sensitive case information.", "Contactez la fonction institutionnelle appropriée sans transmettre d’informations sensibles."],
  ["verification", "verification", "Institutional verification", "Vérification institutionnelle", "Confirm our legal identity and request controlled due-diligence documents.", "Confirmez notre identité juridique et demandez des documents de vérification contrôlés."],
  ["privacy", "confidentialite", "Privacy policy", "Politique de confidentialité", "What information this website collects, why, and the choices available to you.", "Quelles informations ce site collecte, pourquoi, et quels choix s’offrent à vous."],
  ["safeguarding", "protection-donnees", "Safeguarding & data protection", "Protection et données personnelles", "Survivor safety, dignity and informed choice take priority over publicity or data collection.", "La sécurité, la dignité et le choix éclairé des survivants priment sur la publicité et la collecte de données."],
  ["terms", "conditions", "Terms of website use", "Conditions d’utilisation", "The scope and limits of ASMI’s public information and online services.", "La portée et les limites des informations et services en ligne d’ASMI."],
  ["cookies", "cookies", "Cookies & privacy choices", "Cookies et choix de confidentialité", "Control optional browser storage and understand essential preferences.", "Contrôlez le stockage facultatif du navigateur et comprenez les préférences essentielles."],
  ["accessibility", "accessibilite", "Accessibility statement", "Déclaration d’accessibilité", "Our WCAG 2.2 AA target, current measures and how to report a barrier.", "Notre objectif WCAG 2.2 AA, les mesures actuelles et comment signaler un obstacle."],
] as const;

const programmeRows = [
  {
    slugEn: "safe-choices-safe-return", slugFr: "choix-surs-retour-sur",
    titleEn: "Safe Choices, Safe Return", titleFr: "Choix sûrs, retour sûr",
    summaryEn: "A proposed 12-month safe-migration prevention and survivor-centred reintegration programme in Littoral, Centre and West.",
    summaryFr: "Un programme proposé sur 12 mois pour la prévention des migrations à risque et la réinsertion centrée sur les survivants dans le Littoral, le Centre et l’Ouest.",
    backgroundEn: "Fraudulent recruitment can lead to financial loss, unsafe travel and exploitation. Returned survivors may face trauma, debt and stigma. This proposal connects practical prevention with voluntary, survivor-centred guidance and referral.",
    backgroundFr: "Le recrutement frauduleux peut entraîner des pertes financières, des voyages dangereux et l’exploitation. Les survivants de retour peuvent faire face au traumatisme, à la dette et à la stigmatisation. Cette proposition relie la prévention pratique à une orientation volontaire centrée sur les survivants.",
    objectivesEn: "Strengthen community ability to assess employment offers; improve access to reliable information; facilitate qualified psychosocial, legal and reintegration referrals where resources exist.",
    objectivesFr: "Renforcer la capacité des communautés à évaluer les offres d’emploi ; améliorer l’accès à des informations fiables ; faciliter l’orientation psychosociale, juridique et de réinsertion vers des prestataires qualifiés lorsque les ressources existent.",
    activitiesEn: "Community awareness; safe-job information; voluntary survivor-centred guidance and referral; responsible data collection and learning. Proposed targets are not delivered results.",
    activitiesFr: "Sensibilisation communautaire ; information sur l’emploi sûr ; orientation volontaire centrée sur les survivants ; collecte responsable de données et apprentissage. Les cibles proposées ne sont pas des résultats obtenus.",
    targetGroupEn: "Young people, job seekers, prospective migrants, families and returned survivors.", targetGroupFr: "Jeunes, demandeurs d’emploi, candidats à la migration, familles et survivants de retour.",
    geographyEn: "Proposed: Littoral, Centre and West", geographyFr: "Zones proposées : Littoral, Centre et Ouest",
    pillar: "cross_cutting" as const, implementationStatus: "proposed_seeking_funding" as const,
    timelineEn: "Proposed duration: 12 months", timelineFr: "Durée proposée : 12 mois",
    budgetFcfa: 11520000, budgetApprovedForPublication: true,
    publicIndicatorsEn: "Proposal targets include community outreach, safe-job enquiries and voluntary returnee support. These are projected capacities, not achievements.",
    publicIndicatorsFr: "Les cibles de la proposition comprennent la sensibilisation, les demandes de vérification et le soutien volontaire aux survivants de retour. Il s’agit de capacités projetées, non de résultats.",
    responsibleFunctionEn: "Programme Management", responsibleFunctionFr: "Gestion des programmes", featured: true,
  },
  {
    slugEn: "safe-jobs-safe-futures", slugFr: "emplois-surs-avenirs-surs",
    titleEn: "Safe Jobs, Safe Futures", titleFr: "Emplois sûrs, avenirs sûrs",
    summaryEn: "A small-scale community awareness initiative under development, initially focused on Moungo.",
    summaryFr: "Une initiative communautaire de sensibilisation à petite échelle en développement, initialement axée sur le Moungo.",
    backgroundEn: "Job seekers need practical ways to identify deceptive recruitment and cyber-employment risks before money or documents change hands.",
    backgroundFr: "Les demandeurs d’emploi ont besoin de moyens pratiques pour repérer le recrutement trompeur et les risques cyber avant de transmettre de l’argent ou des documents.",
    objectivesEn: "Develop practical education about fraudulent recruitment, international employment risks, safe migration decisions and digital safety.",
    objectivesFr: "Développer une éducation pratique sur le recrutement frauduleux, les risques de l’emploi international, les décisions migratoires sûres et la sécurité numérique.",
    activitiesEn: "Pilot planning and educational content development. Activities remain subject to approval and available resources.",
    activitiesFr: "Planification du pilote et développement de contenus éducatifs. Les activités restent soumises à approbation et aux ressources disponibles.",
    targetGroupEn: "Young people and job seekers in Moungo.", targetGroupFr: "Jeunes et demandeurs d’emploi du Moungo.",
    geographyEn: "Initial focus: Moungo", geographyFr: "Zone initiale : Moungo", pillar: "prevention" as const,
    implementationStatus: "under_development" as const, timelineEn: "Pilot planning", timelineFr: "Planification du pilote",
    responsibleFunctionEn: "Community Mobilisation", responsibleFunctionFr: "Mobilisation communautaire", featured: true,
  },
  {
    slugEn: "asmi-data-sentinel", slugFr: "asmi-data-sentinel",
    titleEn: "ASMI Data Sentinel", titleFr: "ASMI Data Sentinel",
    summaryEn: "A developing data-informed prevention framework beginning in Moungo.",
    summaryFr: "Un cadre de prévention fondé sur les données en développement, débutant dans le Moungo.",
    backgroundEn: "Scattered warnings become more useful when ethical collection, verification, aggregation and responsible interpretation connect them to prevention decisions.",
    backgroundFr: "Des alertes dispersées deviennent plus utiles lorsque la collecte éthique, la vérification, l’agrégation et l’interprétation responsable les relient aux décisions de prévention.",
    objectivesEn: "Develop ethical surveys, scam pattern identification, aggregated risk monitoring, outreach evaluation and responsible visualisation capacities.",
    objectivesFr: "Développer des capacités d’enquête éthique, d’identification des schémas d’arnaque, de suivi agrégé des risques, d’évaluation et de visualisation responsable.",
    activitiesEn: "Framework design and pilot preparation. No public dataset is claimed until review and approval are complete.",
    activitiesFr: "Conception du cadre et préparation du pilote. Aucun jeu de données public n’est revendiqué avant la fin de la revue et de l’approbation.",
    targetGroupEn: "Communities, researchers and prevention actors.", targetGroupFr: "Communautés, chercheurs et acteurs de la prévention.",
    geographyEn: "Initial framework: Moungo", geographyFr: "Cadre initial : Moungo", pillar: "prevention" as const,
    implementationStatus: "under_development" as const, timelineEn: "Developing framework / pilot preparation", timelineFr: "Cadre en développement / préparation du pilote",
    responsibleFunctionEn: "Monitoring, Evaluation & Data Analytics", responsibleFunctionFr: "Suivi, évaluation et analyse des données", featured: true,
  },
  {
    slugEn: "digital-safe-route", slugFr: "route-numerique-sure",
    titleEn: "Digital Safe Route", titleFr: "Route numérique sûre",
    summaryEn: "A safe-migration and digital-awareness approach described in ASMI’s institutional operating planning.",
    summaryFr: "Une approche de sensibilisation à la migration sûre et au numérique décrite dans la planification opérationnelle institutionnelle d’ASMI.",
    backgroundEn: "Digital channels can amplify both useful migration information and deceptive recruitment promises.",
    backgroundFr: "Les canaux numériques peuvent amplifier aussi bien les informations utiles que les promesses de recrutement trompeuses.",
    objectivesEn: "Develop accessible digital safety and safe-migration learning approaches.", objectivesFr: "Développer des approches accessibles d’apprentissage de la sécurité numérique et de la migration sûre.",
    activitiesEn: "Awareness approach under current programme review; no budget, reach or measured results are claimed.", activitiesFr: "Approche de sensibilisation en cours de revue ; aucun budget, public atteint ou résultat mesuré n’est revendiqué.",
    targetGroupEn: "Digital users considering employment or migration opportunities.", targetGroupFr: "Utilisateurs du numérique envisageant une opportunité d’emploi ou de migration.",
    geographyEn: "Subject to programme approval", geographyFr: "Selon l’approbation du programme", pillar: "prevention" as const,
    implementationStatus: "under_development" as const, timelineEn: "Developing approach", timelineFr: "Approche en développement",
    responsibleFunctionEn: "Digital Communication & Awareness", responsibleFunctionFr: "Communication numérique et sensibilisation", featured: false,
  },
];

const newsRows = [
  {
    slugEn: "cphia-2026-addis-ababa", slugFr: "cphia-2026-addis-abeba",
    titleEn: "ASMI-Cameroun at the Youth Pre-Conference and CPHIA 2026", titleFr: "ASMI-Cameroun à la préconférence des jeunes et à la CPHIA 2026",
    excerptEn: "Institutional learning in Addis Ababa on public health, safe migration and human protection.", excerptFr: "Apprentissage institutionnel à Addis-Abeba sur la santé publique, la migration sûre et la protection des personnes.",
    bodyEn: "The President and Executive Director of ASMI-Cameroun, Fabrice Achu Ngando, participated in the Africa CDC Youth Pre-Conference on 21–22 November 2026, ahead of the International Conference on Public Health in Africa (CPHIA 2026, 23–27 November).\n\n## Learning and connecting across Africa\n\nThe participation provided an opportunity to listen, learn and exchange with youth leaders and public-health professionals working in different African contexts. The discussions highlighted links between community wellbeing, safe migration, trafficking prevention, protection and the responsible use of evidence.\n\n## Connecting the experience to ASMI’s work\n\nFor ASMI-Cameroun, these exchanges offered useful points of reflection for awareness work, risk mapping, safe referral practices and community engagement in Moungo Division.\n\nParticipation does not imply a formal partnership, institutional endorsement or funding relationship with Africa CDC, the African Union or any event organisation.",
    bodyFr: "Le président et directeur exécutif d’ASMI-Cameroun, Fabrice Achu Ngando, a participé à la préconférence des jeunes d’Africa CDC les 21 et 22 novembre 2026, avant la Conférence internationale sur la santé publique en Afrique (CPHIA 2026, 23–27 novembre).\n\n## Apprendre et échanger à l’échelle africaine\n\nCette participation a permis d’écouter, d’apprendre et d’échanger avec des jeunes leaders et des professionnels de la santé publique intervenant dans différents contextes africains. Les discussions ont mis en évidence les liens entre bien-être communautaire, migration sûre, prévention de la traite, protection et usage responsable des données.\n\n## Des enseignements pour notre action\n\nPour ASMI-Cameroun, ces échanges ont offert des pistes de réflexion utiles pour la sensibilisation, la cartographie des risques, les pratiques d’orientation sûre et l’engagement communautaire dans le département du Moungo.\n\nCette participation n’implique ni partenariat formel, ni approbation institutionnelle, ni relation de financement avec Africa CDC, l’Union africaine ou un organisateur.",
    categoryEn: "International engagement", categoryFr: "Engagement international", imagePath: "/assets/news/asmi-president-ypc2026-addis-ababa.webp",
    imageAltEn: "ASMI-Cameroun President at the Youth Pre-Conference 2026 venue in Addis Ababa", imageAltFr: "Le président d’ASMI-Cameroun au lieu de la préconférence des jeunes 2026 à Addis-Abeba",
    featured: true, publishedAt: new Date("2026-11-22T09:00:00Z"),
  },
  {
    slugEn: "safe-choices-safe-return-proposal", slugFr: "proposition-choix-surs-retour-sur",
    titleEn: "Our programme proposal: Safe Choices, Safe Return", titleFr: "Notre proposition de programme : Choix sûrs, retour sûr",
    excerptEn: "A 12-month proposal connecting community prevention, safe-job information and voluntary returnee support.", excerptFr: "Une proposition de 12 mois reliant prévention communautaire, information sur l’emploi sûr et soutien volontaire aux survivants de retour.",
    bodyEn: "Safe Choices, Safe Return is presented as a proposal seeking funding. It intends to train community ambassadors, share practical safe-recruitment information and support voluntary survivor-centred referral. No donor commitment or delivered programme result is claimed.\n\nThe publicly presented proposal budget is 11,520,000 FCFA. Figures and public commitments remain subject to verification against the latest Executive Bureau-approved version before production publication.",
    bodyFr: "Choix sûrs, retour sûr est présenté comme une proposition en recherche de financement. Elle prévoit de former des ambassadeurs communautaires, de diffuser des informations pratiques sur le recrutement sûr et de soutenir l’orientation volontaire des survivants. Aucun engagement de bailleur ni résultat de programme n’est revendiqué.\n\nLe budget public de la proposition est de 11 520 000 FCFA. Les montants et engagements publics restent à vérifier avec la dernière version approuvée par le Bureau exécutif avant publication en production.",
    categoryEn: "Programme", categoryFr: "Programme", imagePath: null, featured: false, publishedAt: new Date("2026-10-16T09:00:00Z"),
  },
  {
    slugEn: "safeguarding-data-protection-policy", slugFr: "politique-protection-donnees",
    titleEn: "Safeguarding and Data Protection Policy approved", titleFr: "Approbation de la Politique de protection et de données",
    excerptEn: "Version 1.0 was approved by the Executive Bureau on 3 October 2026.", excerptFr: "La version 1.0 a été approuvée par le Bureau exécutif le 3 octobre 2026.",
    bodyEn: "The Executive Bureau approved the Safeguarding and Data Protection Policy ASMI-SDP-001 v1.0 on 3 October 2026 under Decision DEC-017/ASMI-CM/BE/2026. It covers safeguarding, survivor confidentiality, informed consent, data security and concern-reporting pathways.\n\nMancho Tebo Salif is designated Data Protection Officer. This operational appointment does not change the statutory Executive Bureau.",
    bodyFr: "Le Bureau exécutif a approuvé la Politique de protection et de données ASMI-SDP-001 v1.0 le 3 octobre 2026 par la décision DEC-017/ASMI-CM/BE/2026. Elle couvre la protection, la confidentialité des survivants, le consentement éclairé, la sécurité des données et les voies de signalement.\n\nMancho Tebo Salif est désigné délégué à la protection des données. Cette nomination opérationnelle ne modifie pas le Bureau exécutif statutaire.",
    categoryEn: "Governance", categoryFr: "Gouvernance", imagePath: null, featured: false, publishedAt: new Date("2026-10-03T09:00:00Z"),
  },
  {
    slugEn: "general-assembly-september-2026", slugFr: "assemblee-generale-septembre-2026",
    titleEn: "General Assembly strengthens accountability and outreach preparation", titleFr: "L’Assemblée générale renforce la redevabilité et prépare la sensibilisation",
    excerptEn: "Members reviewed responsibilities, participation, learning and preparation for community outreach in Nkongsamba.", excerptFr: "Les membres ont examiné les responsabilités, la participation, l’apprentissage et la préparation de la sensibilisation communautaire à Nkongsamba.",
    bodyEn: "At the September 2026 General Assembly, members reviewed organisational responsibilities, monthly contributions, learning and participation, and prepared initial community outreach. Attendance and action points were recorded.\n\nThis institutional milestone reflects internal governance and preparation; it is not presented as a delivered community-impact result.",
    bodyFr: "À l’Assemblée générale de septembre 2026, les membres ont examiné les responsabilités organisationnelles, les contributions mensuelles, l’apprentissage et la participation, puis préparé la sensibilisation communautaire initiale. La présence et les actions ont été consignées.\n\nCette étape institutionnelle relève de la gouvernance interne et de la préparation ; elle n’est pas présentée comme un impact communautaire déjà obtenu.",
    categoryEn: "Governance", categoryFr: "Gouvernance", imagePath: "/assets/team/asmi-cameroun-team-general-assembly-2026-02-640w.webp",
    imageAltEn: "ASMI-Cameroun team during the September 2026 General Assembly in Nkongsamba", imageAltFr: "L’équipe d’ASMI-Cameroun pendant l’Assemblée générale de septembre 2026 à Nkongsamba",
    featured: false, publishedAt: new Date("2026-09-20T09:00:00Z"),
  },
];

const resourceRows = [
  ["assess-international-job-offer", "evaluer-offre-emploi-internationale", "How to assess an international job offer", "Comment évaluer une offre d’emploi internationale", "A structured pause before you pay, travel or share documents.", "Une pause structurée avant de payer, voyager ou partager des documents.", "Employment checks", "Vérification de l’emploi", "Confirm the employer through independent contact details. Read the contract carefully. Ask who pays each fee and why. Keep records of messages and receipts. Seek qualified advice when something is unclear.\n\nThis guide supports education; it does not certify an employer or guarantee that an offer is genuine.", "Confirmez l’employeur via des coordonnées indépendantes. Lisez attentivement le contrat. Demandez qui paie chaque frais et pourquoi. Conservez les messages et les reçus. Demandez un conseil qualifié en cas de doute.\n\nCe guide est éducatif ; il ne certifie pas un employeur et ne garantit pas l’authenticité d’une offre."],
  ["fake-recruitment-warning-signs", "signaux-recrutement-frauduleux", "Fake recruitment warning signs", "Signaux de recrutement frauduleux", "Advance payments, pressure, secrecy and inconsistent documents deserve careful checks.", "Paiements anticipés, pression, secret et documents incohérents exigent des vérifications attentives.", "Recruitment safety", "Sécurité du recrutement", "Warning signs include unrealistic salary promises, pressure to act immediately, informal-only communication, unverifiable employer identity, contract inconsistencies and requests to surrender a passport.\n\nOne sign does not prove a crime. Several signs mean pause, verify independently and avoid further payment or sensitive disclosure until reliable advice is obtained.", "Parmi les signaux figurent les salaires irréalistes, la pression à agir vite, les échanges uniquement informels, l’impossibilité de vérifier l’employeur, les incohérences du contrat et la demande de remettre son passeport.\n\nUn signal ne prouve pas une infraction. Plusieurs signaux imposent une pause, une vérification indépendante et l’arrêt des paiements ou communications sensibles jusqu’à obtenir un conseil fiable."],
  ["safe-migration-planning", "planifier-migration-sure", "Safe migration planning", "Planifier une migration sûre", "Questions about documents, routes, contacts, money and consent before departure.", "Des questions sur les documents, l’itinéraire, les contacts, l’argent et le consentement avant le départ.", "Migration planning", "Planification migratoire", "Keep control of your identity documents. Tell a trusted person your itinerary. Save independent emergency and consular contacts. Understand the terms of work and travel. Do not rely on a single recruiter for every answer.\n\nASMI does not issue visas, arrange employment or guarantee travel outcomes.", "Gardez le contrôle de vos documents d’identité. Confiez votre itinéraire à une personne de confiance. Enregistrez des contacts d’urgence et consulaires indépendants. Comprenez les conditions de travail et de voyage. Ne dépendez pas d’un seul recruteur pour toutes les réponses.\n\nASMI ne délivre pas de visa, ne organise pas d’emploi et ne garantit aucun résultat de voyage."],
  ["cyber-employment-scam-awareness", "sensibilisation-arnaques-cyber-emploi", "Cyber-employment scam awareness", "Sensibilisation aux arnaques cyber-emploi", "Protect accounts and verify identities beyond a profile picture or message thread.", "Protégez vos comptes et vérifiez les identités au-delà d’une photo de profil ou d’une messagerie.", "Digital safety", "Sécurité numérique", "Use unique passwords and multi-factor authentication. Do not share one-time codes. Check website addresses carefully. Avoid sending identity documents to unverified accounts. Be cautious when a conversation moves immediately to an informal messaging channel.\n\nDo not include sensitive identity information in ordinary website forms.", "Utilisez des mots de passe uniques et l’authentification multifacteur. Ne partagez pas les codes à usage unique. Vérifiez attentivement les adresses des sites. Évitez d’envoyer des documents d’identité à des comptes non vérifiés. Soyez prudent si l’échange passe immédiatement sur une messagerie informelle.\n\nN’incluez pas de données d’identité sensibles dans les formulaires web ordinaires."],
  ["passport-document-safety", "securite-passeport-documents", "Passport and document safety", "Sécurité du passeport et des documents", "Your identity documents should not become a means of control.", "Vos documents d’identité ne doivent pas devenir un moyen de contrôle.", "Document safety", "Sécurité des documents", "Keep your passport and original documents under your control whenever possible. Understand why a copy is requested, who will store it and how it will be protected. Do not send full identity documents through public contact forms or unverified messaging accounts.", "Gardez votre passeport et vos originaux sous votre contrôle autant que possible. Comprenez pourquoi une copie est demandée, qui la conservera et comment elle sera protégée. N’envoyez pas de documents d’identité complets via des formulaires publics ou des comptes de messagerie non vérifiés."],
  ["responsible-survivor-support", "soutien-responsable-survivants", "Responsible survivor support", "Soutien responsable aux survivants", "Listen without judgment and respect choice, confidentiality and qualified referral.", "Écoutez sans jugement et respectez le choix, la confidentialité et l’orientation qualifiée.", "Survivor support", "Soutien aux survivants", "Do not pressure a person to tell their story. Ask what they want and what is safe for them. Avoid sharing identifying details. Seek qualified psychosocial, legal, medical or protection services where appropriate.\n\nASMI provides prevention information and orientation, not emergency response, guaranteed financial assistance or legal representation.", "Ne forcez personne à raconter son histoire. Demandez ce que la personne souhaite et ce qui est sûr pour elle. Évitez de partager des détails identifiants. Recherchez des services qualifiés de soutien psychosocial, juridique, médical ou de protection lorsque c’est approprié.\n\nASMI fournit de l’information et de l’orientation, pas une réponse d’urgence, une aide financière garantie ou une représentation juridique."],
] as const;

const teamRows = [
  ["ACHU NGANDO FABRICE", "President / Executive Director", "Président / Directeur exécutif", null, null, "/assets/team/asmi-cameroun-leadership-portrait-2026-01-640w.webp", 1],
  ["NKODJOU JAMBWE ILARIE BONGEVANIE", "Secretary General", "Secrétaire générale", null, null, null, 2],
  ["TEKOUE MATHIEU GHISLAIN", "Treasurer", "Trésorier", null, null, null, 3],
  ["JAMBWE OUMI IVINE DUCHESSE", "Programme Officer", "Chargée des programmes", null, null, null, 4],
  ["NZOUANKEU JAMBWE IVAN ROCHEFORT", "Community Mobilisation Officer", "Chargé de mobilisation communautaire", null, null, null, 5],
  ["MANCHO TEBO SALIF", null, null, "Data Protection Officer", "Délégué à la protection des données", "/assets/team/mancho-tebo-salif-portrait.webp", 6],
] as const;

const legacyRedirects: Array<[string, string]> = [
  ["/about.html", "/en/about"], ["/about", "/en/about"], ["/mission-vision.html", "/en/mission-vision"], ["/mission-vision", "/en/mission-vision"],
  ["/governance-accountability.html", "/en/governance"], ["/governance-accountability", "/en/governance"], ["/institutional-information", "/en/legal"], ["/institutional-information.html", "/en/legal"],
  ["/safe-migration.html", "/en/work/safe-migration"], ["/safe-migration", "/en/work/safe-migration"], ["/human-trafficking.html", "/en/work/protection"],
  ["/fake-job-offers.html", "/en/resources/fake-job-offers"], ["/cyber-scams.html", "/en/resources/digital-safety"], ["/programme.html", "/en/programmes/safe-choices-safe-return"],
  ["/data-sentinel.html", "/en/data-sentinel"], ["/reports.html", "/en/publications"], ["/resources.html", "/en/resources"], ["/news.html", "/en/news"],
  ["/partners.html", "/en/partnerships"], ["/volunteer.html", "/en/volunteer"], ["/donate.html", "/en/support"], ["/contact.html", "/en/contact"], ["/thank-you.html", "/en/contact"], ["/treasurer.html", "/login"],
  ["/privacy-data-ethics.html", "/en/data-ethics"], ["/survey.html", "/en/data-ethics#surveys"], ["/cphia-2026-addis-ababa.html", "/en/news/cphia-2026-addis-ababa"],
  ["/fr/a-propos.html", "/fr/a-propos"], ["/fr/mission-vision.html", "/fr/mission-vision"], ["/fr/gouvernance-redevabilite.html", "/fr/gouvernance"],
  ["/fr/migration-sure.html", "/fr/notre-travail/migration-sure"], ["/fr/traite-etres-humains.html", "/fr/notre-travail/protection"],
  ["/fr/fausses-offres-emploi.html", "/fr/ressources/fausses-offres-emploi"], ["/fr/arnaques-cyber-emploi.html", "/fr/ressources/securite-numerique"],
  ["/fr/programme.html", "/fr/programmes/choix-surs-retour-sur"], ["/fr/data-sentinel.html", "/fr/data-sentinel"], ["/fr/rapports.html", "/fr/publications"],
  ["/fr/ressources.html", "/fr/ressources"], ["/fr/actualites.html", "/fr/actualites"], ["/fr/partenariats.html", "/fr/partenariats"],
  ["/fr/benevolat.html", "/fr/benevolat"], ["/fr/soutenir.html", "/fr/soutenir"], ["/fr/contact.html", "/fr/contact"], ["/fr/merci.html", "/fr/contact"],
  ["/fr/confidentialite-donnees-ethique.html", "/fr/ethique-donnees"], ["/fr/enquete.html", "/fr/ethique-donnees#surveys"],
  ["/fr/cphia-2026-addis-abeba.html", "/fr/actualites/cphia-2026-addis-abeba"],
];

async function seed() {
  const db = getDb();
  const [existing] = await db.select({ count: sql<number>`count(*)` }).from(pages);
  if (Number(existing?.count ?? 0) > 0 && process.env.SEED_ALLOW_EXISTING !== "yes") {
    throw new Error("Seed refused: the target database already contains pages. Use a newly migrated empty database. SEED_ALLOW_EXISTING=yes is an explicit staging-only override; existing editorial fields are still preserved.");
  }
  console.log("Seeding confirmed institutional content into an empty database…");
  for (const [slugEn, slugFr, titleEn, titleFr, summaryEn, summaryFr] of pageRows) {
    await db.insert(pages).values({ slugEn, slugFr, titleEn, titleFr, summaryEn, summaryFr, highRisk: slugEn === "home", status: published, publishedAt: new Date() })
      .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
  const homePage = await db.query.pages.findFirst({ where: sql`${pages.slugEn} = 'home'` });
  if (homePage) {
    const homepageBlocks = [
      {
        blockKey: "home-hero", blockType: "hero" as const, sortOrder: 0,
        configEn: JSON.stringify({
          title: "Safer decisions.\nStronger protection.\nEvidence with dignity.",
          intro: "An independent Cameroonian nonprofit helping communities recognise migration and recruitment risks, supporting survivor-centred orientation, and building responsible evidence for action.",
          slogan: "Check Before You Pay. Check Before You Travel.",
          image: "/assets/team/asmi-cameroun-team-general-assembly-2026-01-1024w.webp",
          alt: "ASMI-Cameroun members gathered for the September 2026 General Assembly",
          primaryLabel: "Explore our work", primaryHref: "/en/work", secondaryLabel: "Check before you pay", secondaryHref: "/en/check",
        }),
        configFr: JSON.stringify({
          title: "Des décisions plus sûres.\nUne protection renforcée.\nDes données avec dignité.",
          intro: "Une association camerounaise indépendante qui aide les communautés à reconnaître les risques migratoires et de recrutement, facilite l’orientation des survivants et construit des données responsables pour l’action.",
          slogan: "Vérifiez avant de payer. Vérifiez avant de voyager.",
          image: "/assets/team/asmi-cameroun-team-general-assembly-2026-01-1024w.webp",
          alt: "Membres d’ASMI-Cameroun réunis pour l’Assemblée générale de septembre 2026",
          primaryLabel: "Découvrir notre action", primaryHref: "/fr/notre-travail", secondaryLabel: "Vérifiez avant de payer", secondaryHref: "/fr/check",
        }),
      },
      {
        blockKey: "home-pillars", blockType: "pillars" as const, sortOrder: 1,
        configEn: JSON.stringify({ eyebrow: "One connected approach", title: "Prevention, protection and advocacy should not operate in isolation.", items: [
          { title: "Data-Driven Prevention", body: "Practical education on fake jobs, recruitment payments, digital safety and migration planning—before money, documents or safety are at risk.", href: "/en/work/prevention" },
          { title: "Survivor-Centred Protection & Reintegration", body: "Non-judgmental guidance and qualified referral without demanding a public testimony or promising unavailable assistance.", href: "/en/work/protection" },
          { title: "Evidence-Based Advocacy", body: "Responsible evidence informs practical recommendations and institutional dialogue. Data Sentinel supports this pillar; it does not replace it.", href: "/en/work/advocacy" },
        ] }),
        configFr: JSON.stringify({ eyebrow: "Une approche connectée", title: "Prévention, protection et plaidoyer ne doivent pas fonctionner isolément.", items: [
          { title: "Prévention fondée sur les données", body: "Une éducation pratique sur les faux emplois, les frais, la sécurité numérique et la planification, avant que l’argent, les documents ou la sécurité ne soient menacés.", href: "/fr/notre-travail/prevention" },
          { title: "Protection et réinsertion centrées sur les survivants", body: "Une écoute sans jugement et une orientation qualifiée, sans exiger de témoignage public ni promettre une aide indisponible.", href: "/fr/notre-travail/protection" },
          { title: "Plaidoyer fondé sur les données", body: "Des données responsables éclairent des recommandations pratiques et le dialogue institutionnel. Data Sentinel soutient ce pilier sans le remplacer.", href: "/fr/notre-travail/plaidoyer" },
        ] }),
      },
      {
        blockKey: "home-advocacy", blockType: "cta" as const, sortOrder: 2,
        configEn: JSON.stringify({ eyebrow: "Evidence-Based Advocacy", title: "Evidence must lead to responsible institutional action.", body: "ASMI turns reviewed learning into practical recommendations and dialogue. Conference participation is not presented as partnership, endorsement or funding.", linkLabel: "Explore evidence-based advocacy", href: "/en/work/advocacy" }),
        configFr: JSON.stringify({ eyebrow: "Plaidoyer fondé sur les données", title: "Les données doivent conduire à une action institutionnelle responsable.", body: "ASMI transforme les apprentissages vérifiés en recommandations pratiques et en dialogue. La participation à une conférence n’est pas présentée comme un partenariat, une approbation ou un financement.", linkLabel: "Découvrir le plaidoyer fondé sur les données", href: "/fr/notre-travail/plaidoyer" }),
      },
    ];
    for (const block of homepageBlocks) {
      await db.insert(pageBlocks).values({ ...block, pageId: homePage.id, visible: true })
        .onDuplicateKeyUpdate({ set: { updatedAt: sql`${pageBlocks.updatedAt}` } });
    }
  }
  for (const row of programmeRows) {
    await db.insert(programmes).values({ ...row, status: published, publishedAt: new Date() })
      .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
  for (const row of newsRows) {
    await db.insert(newsArticles).values({ ...row, status: published })
      .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
  for (const [slugEn, slugFr, titleEn, titleFr, summaryEn, summaryFr, categoryEn, categoryFr, bodyEn, bodyFr] of resourceRows) {
    await db.insert(resources).values({ slugEn, slugFr, titleEn, titleFr, summaryEn, summaryFr, categoryEn, categoryFr, bodyEn, bodyFr, status: published, publishedAt: new Date() })
      .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
  await db.insert(events).values([
    { slugEn: "africa-cdc-youth-pre-conference-2026", slugFr: "preconference-jeunes-africa-cdc-2026", titleEn: "Africa CDC Youth Pre-Conference", titleFr: "Préconférence des jeunes d’Africa CDC", descriptionEn: "ASMI representation and institutional learning. Attendance does not imply a formal partnership.", descriptionFr: "Représentation et apprentissage institutionnel d’ASMI. La participation n’implique pas de partenariat formel.", locationEn: "Addis Ababa, Ethiopia", locationFr: "Addis-Abeba, Éthiopie", startsAt: new Date("2026-11-21T08:00:00Z"), endsAt: new Date("2026-11-22T17:00:00Z"), eventStatus: "completed", status: published, publishedAt: new Date("2026-11-22T09:00:00Z") },
    { slugEn: "cphia-2026", slugFr: "cphia-2026", titleEn: "International Conference on Public Health in Africa 2026", titleFr: "Conférence internationale sur la santé publique en Afrique 2026", descriptionEn: "ASMI institutional learning and exchange. No endorsement or funding relationship is implied.", descriptionFr: "Apprentissage et échanges institutionnels d’ASMI. Aucune approbation ou relation de financement n’est implicite.", locationEn: "Addis Ababa, Ethiopia", locationFr: "Addis-Abeba, Éthiopie", startsAt: new Date("2026-11-23T08:00:00Z"), endsAt: new Date("2026-11-27T17:00:00Z"), eventStatus: "completed", status: published, publishedAt: new Date("2026-11-22T09:00:00Z") },
  ]).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  for (const [fullName, statutoryRoleEn, statutoryRoleFr, operationalRoleEn, operationalRoleFr, photoPath, sortOrder] of teamRows) {
    await db.insert(teamProfiles).values({ id: sortOrder, fullName, statutoryRoleEn, statutoryRoleFr, operationalRoleEn, operationalRoleFr, photoPath, sortOrder, publicApproved: true, status: published })
      .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  }
  await db.insert(publicPolicies).values([
    { titleEn: "Statutes (certified)", titleFr: "Statuts certifiés", version: "Adopted 9 May 2026", approvedAt: new Date("2026-05-09T09:00:00Z"), filePath: "/assets/documents/ASMI-Cameroun-Statuts-certifies.pdf", status: published },
    { titleEn: "Association declaration receipt", titleFr: "Récépissé de déclaration d’association", version: "N° 051/RDA/C16/SASC.-", approvedAt: new Date("2026-09-10T09:00:00Z"), filePath: "/assets/documents/ASMI-Cameroun-Recepisse-declaration.pdf", status: published },
    { titleEn: "Safeguarding and Data Protection Policy", titleFr: "Politique de protection et de données", version: "ASMI-SDP-001 v1.0", approvedAt: new Date("2026-10-03T09:00:00Z"), filePath: "/assets/documents/ASMI-Safeguarding-and-Data-Protection-Policy-v1.0.pdf", status: published },
  ]).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  await db.insert(siteSettings).values([
    { settingKey: "contribution_target_fcfa", valueText: "2880000", publicVisible: true },
    { settingKey: "calls_contact_verification", valueText: "Existing public calls number +237650801759 requires final administrative verification before production publication.", publicVisible: false },
  ]).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  await db.insert(donationPledges).values({
    id: 1, displayName: "Migrated confirmed community contributions (aggregate)", contact: null, amountFcfa: 107000,
    showFirstName: false, pledgeStatus: "confirmed", confirmedAmountFcfa: 107000,
    confirmedAt: new Date("2026-11-27T00:00:00Z"),
    reconciliationNote: "Aggregate confirmed total preserved from ASMI-Cameroun’s existing public website as audited on 27 November 2026. Underlying contribution records require authorised reconciliation during production migration; this row is not a substitute for source evidence.",
  }).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  await db.insert(collaborationRecords).values([
    { organisationName: "EOS Collective", relationshipStage: "exploratory_discussion", publicNotesEn: "Exploratory engagement only; not presented as a formal or funded partnership.", publicNotesFr: "Échange exploratoire uniquement ; ne constitue pas un partenariat formel ou financé.", verified: true, displayPublic: false, status: "approved" },
    { organisationName: "Survivors’ Network", relationshipStage: "letter_of_intent", publicNotesEn: "A letter of intent is not an implementing or funded partnership.", publicNotesFr: "Une lettre d’intention ne constitue pas un partenariat de mise en œuvre ou financé.", verified: true, displayPublic: false, status: "approved" },
  ]).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  for (const [legacyPath, destination] of legacyRedirects) {
    await db.insert(redirects).values({ legacyPath, destination, permanent: true, active: true })
      .onDuplicateKeyUpdate({ set: { updatedAt: sql`${redirects.updatedAt}` } });
  }
  console.log(`Seed complete: ${pageRows.length} pages, ${programmeRows.length} programmes, ${newsRows.length} articles, ${resourceRows.length} resources, ${legacyRedirects.length} redirects.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
