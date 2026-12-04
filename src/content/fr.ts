import type { PageDefinition } from "./site";

type Localised = Omit<PageDefinition, "key" | "en" | "fr">;
export const frenchPages: Record<string, Localised> = {
  about: {
    eyebrow: "Société civile camerounaise indépendante", title: "Une organisation à taille humaine, avec une mission publique claire.",
    intro: "ASMI-Cameroun est une association émergente légalement déclarée, dont le siège est à Nkongsamba. Nous prévenons l’exploitation liée à la migration, renforçons la reconnaissance des risques, orientons les survivants vers des services fiables et produisons des données responsables pour guider l’action.",
    sections: [
      { heading: "Pourquoi ASMI existe", body: "Le recrutement trompeur et les promesses de migration à risque peuvent transformer l’espoir en dette, en contrainte ou en exploitation. Les informations pratiques sont souvent fragmentées, tandis que les personnes de retour peuvent subir la stigmatisation et l’incertitude. ASMI rend la prévention plus utile et les données plus responsables." },
      { heading: "Notre approche distinctive", body: "Nous relions l’éducation communautaire, la pratique éclairée par les survivants et l’apprentissage structuré. Data Sentinel, notre approche en développement, vise à transformer des signaux éthiques en tendances utiles à la prévention, sans réduire les personnes à des données.", bullets: ["Commencer localement dans le Moungo.", "S’étendre dans le Littoral et au niveau national selon les capacités.", "Coopérer au-delà des frontières et avec la diaspora lorsque c’est autorisé et réalisable.", "Faire passer la dignité, le consentement et la confidentialité avant toute publication ou tout témoignage."] },
      { heading: "Notre échelle, présentée honnêtement", body: "ASMI n’est ni un grand réseau international, ni un service d’urgence, ni un hôpital, ni une agence d’immigration, ni une source garantie d’aide financière. Nous construisons une institution camerounaise responsable et publions avec précision les statuts, limites et résultats." },
    ],
  },
  mission: {
    eyebrow: "Mission et principes", title: "La dignité humaine avant l’ambition institutionnelle.",
    intro: "Notre mission est de prévenir l’exploitation liée à la migration, de renforcer la capacité des communautés à reconnaître les risques, de faciliter l’orientation des survivants vers des services fiables et de produire des données responsables, en plaçant la dignité, le consentement éclairé et la sécurité au cœur de chaque décision.",
    sections: [
      { heading: "Notre vision", body: "Un Cameroun où chaque personne peut prendre des décisions migratoires éclairées, accéder à des parcours plus sûrs et rechercher de l’aide sans crainte, sans stigmatisation et sans risque de nouvelle violence." },
      { heading: "Des valeurs mises en pratique", body: "Les valeurs comptent lorsqu’elles orientent une décision, une orientation ou une publication.", bullets: ["Dignité humaine et pratique centrée sur les survivants.", "Consentement éclairé, confidentialité et principe de ne pas nuire.", "Intégrité, redevabilité et indépendance institutionnelle.", "Décisions fondées sur les données et innovation responsable.", "Protection des données, inclusion et non-discrimination.", "Transparence sur les ressources, les relations et les résultats."] },
      { heading: "Objectifs de développement durable", body: "La mission d’ASMI est thématiquement liée aux ODD 8, 10, 16 et 17. Cet alignement ne constitue ni une accréditation, ni une approbation, ni un partenariat avec les Nations unies." },
    ],
  },
  leadership: {
    eyebrow: "Rôles statutaires et opérationnels", title: "Une autorité claire. Des responsabilités distinctes.",
    intro: "Le Bureau exécutif statutaire inscrit dans la déclaration d’ASMI est présenté séparément des nominations opérationnelles. Cette distinction protège la continuité institutionnelle et évite qu’une fonction opérationnelle remplace silencieusement la gouvernance légale.",
    sections: [
      { heading: "Mandat statutaire", body: "Le Bureau exécutif a un mandat renouvelable de trois ans selon les Statuts. Toute modification de sa composition doit suivre la procédure de gouvernance compétente." },
      { heading: "Équipe opérationnelle", body: "Les fonctions comprennent la gestion des programmes, le suivi-évaluation et l’analyse des données, la communication numérique, la mobilisation communautaire, l’administration, la protection des données et la sauvegarde. Les profils ne sont publiés qu’après autorisation. Les adresses privées, pièces d’identité, numéros personnels et informations sans lien avec la fonction ne sont pas publiés." },
    ],
  },
  governance: {
    eyebrow: "Redevabilité par conception", title: "Qui décide, qui contrôle et où se trouve la trace.",
    intro: "La gouvernance d’ASMI distingue l’autorité légale, la mise en œuvre quotidienne, l’autorisation financière et le contrôle des publications. La croissance doit renforcer, et non diluer, la redevabilité.",
    sections: [
      { heading: "Organes de gouvernance", body: "L’Assemblée générale est l’organe suprême. Le Bureau exécutif est l’organe statutaire de gestion. Les équipes opérationnelles exécutent les responsabilités approuvées dans ce cadre.", bullets: ["Décisions et procès-verbaux documentés.", "Redevabilité des membres et contrôle des conflits d’intérêts.", "Protection et gestion responsable des données.", "Publication des seules versions de documents autorisées."] },
      { heading: "Autorisation financière", body: "Les Statuts exigent une double autorisation financière associant le Président et le Trésorier, le Secrétaire général étant cosignataire suppléant dans les conditions prévues. Les promesses en ligne restent distinctes des recettes confirmées jusqu’au rapprochement autorisé." },
      { heading: "Protection et données", body: "La Politique de protection et de données ASMI-SDP-001 v1.0 a été approuvée le 3 octobre 2026. Les dossiers sensibles, procès-verbaux internes, pièces d’identité des membres et registres financiers ne sont pas exposés sur le site public." },
    ],
  },
  legal: {
    eyebrow: "Vérification institutionnelle", title: "Une association déclarée, et non un organisme public.",
    intro: "African Safe Migration Initiative – Cameroun est une association camerounaise indépendante à but non lucratif. Sa déclaration ne signifie ni propriété publique, ni accréditation, ni approbation par le Gouvernement camerounais.",
    sections: [
      { heading: "Cadre juridique", body: "Loi camerounaise n° 90/053 du 19 décembre 1990 relative à la liberté d’association et ses modifications applicables. Les exigences nécessitant une validation spécialisée sont signalées pour revue juridique plutôt que présentées comme une conformité certifiée." },
      { heading: "Vérification préalable", body: "Bailleurs, institutions et prestataires technologiques peuvent confirmer l’identité juridique et demander les documents appropriés via le contact officiel. Leur communication reste soumise à la confidentialité, à la protection des données et au contrôle documentaire." },
    ],
  },
  work: {
    eyebrow: "Trois piliers liés", title: "Prévenir tôt. Protéger avec dignité. Plaider avec des données.",
    intro: "Les trois piliers d’ASMI se renforcent : la prévention responsable produit des apprentissages, la pratique centrée sur les survivants améliore les questions, et des données crédibles soutiennent le dialogue institutionnel.",
    sections: [
      { heading: "1 · Prévention fondée sur les données", body: "Sensibilisation aux risques, éducation à la vérification des offres, signaux d’alerte, sécurité numérique, enquêtes éthiques, suivi des risques migratoires et analyses agrégées." },
      { heading: "2 · Protection et réinsertion centrées sur les survivants", body: "Écoute sans jugement, orientation volontaire, référencement sûr, soutien entre pairs et coordination de la réinsertion lorsque des services qualifiés et des ressources existent." },
      { heading: "3 · Plaidoyer fondé sur les données", body: "Notes de recherche, recommandations, éducation du public et dialogue avec les autorités, la société civile, les organisations internationales et les missions diplomatiques, sans laisser entendre de partenariats non confirmés." },
    ],
  },
  prevention: {
    eyebrow: "Premier pilier", title: "De meilleures questions peuvent interrompre une décision dangereuse.",
    intro: "La prévention porte sur la traite, les migrations à risque, le recrutement frauduleux, les faux emplois à l’étranger et l’exploitation cyber. Elle associe une éducation accessible à un suivi et une analyse responsables.",
    sections: [
      { heading: "Prévention communautaire", body: "Listes de signaux d’alerte, éducation à la vérification des offres internationales, planification de la migration et sécurité numérique aident à faire une pause avant de payer, partir ou partager des documents." },
      { heading: "Capacités de données en développement", body: "ASMI utilise ou développe des capacités autour de KoboToolbox, Excel, Power BI, de l’analyse et du suivi structuré. Les outils fonctionnels sont distingués des systèmes en développement. Aucun jeu de données n’est présenté comme validé avant revue.", bullets: ["Enquêtes communautaires éthiques.", "Recherche sur les types d’arnaque et leurs schémas.", "Suivi agrégé des risques et alerte précoce.", "Éducation du public et évaluation de la sensibilisation."] },
    ],
  },
  protection: {
    eyebrow: "Deuxième pilier", title: "Le soutien commence par le choix, pas par un récit.",
    intro: "La protection centrée sur les survivants signifie écoute sans jugement, confidentialité, consentement éclairé et orientation volontaire. Nul ne doit fournir un témoignage public pour mériter un soutien ou une orientation.",
    sections: [
      { heading: "Une orientation responsable", body: "Orientation initiale, soutien entre pairs, référencement vers des prestataires qualifiés, appui juridique et psychosocial, planification de la réinsertion et orientation vers les moyens de subsistance lorsque c’est réalisable et financé." },
      { heading: "Ce qu’ASMI ne promet pas", body: "ASMI n’est ni un hôpital, ni un service d’urgence, ni une agence d’immigration. Nous ne promettons ni argent, ni rapatriement, ni emploi, ni visa, ni logement, ni traitement, ni subvention sans ressources et mandat confirmés." },
      { heading: "Prévenir la réexploitation", body: "La conception des programmes doit être éclairée par les survivants et limiter la pression, la stigmatisation, l’identification et les récits répétés. Les prestataires qualifiés restent responsables de leurs services." },
    ],
  },
  advocacy: {
    eyebrow: "Troisième pilier", title: "Les données doivent conduire à une prochaine étape pratique.",
    intro: "ASMI cherche à transformer des données de terrain responsables en recommandations pratiques, apprentissage public et dialogue institutionnel, sans exagérer sa taille ou ses relations.",
    sections: [
      { heading: "Du terrain au dialogue", body: "Les produits possibles sont des notes de recherche, des recommandations, des synthèses communautaires et des propositions pour un recrutement plus sûr et la protection des survivants. Chaque publication exige une revue autorisée." },
      { heading: "Précision des relations", body: "Un contact, une réunion, une invitation ou une discussion exploratoire ne constitue pas un partenariat formel. Nous distinguons contact, dialogue exploratoire, lettre d’intention, collaboration informelle, accord formel, partenariat financé et partenariat de mise en œuvre." },
    ],
  },
  awareness: {
    eyebrow: "Éducation pratique du public", title: "Avant de payer. Avant de partir. Avant de partager.",
    intro: "La sensibilisation à la migration sûre ne dicte pas de partir ou de rester. Elle favorise des décisions éclairées, des vérifications indépendantes, le contrôle des documents et l’accès à une aide fiable.",
    sections: [
      { heading: "Une séquence simple de vérification", body: "Confirmer l’employeur indépendamment ; comprendre chaque paiement ; lire le contrat ; vérifier le voyage ; garder son passeport ; informer une personne de confiance ; conserver les messages et les reçus." },
      { heading: "Limites des conseils en ligne", body: "ASMI fournit de l’information et de l’orientation, et non une vérification garantie, une représentation juridique, une approbation d’immigration ou une réponse d’urgence. Un guide de signaux d’alerte ne peut pas conclure à une fraude." },
    ],
  },
  sentinel: {
    eyebrow: "Intelligence numérique responsable", title: "Écouter attentivement. Publier prudemment. Agir responsablement.",
    intro: "Data Sentinel est le cadre en développement d’ASMI pour relier signaux communautaires, recherche éthique et décisions de prévention. Ce n’est pas un système public de gestion de cas et il n’affiche jamais de dossiers de survivants.",
    sections: [
      { heading: "Écouter → Vérifier → Protéger → Analyser → Agir et apprendre", body: "Écouter les signaux volontaires ; vérifier la source, le consentement et la qualité ; protéger les identités et restreindre l’accès ; analyser uniquement les agrégats appropriés ; agir par l’éducation, l’orientation ou le plaidoyer, puis évaluer." },
      { heading: "Ce que le public peut attendre", body: "Recherche approuvée, données agrégées avec sources, éducation aux arnaques et méthodologie claire. Sans données validées, le tableau de bord l’indique plutôt que d’afficher des chiffres synthétiques." },
      { heading: "Contrôles de publication", body: "Le modèle prévoit de futurs imports CSV ou API vérifiés. Un réviseur des données et un éditeur autorisé contrôlent la publication. Les lieux protégés précis, contacts personnels, cas identifiables et petites cellules risquées sont exclus." },
    ],
  },
  research: {
    eyebrow: "Bibliothèque de recherche", title: "Sources, méthodes et limites vont ensemble.",
    intro: "Cette bibliothèque est réservée aux rapports, notes et analyses approuvés. Chaque document doit préciser source, géographie, période, méthodologie et limites. Une bibliothèque vide est plus crédible qu’une donnée inventée.",
    sections: [{ heading: "Norme éditoriale", body: "Les travaux suivent les étapes de brouillon, revue interne, approbation et publication. Les observations exploratoires ne sont pas présentées comme des résultats représentatifs et aucun exemple synthétique n’est présenté comme une donnée ASMI." }],
  },
  dashboard: {
    eyebrow: "Données publiques", title: "Seules des données vérifiées et agrégées apparaissent ici.",
    intro: "Le tableau de bord peut présenter les catégories d’arnaque, tendances, indicateurs de sensibilisation, synthèses géographiques sûres et résultats d’enquêtes après revue. Il reflète uniquement les enregistrements publiés dans la base.",
    sections: [{ heading: "Confidentialité par agrégation", body: "Les graphiques ne doivent révéler ni identités, ni contacts personnels, ni lieux protégés précis, ni petites cellules permettant une réidentification. La source et la méthodologie accompagnent chaque jeu publié." }],
  },
  scams: {
    eyebrow: "Bibliothèque éducative", title: "Reconnaître un schéma sans formuler d’accusation.",
    intro: "Les typologies expliquent des méthodes récurrentes de manière générale. Elles ne sont pas des accusations contre des personnes ou entreprises et ne remplacent ni enquête officielle ni vérification d’emploi.",
    sections: [
      { heading: "Faux emplois internationaux", body: "Salaire irréaliste, fonctions vagues, employeur invérifiable et pression au paiement rapide peuvent se combiner. Faites une pause et vérifiez par des canaux indépendants." },
      { heading: "Arnaques aux paiements anticipés", body: "Des frais successifs peuvent être demandés pour le dossier, les examens, le visa, le voyage ou le matériel. Comprenez la base juridique et contractuelle de chaque paiement ; un reçu ne prouve pas la légitimité." },
      { heading: "Fraude au recrutement en ligne", body: "Usurpation d’organisations, sites imitateurs, messageries informelles et demandes de codes ou documents exposent aux pertes financières et au vol d’identité." },
      { heading: "Voyages trompeurs", body: "Secret, remise du passeport, transit imprécis ou départ immédiat peuvent accroître la dépendance et les risques. Demandez un avis indépendant avant d’agir." },
    ],
  },
  ethics: {
    eyebrow: "Méthodologie et protection", title: "Collecter moins. Mieux protéger. Expliquer les limites.",
    intro: "Une donnée éthique se prépare avant l’ouverture de l’enquête. Finalité, consentement, minimisation, qualité, conservation, anonymisation et risque de publication doivent être examinés.",
    sections: [
      { heading: "Contrôle des enquêtes", body: "Seuls des liens ou intégrations KoboToolbox approuvés doivent être activés. Les formulaires publics ne demandent ni témoignages de survivants, ni passeports, ni données médicales ou migratoires, ni lieux protégés précis. Aucune enquête externe approuvée n’est actuellement intégrée." },
      { heading: "Qualité et anonymat", body: "Examiner exhaustivité, échantillonnage, consentement et interprétation. Retirer les identifiants directs, évaluer les risques indirects et agréger la géographie à un niveau sûr. Les petites cellules sensibles sont supprimées ou regroupées." },
      { heading: "Revue de publication", body: "Les réviseurs évaluent le jeu de données, la méthodologie et la visualisation avant publication autorisée. Corrections, archivage et audit font partie du cycle de vie." },
    ],
  },
  programmes: {
    eyebrow: "Portefeuille de programmes", title: "Chaque programme a un statut honnête.",
    intro: "Concepts, propositions, pilotes et activités sont clairement distingués. Les cibles ne sont pas des résultats ; les zones proposées ne sont pas des réseaux opérationnels établis.", sections: [],
  },
  status: {
    eyebrow: "Redevabilité des résultats", title: "Objectifs, cibles et résultats vérifiés sont différents.",
    intro: "Les pages de programme distinguent le problème, les activités prévues, le statut, les indicateurs publics et les résultats vérifiés. Sans résultat vérifié, aucun n’est affiché.",
    sections: [
      { heading: "Catégories de statut", body: "Concept · En développement · Proposé / Recherche de financement · Pilote approuvé · Actif · Terminé · Suspendu · Archivé." },
      { heading: "Discipline d’impact", body: "Atteindre des personnes ne signifie pas automatiquement prévenir la traite. Le reporting responsable examine les connaissances, l’accès à l’aide, la sécurité, la qualité et les effets non intentionnels, avec sources et périodes." },
    ],
  },
  news: {
    eyebrow: "Dossier éditorial", title: "Ce qu’ASMI a fait, et ce qui reste proposé.",
    intro: "Informations factuelles sur la gouvernance, les programmes, l’apprentissage institutionnel et les activités approuvées. La participation à une conférence n’est pas présentée comme un partenariat, un financement ou une approbation.", sections: [],
  },
  events: {
    eyebrow: "Archives des événements", title: "Une participation avec son contexte.",
    intro: "Les événements sont indiqués à venir, terminés, reportés ou annulés selon des informations vérifiées. Une invitation ou une participation n’implique pas de relation institutionnelle.", sections: [],
  },
  gallery: {
    eyebrow: "Photographies publiques approuvées", title: "Des moments institutionnels, pas un impact mis en scène.",
    intro: "Cette galerie préserve les photographies déjà publiées sur le site officiel d’ASMI. Elle ne contient aucune image identifiable de survivant ni photographie générée présentée comme une activité réelle.", sections: [],
  },
  updates: {
    eyebrow: "Développement organisationnel", title: "Une chronologie institutionnelle traçable.",
    intro: "Les étapes juridiques et de gouvernance sont présentées comme un développement institutionnel, et non comme un impact de programme exagéré.",
    sections: [
      { heading: "9 mai 2026 · Assemblée générale constitutive", body: "Les Statuts certifiés indiquent leur adoption par l’Assemblée générale constitutive à Nkongsamba." },
      { heading: "10 septembre 2026 · Déclaration d’association", body: "Récépissé n° 051/RDA/C16/SASC.- délivré par le Préfet du Moungo." },
      { heading: "20 septembre 2026 · Assemblée générale", body: "Examen des responsabilités, de la participation, de l’apprentissage et de la préparation de la sensibilisation initiale." },
      { heading: "3 octobre 2026 · Protection et données", body: "Approbation d’ASMI-SDP-001 v1.0 et désignation opérationnelle du délégué à la protection des données." },
      { heading: "21–27 novembre 2026 · Apprentissage institutionnel", body: "Participation à la préconférence des jeunes d’Africa CDC et à la CPHIA 2026 à Addis-Abeba, sans implication de partenariat ou d’approbation." },
    ],
  },
  resources: {
    eyebrow: "Centre de ressources", title: "Une aide pratique pour une décision plus sûre.",
    intro: "Recherchez des guides bilingues sur les offres internationales, les frais de recrutement, la sécurité numérique, la planification migratoire, les documents et le soutien responsable aux survivants.", sections: [],
  },
  fakeJobs: {
    eyebrow: "Guide des signaux d’alerte", title: "Une véritable opportunité résiste à des questions attentives.",
    intro: "Aucun signal isolé ne prouve une fraude. Plusieurs signaux imposent une pause, l’arrêt des paiements et des communications sensibles, et la recherche d’un avis indépendant fiable.",
    sections: [{ heading: "Signaux de forte pression", body: "Paiement anticipé, départ immédiat, secret, remise du passeport, contrat incohérent et salaire irréaliste exigent une attention particulière.", bullets: ["Confirmez l’employeur avec des coordonnées obtenues indépendamment.", "Ne vous fiez pas uniquement aux documents ou au compte du recruteur.", "Conservez annonces, messages, contrats et paiements.", "Consultez un service qualifié ou compétent pour les questions juridiques ou migratoires."] }],
  },
  digital: {
    eyebrow: "Sécurité cyber-emploi", title: "Un profil d’apparence officielle n’est pas une preuve indépendante.",
    intro: "Protégez vos comptes et votre identité pendant la vérification d’une opportunité. ASMI n’a jamais besoin de vos codes, mots de passe ou documents d’identité via un formulaire public ordinaire.",
    sections: [
      { heading: "Hygiène des comptes", body: "Utilisez des mots de passe uniques, activez l’authentification multifacteur, vérifiez les adresses des sites et ne partagez pas les codes. Soyez prudent si le recruteur refuse tout canal vérifiable indépendamment." },
      { heading: "Prudence documentaire", body: "Demandez pourquoi un document est nécessaire, qui le conservera et comment il sera protégé. Évitez les envois à des comptes non vérifiés et ne transmettez pas ces documents sur ce site." },
    ],
  },
  publications: {
    eyebrow: "Documents publics contrôlés", title: "Documents originaux, versions actuelles.",
    intro: "Les versions publiques autorisées des Statuts, du récépissé et de la politique de protection sont conservées ici. Les procès-verbaux internes, pièces d’identité, registres financiers et dossiers sensibles ne sont pas téléchargeables.", sections: [],
  },
  faq: {
    eyebrow: "Réponses pratiques", title: "Ce qu’ASMI peut, et ne peut pas, faire.",
    intro: "Des limites claires favorisent des décisions plus sûres et empêchent les formulaires ordinaires de devenir des canaux non protégés de gestion de cas.", sections: [],
  },
  volunteer: {
    eyebrow: "Intérêt pour le bénévolat", title: "Proposez des compétences utiles dans un cadre clair.",
    intro: "Sensibilisation, données et recherche, programmes, communication, recherche juridique, administration et autres compétences peuvent être utiles. L’envoi du formulaire n’implique ni adhésion, ni sélection, ni accès automatique à des informations sensibles.",
    sections: [{ heading: "Revue et protection", body: "Les candidatures font l’objet d’une revue administrative restreinte. Les rôles au contact de communautés ou d’informations sensibles exigent autorisation, confidentialité et mesures de protection appropriées." }],
  },
  collaborate: {
    eyebrow: "Engager une conversation", title: "Apportez une capacité, pas seulement un logo.",
    intro: "ASMI accueille des propositions non sensibles de collaboration technique, recherche, sensibilisation, formation, équipement, orientation responsable et financement de programmes.",
    sections: [{ heading: "La suite", body: "Votre demande est enregistrée pour revue institutionnelle autorisée. Un contact ou une réunion ne crée pas automatiquement un partenariat, et aucun logo n’est affiché sans statut formel et autorisation d’utilisation." }],
  },
  partnerships: {
    eyebrow: "Collaboration institutionnelle", title: "Une relation précise est une relation crédible.",
    intro: "ASMI développe ses capacités en prévention communautaire, données responsables, orientation des survivants et apprentissage institutionnel. La collaboration doit correspondre à sa taille, sa gouvernance et ses engagements de protection.",
    sections: [
      { heading: "Possibilités de collaboration", body: "Collaboration technique et scientifique ; sensibilisation ; financement de programmes ; formation et équipement ; orientation responsable ; renforcement des capacités." },
      { heading: "Étapes d’une relation", body: "Organisation contactée · Discussion exploratoire · Lettre d’intention · Collaboration informelle · Protocole d’accord formel · Partenariat financé confirmé · Partenariat de mise en œuvre." },
      { heading: "Position publique actuelle", body: "Les échanges exploratoires avec EOS Collective et la lettre d’intention concernant Survivors’ Network ne sont pas présentés comme des partenariats financés ou de mise en œuvre. L’OIM, Africa CDC, l’Union africaine et d’autres institutions ne sont pas listées comme partenaires formels sans preuve." },
    ],
  },
  support: {
    eyebrow: "Soutien responsable", title: "Soutenir la prévention sans créer de fausses promesses.",
    intro: "Les contributions communautaires soutiennent le lancement proposé de Choix sûrs, retour sûr dans le Littoral, à partir du Moungo. Une promesse n’est pas un don réalisé. Aucun paiement par carte ou mobile money n’est collecté ici.",
    sections: [{ heading: "Fonctionnement du registre", body: "Les nouvelles promesses apparaissent en attente de paiement. Seul un réviseur financier autorisé peut confirmer une contribution après rapprochement. L’agrégat initial migré est signalé pour revue des pièces sources avant la migration de production." }],
  },
  contact: {
    eyebrow: "Contact institutionnel", title: "Contacter la bonne fonction en toute sécurité.",
    intro: "Utilisez le formulaire général pour les questions institutionnelles non sensibles. Ne transmettez ni témoignage de survivant, ni passeport, ni dossier médical ou migratoire, ni lieu protégé précis, ni autre information sensible.",
    sections: [{ heading: "Orientation en matière de protection", body: "Un parcours distinct avec contact minimal est disponible pour l’orientation liée à la protection. Il ne collecte aucun récit de cas. Ce site n’est pas un service d’urgence et ne garantit pas de réponse immédiate." }],
  },
  verification: {
    eyebrow: "Vérification préalable", title: "Vérifiez ASMI via les canaux officiels.",
    intro: "Bailleurs, institutions et prestataires technologiques légitimes peuvent confirmer l’identité juridique et demander les documents appropriés à contact@asmi-cameroun.org.",
    sections: [
      { heading: "Éléments vérifiables", body: "Nom enregistré, référence et date de déclaration, identification fiscale, siège, domaine officiel et adresses institutionnelles." },
      { heading: "Communication contrôlée", body: "Les versions publiques sont dans la bibliothèque. Les autres documents juridiques, de gouvernance ou fiscaux sont examinés selon la confidentialité, la protection des données et le contrôle documentaire." },
    ],
  },
  privacy: {
    eyebrow: "Confidentialité · revue juridique requise", title: "Ne collecter que ce que l’interaction exige.",
    intro: "Cette notice décrit les pratiques mises en œuvre. Les formulations juridiques camerounaises et les durées de conservation exigent une validation spécialisée avant publication en production.",
    sections: [
      { heading: "Informations transmises", body: "Les formulaires de contact, bénévolat, partenariat, lettre d’information et promesse collectent les champs affichés et la date du consentement. Ils ne demandent ni dossier de survivant ni pièce d’identité. L’authentification du personnel utilise le fournisseur OAuth configuré." },
      { heading: "Finalité et accès", body: "Les informations servent à examiner et répondre à la demande, gérer l’abonnement ou rapprocher les promesses. L’accès est restreint par rôle et les actions sont auditables. Les notifications facultatives passent par un webhook côté serveur." },
      { heading: "Conservation et choix", body: "Les durées de conservation et suppression de production exigent une approbation institutionnelle et juridique. Les abonnés peuvent se désinscrire avec leur lien privé. Les demandes de confidentialité peuvent être adressées à salif@asmi-cameroun.org, sans dossier sensible." },
    ],
  },
  safeguarding: {
    eyebrow: "ASMI-SDP-001 v1.0", title: "La sécurité des survivants prime sur la publicité.",
    intro: "Le Bureau exécutif a approuvé la Politique de protection et de données le 3 octobre 2026. Le site public n’est volontairement pas conçu comme une base de gestion de cas de survivants.",
    sections: [
      { heading: "Principes de communication", body: "Communication tenant compte des traumatismes et non stigmatisante ; consentement informé et spécifique ; aucune pression au témoignage ; aucune image identifiable ; évaluation de l’identification indirecte." },
      { heading: "Signaler une préoccupation", body: "Contactez le délégué à salif@asmi-cameroun.org ou l’adresse officielle. Évitez les détails sensibles dans une première demande web. En danger immédiat, contactez les services locaux compétents." },
    ],
  },
  terms: {
    eyebrow: "Utilisation du site · revue juridique requise", title: "Une information publique avec des limites claires.",
    intro: "ASMI fournit de l’information et de l’orientation, et non une vérification garantie, une représentation juridique, une approbation d’immigration, une réponse d’urgence ou une aide financière.",
    sections: [
      { heading: "Outils éducatifs", body: "Le guide de signaux d’alerte fournit un retour éducatif général, pas une conclusion de fraude ni une accusation contre une personne ou une entreprise. Les décisions relèvent de l’utilisateur et des prestataires qualifiés." },
      { heading: "Contenus et documents", body: "Les cibles et propositions ne sont pas des résultats obtenus. Les relations sont décrites selon leur étape vérifiée. Les copies téléchargées peuvent devenir non contrôlées lorsqu’une nouvelle version approuvée est publiée." },
    ],
  },
  cookies: {
    eyebrow: "Choix de confidentialité", title: "Préférences essentielles, sans traceurs publicitaires.",
    intro: "Le site utilise un cookie essentiel de langue et des cookies sécurisés d’authentification du personnel. Aucun cookie publicitaire ou de suivi intersite n’est activé dans cette implémentation.",
    sections: [{ heading: "Votre choix", body: "Vous pouvez effacer la préférence de langue ci-dessous. Les cookies sécurisés de session du personnel ne sont pas gérés par ce contrôle public. Les analyses respectueuses de la confidentialité ne sont activées que si elles sont configurées et annoncées séparément." }],
  },
  accessibility: {
    eyebrow: "Objectif WCAG 2.2 AA", title: "Conçu pour le clavier, les petits écrans et les connexions limitées.",
    intro: "La plateforme utilise une structure sémantique, une navigation au clavier, un focus visible, un contraste lisible, la réduction des animations, des images réactives et des alternatives textuelles.",
    sections: [{ heading: "Signaler un obstacle", body: "Si un contenu ou une interaction est difficile à utiliser, écrivez à contact@asmi-cameroun.org avec l’adresse de la page et une courte description. N’incluez aucune information personnelle ou sensible." }],
  },
};
