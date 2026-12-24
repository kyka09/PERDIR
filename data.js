/* ==========================================================================
   PERDIR 2027 — COMPLETE KNOWLEDGE BASE (MODULES, ANNALES, SOURCES, GLOSSARY,
   CASE STUDIES, FLASHCARDS, QCM, ORAL/RAEP & SPRINT 21 JOURS)
   ========================================================================== */
(function (global) {
  'use strict';

  const PERDIR_DATA = {
    examDateIso: '2027-01-13T09:00:00+01:00',

    /* ----------------------------------------------------------------------
       1. PROGRAMME COMPLET — 6 BLOCS / 24 THÈMES
       ---------------------------------------------------------------------- */
    modules: [
      {
        id: 'mod1',
        badge: 'Bloc 1 • Institution',
        badgeClass: 'badge-blue',
        title: 'Système éducatif & Cadre institutionnel',
        topics: [
          { id: 't1', title: 'Chaîne institutionnelle : Ministère → Rectorat → DSDEN → EPLE', detail: 'Déconcentration, région académique, rôle du Recteur, du DASEN, des corps d’inspection (IA-IPR, IEN) et autonomie juridique de l’EPLE.', ref: 'Code éduc. L.211-1 à L.222-1' },
          { id: 't2', title: 'École inclusive & Élèves à besoins éducatifs particuliers (EBEP)', detail: 'Articulation PPRE, PAP, PAI, PPS (MDPH), ULIS, SEGPA, UPE2A, PIAL / PAS, coordination des AESH et droit effectif à la scolarisation.', ref: 'Loi 2005-102 • Code éduc. L.112-1 à L.112-5' },
          { id: 't3', title: 'Savoirs fondamentaux, Éducation prioritaire & Mixité sociale', detail: 'REP/REP+, Cités éducatives, groupes de besoins au collège, dispositifs Devoirs faits, Cordées de la réussite et indicateur IPS.', ref: 'BOEN • Circulaires de rentrée 2025 & 2026' },
          { id: 't4', title: 'Réformes du Lycée (GT & Pro) et Politique d’Orientation', detail: 'Parcours Avenir, Parcoursup, voie professionnelle (BFQ, parcours en Y, RBDE), lutte contre le décrochage scolaire (GPDS, MLDS, FOQUALE).', ref: 'Code éduc. L.331-7 à L.337-1' }
        ]
      },
      {
        id: 'mod2',
        badge: 'Bloc 2 • Gouvernance EPLE',
        badgeClass: 'badge-indigo',
        title: 'Autonomie, Instances & Pilotage de l’EPLE',
        topics: [
          { id: 't5', title: 'Conseil d’Administration (CA) & Commission Permanente', detail: 'Composition tripartite (24 ou 30 membres), quorum, actes délibératifs vs avis consultatifs, voix prépondérante du chef d’établissement.', ref: 'Code éduc. R.421-14 à R.421-41' },
          { id: 't6', title: 'Conseil pédagogique, CESCE & Instances lycéennes/collégiennes', detail: 'Concertation pédagogique obligatoire (L.421-5), Comité d’éducation à la santé, citoyenneté et environnement (CESCE), CVC, CVL, MDL et FSE.', ref: 'Code éduc. L.421-5 & R.421-41-1 à R.421-47' },
          { id: 't7', title: 'Projet d’établissement, Contrat d’objectifs & Auto-évaluation (CEE)', detail: 'Diagnostic partagé (APAE, IVAL, IPS), contrat d’objectifs tripartite, démarche nationale d’évaluation des établissements (auto-évaluation + évaluation externe).', ref: 'Code éduc. L.401-1 & R.421-3 • Cadre CEE' },
          { id: 't8', title: 'Organisation de la DHG, TRMD & Emplois du temps', detail: 'Dotation Horaire Globale (HP + HSA), consultation du Conseil pédagogique, vote en CA (nouvelle délibération sous 10j si rejet), ajustements de rentrée.', ref: 'Code éduc. R.421-9 & R.421-20' }
        ]
      },
      {
        id: 'mod3',
        badge: 'Bloc 3 • Finances & M9-6',
        badgeClass: 'badge-cyan',
        title: 'Budget de l’EPLE, M9-6, Op@le & RGP',
        topics: [
          { id: 't9', title: 'Séparation Ordonnateur / Agent comptable & Rôle du Secrétaire général', detail: 'Chef d’établissement ordonnateur (engagement, liquidation, ordonnancement) ; Agent comptable (contrôle, paiement, recouvrement, garde des fonds).', ref: 'Décret GBCP 2012 • Instruction M9-6' },
          { id: 't10', title: 'Construction budgétaire, DBM, Compte financier & Contrôle 30 jours', detail: 'Service général / services spéciaux, principe d’équilibre réel et sincérité, décisions budgétaires modificatives, fonds de roulement (FdR), contrôle budgétaire.', ref: 'Code éduc. L.421-11 à L.421-14 • M9-6' },
          { id: 't11', title: 'Progiciel Op@le, Commande publique & Conventions', detail: 'Déploiement d’Op@le, seuils des marchés publics (MAPA), principes de liberté d’accès, égalité de traitement et transparence, voyages scolaires.', ref: 'Code de la commande publique • Op@le' },
          { id: 't12', title: 'Responsabilité des Gestionnaires Publics (RGP — Cour des comptes)', detail: 'Régime unifié ordonnateurs/comptables depuis janvier 2023 : faute grave causant un préjudice financier significatif, contrôle interne comptable.', ref: 'Ordonnance n°2022-408 du 23 mars 2022' }
        ]
      },
      {
        id: 'mod4',
        badge: 'Bloc 4 • Management & RH',
        badgeClass: 'badge-emerald',
        title: 'Management, Statut CGFP & Partenariats',
        topics: [
          { id: 't13', title: 'Statut général de la fonction publique (CGFP) — Droits & Obligations', detail: 'Neutralité, laïcité, dignité, probité, obéissance hiérarchique, discrétion, cumul ; protection fonctionnelle, droit syndical, droit de grève, droit de retrait.', ref: 'CGFP — Livres Ier & III' },
          { id: 't14', title: 'Évaluation (PPCR), Entretiens professionnels & Recrutement', detail: 'Rendez-vous de carrière (appréciation conjointe CE / inspecteur), entretien annuel des BIATSS, accueil des stagiaires, contractuels et AED/AESH.', ref: 'Décrets PPCR • Code éduc. R.421-10' },
          { id: 't15', title: 'Leadership, Équipe de direction, Conduite du changement & RPS', detail: 'Travail collégial (adjoint, SG/gestionnaire, CPE, DDFPT), délégation, médiation des conflits, prévention des risques psychosociaux (RPS) et DUERP.', ref: 'Référentiel métier PERDIR • Protocole RPS' },
          { id: 't16', title: 'Collectivités territoriales (ATTEE), Familles & Entreprises', detail: 'Compétences Département (collège) / Région (lycée), autorité fonctionnelle du CE sur les agents ATTEE (L.421-23), coéducation, campus des métiers.', ref: 'Code éduc. L.213-2, L.214-6 & L.421-23' }
        ]
      },
      {
        id: 'mod5',
        badge: 'Bloc 5 • Climat & Valeurs',
        badgeClass: 'badge-rose',
        title: 'Laïcité, Sécurité, pHARe & Procédures disciplinaires',
        topics: [
          { id: 't17', title: 'Laïcité, Loi 2004 & Vademecum Valeurs de la République', detail: 'Interdiction des signes et tenues ostensibles (L.141-5-1), phase de dialogue obligatoire, signalement Faits Établissement, appui des EAVR.', ref: 'Loi 2004-228 • Charte de la laïcité • Vademecum' },
          { id: 't18', title: 'Programme pHARe & Lutte contre le harcèlement / cyberharcèlement', detail: 'Équipe ressource, méthode de préoccupation partagée, ambassadeurs élèves, 10h annuelles, 3018, délit de harcèlement scolaire et transfert d’élève harceleur.', ref: 'Loi n°2022-299 • Décret août 2023 • pHARe' },
          { id: 't19', title: 'Sécurité des biens/personnes, PPMS unifié & Gestion de crise', detail: 'PPMS unifié (Risques majeurs + Attentat-Intrusion, 2 exercices/an), commission de sécurité incendie, cellules d’écoute (CUMP/EMCS), communication de crise.', ref: 'Circulaire PPMS du 8 juin 2023 • R.421-10' },
          { id: 't20', title: 'Discipline scolaire, Conseil de discipline & Mesure conservatoire', detail: 'Punitions vs sanctions (R.511-13), exclusion CE max 8j, mesure conservatoire (D.511-33), droits de la défense, principe contradictoire et recours au Recteur.', ref: 'Code éduc. R.511-12 à R.511-44' }
        ]
      },
      {
        id: 'mod6',
        badge: 'Bloc 6 • Droit & Responsabilités',
        badgeClass: 'badge-gold',
        title: 'Sécurité juridique & Responsabilités du Chef d’établissement',
        topics: [
          { id: 't21', title: 'Hiérarchie des normes & Contrôle de légalité (DEM’ACT)', detail: 'Constitution → Traités → Lois → Décrets → Arrêtés → Circulaires ; délais exécutoires (15j actes fonctionnement / 30j actes budgétaires) et référé préfectoral.', ref: 'Code éduc. L.421-14 & R.421-54' },
          { id: 't22', title: 'Responsabilité administrative, Faute de service & Délégation de signature', detail: 'Substitution de responsabilité de l’État (L.911-4), faute personnelle détachable, validité d’une délégation de signature (écrite, nominative, précise, publiée).', ref: 'Code éduc. L.911-4 & R.421-13' },
          { id: 't23', title: 'Responsabilité pénale, Article 40 CPP & Protection de l’enfance (IP)', detail: 'Signalement sans délai au Procureur de la République (crime/délit), Information Préoccupante (IP) à la CRIP pour mineur en danger, secret professionnel.', ref: 'Art. 40 CPP • Art. 226-14 Code pénal' },
          { id: 't24', title: 'RGPD, Droit à l’image, IA à l’École & Numérique éducatif', detail: 'Protection des données personnelles des élèves/personnels (DPD académique), ENT, charte informatique, encadrement de l’IA générative et cybersécurité.', ref: 'RGPD • Cadre d’usage IA MEN' }
        ]
      }
    ],

    /* ----------------------------------------------------------------------
       2. ANNALES COMPLÈTES (2016–2026) AVEC PLANS TYPES DÉTAILLÉS
       ---------------------------------------------------------------------- */
    annales: [
      {
        year: 2026,
        voie: 'Concours interne (5h)',
        tags: ['reforme', 'pilotage'],
        role: 'Principal·e de collège rural',
        theme: 'Pilotage de l’orientation, parcours Avenir & lutte contre l’autocensure territoriale',
        summary: 'Collège rural confronté à une orientation dispersée et à des représentations genrées/territoriales : structurer une gouvernance pédagogique impliquant PsyEN, Conseil pédagogique, familles et bassins de formation.',
        juryTip: 'Ne pas dresser un catalogue d’actions déconnectées : articuler diagnostic chiffré → gouvernance interne → calendrier & indicateurs.',
        outline: [
          'I.A — Un diagnostic territorial révélant une orientation sous-optimale et des écarts genrés/sociaux',
          'I.B — Le cadre réglementaire du Parcours Avenir et les marges d’autonomie du collège rural',
          'II.A — Fédérer les équipes (Conseil pédagogique, PP, PsyEN, CPE) autour d’un plan pluriannuel',
          'II.B — Ouvrir l’établissement (familles, lycées de bassin, entreprises, Cordées) et évaluer l’impact'
        ],
        searchPdf: 'concours personnels de direction sujet 2026 note de synthèse site:education.gouv.fr'
      },
      {
        year: 2025,
        voie: 'Concours interne (5h) & 3e voie',
        tags: ['reforme', 'pilotage', 'rh'],
        role: 'Proviseur·e de lycée polyvalent',
        theme: 'Préparation du conseil pédagogique, auto-évaluation & réussite en lycée polyvalent',
        summary: 'Conduire un conseil pédagogique stratégique articulé avec la démarche d’auto-évaluation (CEE) afin de réduire les écarts de réussite entre voies générale, technologique et professionnelle.',
        juryTip: 'Assumer un leadership pédagogique rassembleur tout en respectant la liberté pédagogique et le rôle consultatif du Conseil pédagogique.',
        outline: [
          'I.A — Analyse des indicateurs du lycée polyvalent (IVAL, persévérance, transitions inter-voies)',
          'I.B — Le Conseil pédagogique et l’auto-évaluation comme leviers légaux de régulation',
          'II.A — Structurer une concertation outillée et des groupes de travail inter-filières',
          'II.B — Traduire les préconisations dans le Projet d’établissement, la DHG et le plan de formation'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2025 site:education.gouv.fr'
      },
      {
        year: 2024,
        voie: 'Concours interne (5h) & 3e voie',
        tags: ['reforme', 'pilotage'],
        role: 'Chef d’établissement en EPLE',
        theme: 'Pilotage pédagogique, accompagnement des parcours & autonomie de l’EPLE',
        summary: 'Décliner les priorités nationales (savoirs fondamentaux, accompagnement personnalisé, école inclusive) au niveau d’un établissement autonome en mobilisant DHG et projets collectifs.',
        juryTip: 'Exploiter de façon croisée les textes juridiques et statistiques du dossier sans jamais résumer pièce par pièce.',
        outline: [
          'I.A — Des besoins hétérogènes identifiés chez les élèves nécessitant une différenciation accrue',
          'I.B — Les ressources réglementaires et horaires mobilisables dans le cadre de l’autonomie EPLE',
          'II.A — Organiser les dispositifs d’accompagnement (PPRE, PAP, Devoirs faits) via le Conseil pédagogique',
          'II.B — Sécuriser l’adhésion des équipes, le vote de la DHG en CA et le suivi trimestriel'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2024 site:education.gouv.fr'
      },
      {
        year: 2023,
        voie: 'Concours interne — 1re session réforme 5h',
        tags: ['reforme', 'pilotage', 'rh'],
        role: 'Chef d’établissement en second degré',
        theme: 'Évaluation des établissements, pilotage managérial & conduite des réformes',
        summary: 'Première session du format rénové 5 heures : articuler rigueur juridique, management de proximité et démarche qualité autour de l’évaluation d’établissement.',
        juryTip: 'Rupture complète avec la dissertation universitaire : adopter une posture de cadre supérieur de l’État dès la première ligne.',
        outline: [
          'I.A — Enjeux et résistances liés à la mise en œuvre de l’évaluation d’établissement',
          'I.B — Un cadre national (CEE) offrant un levier de dialogue stratégique avec la tutelle',
          'II.A — Construire une méthodologie participative rassurante avec l’ensemble de la communauté',
          'II.B — Exploiter les résultats pour actualiser le Projet d’établissement et le Contrat d’objectifs'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2023 site:education.gouv.fr'
      },
      {
        year: 2022,
        voie: 'Concours interne & 3e concours',
        tags: ['pilotage', 'valeurs'],
        role: 'Chef d’établissement & partenaire territorial',
        theme: 'Sécurité juridique des actes, climat scolaire & partenariats de l’EPLE',
        summary: 'Piloter des situations éducatives sensibles impliquant collectivités territoriales, services académiques et parents tout en garantissant la légalité des actes.',
        juryTip: 'Distinction stricte des compétences État / Collectivité (Département ou Région) et respect des procédures contradictoires.',
        outline: [
          'I.A — Fragilités de climat scolaire et risques juridiques repérés dans le fonctionnement courant',
          'I.B — Répartition claire des responsabilités (CE, CA, Collectivité, Autorité académique)',
          'II.A — Sécuriser la chaîne décisionnelle (DEM’ACT, délégations, règlement intérieur)',
          'II.B — Déployer une politique partenariale de climat scolaire et de coéducation'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2022 site:education.gouv.fr'
      },
      {
        year: 2021,
        voie: 'Concours interne & 3e concours',
        tags: ['pilotage', 'rh'],
        role: 'Principal·e / Proviseur·e',
        theme: 'Continuité pédagogique, pilotage de crise & prévention du décrochage',
        summary: 'Conjuguer pilotage, évaluation et accompagnement des équipes en contexte dégradé pour maintenir la continuité éducative et repérer les élèves décrocheurs.',
        juryTip: 'Mettre l’accent sur la subsidiarité, la communication claire et le repérage précoce (GPDS / CPE / infirmière).',
        outline: [
          'I.A — Impacts différenciés de la crise sur les apprentissages et la cohésion des collectifs',
          'I.B — Obligations de continuité du service public et outils institutionnels de remédiation',
          'II.A — Piloter un plan de continuité et de raccrochage centré sur les élèves vulnérables',
          'II.B — Accompagner la charge de travail des personnels et institutionnaliser les retours d’expérience'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2021 site:education.gouv.fr'
      },
      {
        year: 2020,
        voie: 'Concours interne & 3e concours',
        tags: ['rh', 'pilotage'],
        role: 'Chef d’établissement en EPLE',
        theme: 'Autonomie de l’EPLE, GRH de proximité & dialogue de gestion académique',
        summary: 'Manager l’ensemble des personnels (enseignants, CPE, BIATSS, ATTEE) au service de la stratégie académique et du projet d’établissement.',
        juryTip: 'Éviter les généralités managériales : nommer les instances, les interlocuteurs précis et les échéances annuelles.',
        outline: [
          'I.A — Diversité des statuts et tensions RH au sein d’un établissement du second degré',
          'I.B — Le cadre juridique de la GRH de proximité et du dialogue de gestion (DHG, PPCR, L.421-23)',
          'II.A — Renforcer l’accueil, l’accompagnement professionnel et la reconnaissance des collectifs',
          'II.B — Aligner ressources humaines, budget et contrat d’objectifs'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2020 site:education.gouv.fr'
      },
      {
        year: 2019,
        voie: 'Concours interne & 3e concours',
        tags: ['valeurs', 'pilotage'],
        role: 'Chef d’établissement',
        theme: 'Valeurs de la République, laïcité, citoyenneté & prévention des violences',
        summary: 'Prévenir et traiter avec fermeté et pédagogie les atteintes à la laïcité et aux valeurs républicaines en mobilisant CESCE, familles et cadre disciplinaire.',
        juryTip: 'S’appuyer strictement sur la loi de 2004, le Vademecum Laïcité et la gradation dialogue → mesure éducative → sanction.',
        outline: [
          'I.A — Typologie des atteintes et fragilités observées face au principe de laïcité',
          'I.B — Un arsenal juridique et éducatif protecteur (L.141-5-1, Charte, Vademecum, EAVR)',
          'II.A — Former les équipes, clarifier le protocole de réaction et sécuriser le traitement disciplinaire',
          'II.B — Faire vivre la citoyenneté au quotidien via le CESCE, les instances élèves et les parents'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2019 site:education.gouv.fr'
      },
      {
        year: 2018,
        voie: 'Concours interne & 3e concours',
        tags: ['pilotage', 'rh'],
        role: 'Chef d’établissement',
        theme: 'Liaison inter-degrés (écoles-collège / lycée-supérieur) & réussite de tous',
        summary: 'Structurer la continuité des apprentissages entre cycles (Conseil école-collège, liaison bac-3/bac+3) dans le respect des moyens DHG et budgétaires.',
        juryTip: 'Prioriser 3 à 4 actions réalistes et mesurables plutôt qu’une liste irréaliste de bonnes intentions.',
        outline: [
          'I.A — Ruptures pédagogiques et sociales constatées aux paliers d’orientation',
          'I.B — Les outils institutionnels de liaison (Conseil école-collège, socle commun, réseaux)',
          'II.A — Animer des temps de travail inter-degrés concrets (harmonisation, visites, projets)',
          'II.B — Évaluer les progrès des cohortes entrantes et ajuster les dispositifs d’accueil'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2018 site:education.gouv.fr'
      },
      {
        year: 2017,
        voie: 'Concours interne & 3e concours',
        tags: ['pilotage', 'valeurs'],
        role: 'Chef d’établissement',
        theme: 'École inclusive, accompagnement des élèves vulnérables & coéducation',
        summary: 'Rendre effective l’inclusion scolaire (ULIS, PAP, PPS, AESH) en mobilisant les enseignants, la vie scolaire, le pôle médico-social et les familles.',
        juryTip: 'Distinguer rigoureusement PPRE / PAP / PAI / PPS et intégrer le rôle du coordonnateur ULIS et du médecin scolaire.',
        outline: [
          'I.A — Défis organisationnels et pédagogiques de l’inclusion en établissement',
          'I.B — Obligation légale (loi 2005) et architecture des plans d’accompagnement',
          'II.A — Fluidifier la coordination interne (ESS, équipes éducatives, AESH, formation)',
          'II.B — Renforcer l’alliance éducative avec les familles et les partenaires médico-sociaux'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2017 site:education.gouv.fr'
      },
      {
        year: 2016,
        voie: 'Concours interne & 3e concours',
        tags: ['rh', 'pilotage'],
        role: 'Chef d’établissement',
        theme: 'Numérique éducatif, transformation des pratiques & gouvernance de l’EPLE',
        summary: 'Piloter la transition numérique en EPLE en articulant équipement (collectivité), usages pédagogiques (enseignants), formation et protection des données.',
        juryTip: 'Ne pas traiter le numérique comme une fin en soi : le relier aux apprentissages et à la réduction de la fracture numérique.',
        outline: [
          'I.A — Disparités d’usages, fracture sociale et freins techniques constatés',
          'I.B — Compétences partagées État/Collectivité et cadre juridique (ENT, charte, données)',
          'II.A — Impulser une dynamique pédagogique via le référent numérique et le Conseil pédagogique',
          'II.B — Accompagner familles et élèves à la citoyenneté numérique et évaluer les usages'
        ],
        searchPdf: 'concours personnels de direction sujet rapport jury 2016 site:education.gouv.fr'
      }
    ],

    /* ----------------------------------------------------------------------
       3. SOURCES OFFICIELLES, SYNDICALES & BIBLIOGRAPHIE (15 RESSOURCES)
       ---------------------------------------------------------------------- */
    sources: [
      { cat: 'Officiel • Ministère', badge: 'badge-blue', title: 'Portail officiel concours PERDIR (education.gouv.fr)', desc: 'Calendrier 2027, textes réglementaires, sujets complets des épreuves d’admissibilité et rapports de jury officiels.', url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947', cta: 'Ouvrir les annales & rapports' },
      { cat: 'Officiel • IH2EF', badge: 'badge-indigo', title: 'Le Film annuel des personnels de direction (IH2EF)', desc: 'Calendrier opérationnel de l’année en EPLE : fiches thématiques actualisées, textes de loi, podcasts et sketchnotes.', url: 'https://www.ih2ef.gouv.fr/le-film-annuel-des-personnels-de-direction', cta: 'Consulter le Film annuel' },
      { cat: 'Officiel • Autoformation', badge: 'badge-indigo', title: 'Parcours M@gistère — Préparer PERDIR (IH2EF)', desc: 'Autoformation nationale gratuite : socle commun encadrement, témoignages vidéo, mises en situation et méthodologie.', url: 'https://www.ih2ef.gouv.fr/preparer-les-concours-de-personnels-de-direction-et-dinspection', cta: 'Accéder au parcours IH2EF' },
      { cat: 'Officiel • Droit', badge: 'badge-gold', title: 'Légifrance — Code de l’éducation (Livre IV EPLE)', desc: 'Texte consolidé officiel : articles L.421-1 et s., R.421-2 à R.421-78 (EPLE) et R.511-12 et s. (discipline).', url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006071191/', cta: 'Consulter le Code' },
      { cat: 'Officiel • Statut RH', badge: 'badge-gold', title: 'Légifrance — Code général de la fonction publique (CGFP)', desc: 'Droits, obligations, déontologie, protection fonctionnelle, discipline et parcours des fonctionnaires.', url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000044416551/', cta: 'Consulter le CGFP' },
      { cat: 'Officiel • Pédagogie', badge: 'badge-emerald', title: 'Éduscol — Ressources & Vademecums nationaux', desc: 'Vademecum Laïcité, programme pHARe, École inclusive, réformes collège/lycée/voie pro, Parcours Avenir.', url: 'https://eduscol.education.fr/', cta: 'Explorer Éduscol' },
      { cat: 'Officiel • Actualité', badge: 'badge-blue', title: 'Bulletin Officiel de l’Éducation nationale (BOEN)', desc: 'Veille hebdomadaire indispensable : notes de service, circulaires de rentrée, calendrier des examens et concours.', url: 'https://www.education.gouv.fr/le-bulletin-officiel-de-l-education-nationale-de-la-jeunesse-et-des-sports-89558', cta: 'Lire le BOEN' },
      { cat: 'Officiel • Candidat', badge: 'badge-rose', title: 'Portail Candidat Cyclades', desc: 'Téléchargement de la convocation du 13 janvier 2027, résultats d’admissibilité et dépôt du dossier RAEP avant le 1er mars 2027.', url: 'https://exacyc.orion.education.fr/cyccandidat/portal/accueil', cta: 'Accéder à Cyclades' },
      { cat: 'Officiel • Finances', badge: 'badge-cyan', title: 'Instruction budgétaire & comptable M9-6 / Op@le', desc: 'Cadre de référence de la gestion financière des EPLE, séparation ordonnateur/comptable et RGP.', url: 'https://www.education.gouv.fr/search?keywords=M9-6+EPLE+Opale', cta: 'Consulter les guides M9-6' },
      { cat: 'Officiel • Évaluation', badge: 'badge-blue', title: 'Conseil d’évaluation de l’École (CEE) & Rapports IGÉSR', desc: 'Cadre national d’auto-évaluation des EPLE et rapports d’inspection générale sur les politiques éducatives.', url: 'https://www.education.gouv.fr/les-rapports-de-l-igesr-323120', cta: 'Lire IGÉSR & CEE' },
      { cat: 'Statistiques • DEPP', badge: 'badge-cyan', title: 'DEPP — Repères et références statistiques (RERS) & IPS', desc: 'Chiffres officiels fiables sur le système éducatif, les performances, les parcours et les inégalités sociales.', url: 'https://www.education.gouv.fr/etudes-et-statistiques-1145', cta: 'Accéder aux données DEPP' },
      { cat: 'Recherche • CNESCO', badge: 'badge-indigo', title: 'CNESCO — Conférences de consensus & dossiers', desc: 'Synthèses scientifiques accessibles sur l’évaluation, la mixité sociale, le climat scolaire et la voie professionnelle.', url: 'https://www.cnesco.fr/', cta: 'Explorer le CNESCO' },
      { cat: 'Syndicat • Métier', badge: 'badge-gold', title: 'SNPDEN-UNSA (Syndicat majoritaire des PERDIR)', desc: 'Dossiers concours, analyses statutaires, actualité des EPLE et guides pratiques du quotidien de chef d’établissement.', url: 'https://www.snpden.net/', cta: 'Visiter SNPDEN' },
      { cat: 'Syndicat • Métier', badge: 'badge-gold', title: 'ID-FO (Indépendance et Direction — Force Ouvrière)', desc: 'Notes juridiques, fiches pratiques EPLE et veilles réglementaires sur l’exercice des personnels de direction.', url: 'https://www.idfo.org/', cta: 'Visiter ID-FO' },
      { cat: 'Bibliographie Clé', badge: 'badge-emerald', title: 'Manuels de référence (Dunod • Ellipses • Berger-Levrault)', desc: '1) Devenir personnel de direction (Dunod) • 2) Réussir le concours PERDIR (Ellipses) • 3) Personnels de direction : Organisation et structures (Berger-Levrault).', url: 'https://www.google.com/search?q=livre+concours+personnel+de+direction+Dunod+Ellipses+Berger-Levrault', cta: 'Voir les ouvrages' }
    ],

    /* ----------------------------------------------------------------------
       4. GLOSSAIRE INTERACTIF DES 36 SIGLES INDISPENSABLES (EPLE / PERDIR)
       ---------------------------------------------------------------------- */
    glossary: [
      { sigle: 'EPLE', full: 'Établissement Public Local d’Enseignement', def: 'Statut juridique des collèges, lycées et EREA (autonomie pédagogique, éducative et financière sous tutelle académique et collectivité).', cat: 'Institution' },
      { sigle: 'CA', full: 'Conseil d’Administration', def: 'Organe délibérant de l’EPLE (24 ou 30 membres tripartites), présidé par le chef d’établissement (voix prépondérante).', cat: 'Gouvernance' },
      { sigle: 'CP', full: 'Commission Permanente', def: 'Émanation du CA chargée d’instruire en amont les dossiers et questions soumises au CA.', cat: 'Gouvernance' },
      { sigle: 'CESCE', full: 'Comité d’Éducation à la Santé, à la Citoyenneté et à l’Environnement', def: 'Instance de réflexion et de pilotage des actions de prévention, citoyenneté, égalité, développement durable et lutte contre le harcèlement.', cat: 'Gouvernance' },
      { sigle: 'CVC / CVL', full: 'Conseil de la Vie Collégienne / Lycéenne', def: 'Instances représentatives des élèves favorisant l’engagement, la démocratie scolaire et l’amélioration du climat scolaire.', cat: 'Gouvernance' },
      { sigle: 'DHG', full: 'Dotation Horaire Globale', def: 'Volume hebdomadaire d’heures d’enseignement (HP + HSA) attribué à l’EPLE par le DASEN ou le Recteur pour préparer la rentrée.', cat: 'Pilotage' },
      { sigle: 'TRMD', full: 'Tableau de Répartition des Moyens par Discipline', def: 'Document traduisant l’emploi de la DHG par discipline/niveau, présenté au Conseil pédagogique puis voté en CA.', cat: 'Pilotage' },
      { sigle: 'HP / HSA', full: 'Heures Postes / Heures Supplémentaires Années', def: 'Deux composantes de la DHG ; les HSA correspondent aux heures au-delà de l’ORS (obligation réglementaire de service).', cat: 'Pilotage' },
      { sigle: 'M9-6', full: 'Instruction budgétaire et comptable M9-6', def: 'Cadre réglementaire comptable et financier applicable à tous les EPLE.', cat: 'Finances' },
      { sigle: 'Op@le', full: 'Outil de Pilotage et d’Appui pour les EPLE', def: 'Progiciel budgétaire et comptable national remplaçant GFC dans les EPLE.', cat: 'Finances' },
      { sigle: 'GBCP', full: 'Gestion Budgétaire et Comptable Publique', def: 'Décret du 7 novembre 2012 posant les grands principes des finances publiques, dont la séparation ordonnateur/comptable.', cat: 'Finances' },
      { sigle: 'RGP', full: 'Responsabilité des Gestionnaires Publics', def: 'Régime unifié ordonnateurs/comptables (Ord. 2022-408) jugé par la Cour des comptes en cas de faute grave.', cat: 'Finances' },
      { sigle: 'DBM', full: 'Décision Budgétaire Modificative', def: 'Acte permettant d’ajuster le budget de l’EPLE en cours d’exercice (pour information ou pour vote en CA).', cat: 'Finances' },
      { sigle: 'DEM’ACT', full: 'Dématérialisation des Actes des EPLE', def: 'Application de télétransmission des actes du CA et du chef d’établissement aux autorités de contrôle de légalité.', cat: 'Droit' },
      { sigle: 'CGFP', full: 'Code Général de la Fonction Publique', def: 'Code regroupant l’ensemble des dispositions statutaires des fonctionnaires des trois versants (État, territoriale, hospitalière).', cat: 'RH' },
      { sigle: 'PPCR', full: 'Parcours Professionnels, Carrières et Rémunérations', def: 'Cadre régissant les rendez-vous de carrière des enseignants/CPE/PsyEN avec évaluation conjointe CE et inspecteur.', cat: 'RH' },
      { sigle: 'ATTEE', full: 'Adjoints Techniques Territoriaux des Établissements d’Enseignement', def: 'Personnels de la collectivité (accueil, entretien, restauration) placés sous l’autorité fonctionnelle du chef d’établissement (L.421-23).', cat: 'RH' },
      { sigle: 'BIATSS', full: 'Bibliothèques, Ingénieurs, Administratifs, Techniques, Sociaux et de Santé', def: 'Personnels non enseignants de l’État exerçant en EPLE ou en services académiques.', cat: 'RH' },
      { sigle: 'DDFPT', full: 'Directeur Délégué aux Formations Professionnelles et Technologiques', def: 'Conseiller technique du proviseur en lycée pro/techno pour l’organisation des plateaux techniques, PFMP et liens entreprises.', cat: 'RH' },
      { sigle: 'RBDE', full: 'Responsable du Bureau Des Entreprises', def: 'Acteur dédié en lycée professionnel au développement des partenariats économiques, PFMP et insertion professionnelle.', cat: 'Pilotage' },
      { sigle: 'PPRE', full: 'Programme Personnalisé de Réussite Éducative', def: 'Plan pédagogique ciblé et temporaire pour un élève rencontrant des difficultés d’apprentissage (sans avis médical requis).', cat: 'Inclusion' },
      { sigle: 'PAP', full: 'Plan d’Accompagnement Personnalisé', def: 'Aménagements pédagogiques pour trouble durable des apprentissages (ex. DYS), validé après avis du médecin scolaire, sans MDPH.', cat: 'Inclusion' },
      { sigle: 'PAI', full: 'Projet d’Accueil Individualisé', def: 'Protocole médical pour élève souffrant d’une pathologie chronique, allergie ou intolérance nécessitant soins/aménagements.', cat: 'Inclusion' },
      { sigle: 'PPS', full: 'Projet Personnalisé de Scolarisation', def: 'Document élaboré par la MDPH (CDAPH) pour un élève en situation de handicap (peut inclure AESH, ULIS, matériel adapté).', cat: 'Inclusion' },
      { sigle: 'EBEP', full: 'Élèves à Besoins Éducatifs Particuliers', def: 'Ensemble des élèves nécessitant des adaptations pédagogiques ou éducatives (handicap, DYS, allophones UPE2A, EHP, fragilité sociale).', cat: 'Inclusion' },
      { sigle: 'PIAL / PAS', full: 'Pôle Inclusif d’Accompagnement Localisé / Pôle d’Appui à la Scolarité', def: 'Organisation territoriale de proximité coordonnant l’accompagnement humain (AESH) et les réponses aux besoins des élèves.', cat: 'Inclusion' },
      { sigle: 'pHARe', full: 'Programme de lutte contre le harcèlement à l’école', def: 'Plan national obligatoire (équipe ressource, ambassadeurs, 10h annuelles, protocole de prise en charge, 3018).', cat: 'Sécurité' },
      { sigle: 'PPMS', full: 'Plan Particulier de Mise en Sûreté (unifié)', def: 'Plan unique de gestion de crise couvrant risques majeurs et attentat-intrusion (circulaire juin 2023, min. 2 exercices/an).', cat: 'Sécurité' },
      { sigle: 'DUERP', full: 'Document Unique d’Évaluation des Risques Professionnels', def: 'Inventaire obligatoire des risques professionnels (physiques et RPS) dans l’EPLE, mis à jour annuellement avec plan de prévention.', cat: 'Sécurité' },
      { sigle: 'EAVR', full: 'Équipe Académique Valeurs de la République', def: 'Équipe pluridisciplinaire d’appui aux établissements face aux atteintes à la laïcité et aux valeurs républicaines.', cat: 'Sécurité' },
      { sigle: 'IP / CRIP', full: 'Information Préoccupante / Cellule de Recueil des IP', def: 'Signalement adressé au Conseil départemental lorsqu’un mineur est en danger ou risque de l’être (distinct de l’Art. 40 CPP pour crime/délit).', cat: 'Droit' },
      { sigle: 'CEE', full: 'Conseil d’Évaluation de l’École', def: 'Instance indépendante pilotant le cadre national d’auto-évaluation et d’évaluation externe des établissements scolaires.', cat: 'Pilotage' },
      { sigle: 'IPS', full: 'Indice de Position Sociale', def: 'Indicateur synthétique construit par la DEPP mesurant le contexte socio-économique et culturel des familles d’un établissement.', cat: 'Pilotage' },
      { sigle: 'IVAL / IVAC', full: 'Indicateurs de Valeur Ajoutée des Lycées / Collèges', def: 'Outils comparant les résultats obtenus aux résultats attendus compte tenu du profil scolaire et social des élèves.', cat: 'Pilotage' },
      { sigle: 'GPDS', full: 'Groupe de Prévention du Décrochage Scolaire', def: 'Cellule interne à l’EPLE (CE, CPE, PsyEN, infirmière, enseignants) repérant et accompagnant les élèves à risque de décrochage.', cat: 'Pilotage' },
      { sigle: 'IH2EF', full: 'Institut des Hautes Études de l’Éducation et de la Formation', def: 'École nationale des cadres de l’Éducation nationale (formation initiale/continue, Film annuel, parcours M@gistère).', cat: 'Institution' }
    ],

    /* ----------------------------------------------------------------------
       5. ÉTUDES DE CAS CORRIGÉES (MISES EN SITUATION RÉALISTES)
       ---------------------------------------------------------------------- */
    caseStudies: [
      {
        id: 'cs1',
        cat: 'Laïcité & RH',
        badge: 'badge-rose',
        title: 'Port de tenue ostensible + menace de droit de retrait enseignant',
        situation: 'Un lundi matin, 4 élèves arrivent au portail en portant une tenue manifestant ostensiblement une appartenance religieuse (L.141-5-1). Deux enseignants exigent une exclusion immédiate sous peine d’exercer leur droit de retrait.',
        reflexes: [
          '1. Mise à l’abri relationnelle : recevoir les élèves individuellement dans un bureau calme avec un membre de direction / CPE (pas de scène au portail).',
          '2. Phase de dialogue réglementaire obligatoire (L.141-5-1 & Vademecum) : explication sereine de la loi, appel immédiat des représentants légaux ; si refus de retrait du signe, maintien en espace d’accueil éducatif sous surveillance le temps du dialogue, puis saisine du Conseil de discipline si persistance.',
          '3. Gestion des enseignants : les recevoir immédiatement, rappeler que le droit de retrait nécessite un danger grave et imminent pour la vie ou la santé (condition non réunie ici), assurer un soutien ferme et transparent sur la procédure engagée.',
          '4. Traçabilité & Hiérarchie : saisie dans l’application Faits Établissement, information du DASEN/Recteur et sollicitation éventuelle de l’EAVR.'
        ]
      },
      {
        id: 'cs2',
        cat: 'Droit Pénal & Protection',
        badge: 'badge-gold',
        title: 'Révélation de violences intrafamiliales graves par un élève de 4e',
        situation: 'À 15h30, un élève de 4e confie à l’infirmière scolaire subir des coups réguliers de son beau-père et présente des hématomes visibles. Il supplie de ne rien dire à sa famille.',
        reflexes: [
          '1. Ne JAMAIS mener d’enquête soi-même et ne JAMAIS prévenir la famille avant l’avis du Parquet (risque de représailles ou destruction de preuves).',
          '2. Signalement SANS DÉLAI au Procureur de la République au titre de l’article 40 du Code de procédure pénale (soupçon de délit/crime sur mineur) par écrit circonstancié + appel à la permanence du Parquet pour connaître la conduite immédiate (sortie de l’élève / placement / audition).',
          '3. Double information : transmission copie à la CRIP (protection de l’enfance) et information immédiate de l’autorité académique (DASEN / Recteur).',
          '4. Maintien de l’élève en sécurité à l’infirmerie / bureau jusqu’aux instructions du Parquet et soutien psychologique des personnels impliqués.'
        ]
      },
      {
        id: 'cs3',
        cat: 'Gouvernance & DHG',
        badge: 'badge-indigo',
        title: 'Rejet massif de la répartition de la DHG en Conseil d’Administration',
        situation: 'Lors du CA de février, la proposition de TRMD (répartition de la DHG) est rejetée à 16 voix contre, 5 pour et 3 abstentions, sur fond de tensions sur les groupes de besoins et le volume de HSA.',
        reflexes: [
          '1. Posture calme et démocratique : prendre acte du vote sans dramatisation ni confrontation ; consigner précisément les arguments et contre-propositions au procès-verbal.',
          '2. Respect strict de la procédure (R.421-9) : convoquer un nouveau Conseil d’Administration dans un délai de 10 jours (et consulter à nouveau si nécessaire le Conseil pédagogique / les équipes pour ajustements à enveloppe constante).',
          '3. Dialogue de gestion : informer le DASEN/Recteur des difficultés rencontrées et des marges éventuelles.',
          '4. Issue juridique : si le second CA rejette de nouveau le projet, le chef d’établissement arrête l’emploi de la DHG et le transmet à l’autorité académique, tout en veillant à apaiser le climat interne.'
        ]
      },
      {
        id: 'cs4',
        cat: 'Finances & M9-6',
        badge: 'badge-cyan',
        title: 'Demande d’achat urgent hors procédure par un enseignant de spécialité',
        situation: 'Un professeur achète directement pour 1 850 € de matériel informatique sur Internet avec sa carte bancaire personnelle sans bon de commande préalable et présente la facture pour remboursement immédiat.',
        reflexes: [
          '1. Rappel clair des règles de la comptabilité publique (M9-6 / GBCP / RGP) : seul l’ordonnateur (chef d’établissement) engage juridiquement l’EPLE via un bon de commande préalable dans Op@le sur crédits ouverts.',
          '2. Refus d’un paiement irrégulier (qui exposerait à une gestion de fait ou à une faute grave RGP) ; concertation immédiate avec le secrétaire général (adjoint gestionnaire) et l’agent comptable.',
          '3. Analyse d’une éventuelle régularisation exceptionnelle si le bien est d’intérêt avéré pour le service public (prise en charge inventaire + délibération/certificat administratif strictement encadré avec l’agent comptable) — ou refus motivé.',
          '4. Prévention : rappel écrit à l’ensemble des équipes de la procédure d’achat et des délais en début de trimestre.'
        ]
      },
      {
        id: 'cs5',
        cat: 'Climat Scolaire & pHARe',
        badge: 'badge-emerald',
        title: 'Cyberharcèlement massif sur un réseau social impliquant 6 élèves de 2nde',
        situation: 'Des captures d’écran montrant des moqueries répétées et un montage humiliant visant une élève de 2nde circulent sur un groupe WhatsApp. La mère de la victime menace de déposer plainte et d’alerter la presse locale.',
        reflexes: [
          '1. Réception immédiate de l’élève victime et de sa mère : écoute, protection physique et psychologique, recueil des preuves (captures), information sur le 3018 et le droit de déposer plainte.',
          '2. Activation immédiate du protocole pHARe (équipe ressource formée) : entretiens individuels distincts avec les élèves mis en cause et témoins, rappel ferme que des faits commis hors temps scolaire ayant un impact sur la vie de l’établissement relèvent de la compétence disciplinaire de l’EPLE.',
          '3. Mesures graduées : saisie du conseil de discipline (avec mesure conservatoire si nécessaire), signalement Art. 40 CPP si faits délictuels caractérisés (Loi 2022-299), information du Recteur / cellule communication académique.',
          '4. Action préventive collective : intervention sur la citoyenneté numérique et le cyberharcèlement sur la classe et le niveau.'
        ]
      },
      {
        id: 'cs6',
        cat: 'Collectivité & Sécurité',
        badge: 'badge-blue',
        title: 'Alerte sécurité incendie défaillante & conflit avec les agents ATTEE',
        situation: 'Lors d’un exercice d’évacuation, l’alarme incendie d’un bâtiment ne sonne pas dans 4 salles. L’agent de maintenance de la collectivité refuse d’intervenir en évoquant un ordre contradictoire de son supérieur au Département.',
        reflexes: [
          '1. Mesure conservatoire de sécurité immédiate : fermeture des 4 salles ou mise en place d’une procédure palliativedocumentée (corne de brume / surveillance) tant que la sécurité incendie n’est pas rétablie — responsabilité directe du CE (R.421-10).',
          '2. Saisine écrite urgente du Département (propriétaire des locaux, L.213-2) et information du DASEN + maire (commission de sécurité) avec consignation au registre de sécurité.',
          '3. Gestion RH constructive (L.421-23) : ne pas engager un rapport de force direct avec l’agent ATTEE ; contacter son responsable hiérarchique départemental pour clarifier l’articulation autorité fonctionnelle / hiérarchique dans le cadre de la convention.',
          '4. Retour d’expérience (RETEX) et nouvel exercice programmé après levée de la non-conformité.'
        ]
      }
    ],

    /* ----------------------------------------------------------------------
       6. FLASHCARDS 3D (24 CARTES COMPLÈTES)
       ---------------------------------------------------------------------- */
    flashcards: [
      { cat: 'EPLE • Contrôle légalité', q: 'Quels sont les délais exécutoires des actes du CA transmis via DEM’ACT ?', hint: 'Non budgétaires vs budgétaires', a: '15 jours après réception par l’autorité académique pour les actes non budgétaires (conventions, fonctionnement) ; 30 jours après la dernière réception (autorité académique + collectivité) pour les actes budgétaires.', ref: 'Code éduc. L.421-14 & R.421-54' },
      { cat: 'Finances • M9-6', q: 'En quoi consiste la séparation ordonnateur / agent comptable en EPLE ?', hint: 'Chef d’établissement vs Agent comptable', a: 'Le Chef d’établissement (ordonnateur) constate les droits, engage, liquide et ordonnance recettes/dépenses. L’Agent comptable contrôle la régularité, recouvre, paie et garde les fonds. Fonctions strictement incompatibles.', ref: 'Décret GBCP 2012 • M9-6' },
      { cat: 'Droit Pénal', q: 'Quelle obligation impose l’article 40 alinéa 2 du Code de procédure pénale ?', hint: 'Crime ou délit connu dans les fonctions', a: 'Tout fonctionnaire ayant connaissance d’un crime ou d’un délit dans l’exercice de ses fonctions doit en aviser SANS DÉLAI le Procureur de la République et lui transmettre tous renseignements utiles (et informer sa hiérarchie).', ref: 'Art. 40 CPP' },
      { cat: 'Laïcité', q: 'Quelle procédure suivre face à un signe ou une tenue religieuse ostensible (Loi 2004) ?', hint: 'Dialogue avant sanction', a: '1) Phase de dialogue pédagogique obligatoire avec l’élève et la famille ; 2) Si refus persistant : saisine du Conseil de discipline (seul habilité à exclure définitivement) ; 3) Signalement Faits Établissement & appui EAVR.', ref: 'Code éduc. L.141-5-1 • Vademecum' },
      { cat: 'Discipline', q: 'Quelles sanctions le chef d’établissement peut-il prononcer SEUL ?', hint: 'Durée max d’exclusion', a: 'Avertissement, blâme, mesure de responsabilisation (max 20h), exclusion temporaire de la classe (max 8j) ou de l’établissement/service annexe (max 8j), avec ou sans sursis. Seul le Conseil de discipline prononce l’exclusion définitive.', ref: 'Code éduc. R.511-13 & R.511-14' },
      { cat: 'Discipline', q: 'Quelle est la nature juridique de la mesure conservatoire ?', hint: 'En attente du conseil de discipline', a: 'Ce n’est PAS une sanction : elle interdit l’accès de l’EPLE à l’élève en cas de nécessité dans l’attente du conseil de discipline (convocation min. 5 jours ouvrables ou 2 jours en délai raccourci). Continuité pédagogique obligatoire.', ref: 'Code éduc. D.511-33' },
      { cat: 'Inclusion', q: 'Distinguez précisément PPRE, PAP, PAI et PPS.', hint: '4 acronymes clés EBEP', a: 'PPRE : difficultés scolaires (pédagogique). PAP : trouble durable des apprentissages (ex. DYS, avis médecin scolaire, sans MDPH). PAI : santé/allergie. PPS : handicap reconnu par la MDPH (CDAPH, AESH/ULIS).', ref: 'Code éduc. L.112-1 & D.311-13' },
      { cat: 'Sécurité', q: 'Qu’apporte le PPMS unifié (circulaire de juin 2023) ?', hint: 'Fusion & exercices annuels', a: 'Il fusionne les anciens PPMS « Risques majeurs » et « Attentat-Intrusion » en un document unique opérationnel (fiches réflexes : confiner / évacuer / s’échapper-s’enfermer) et impose au moins 2 exercices par an.', ref: 'Circulaire MEN 8 juin 2023' },
      { cat: 'Climat Scolaire', q: 'Quels sont les piliers du programme pHARe ?', hint: 'Lutte contre le harcèlement', a: 'Équipe ressource formée (méthode de préoccupation partagée), élèves ambassadeurs, 10h d’apprentissage annuel, association des parents, questionnaire national annuel et numéro 3018.', ref: 'Programme pHARe • Loi 2022-299' },
      { cat: 'Collectivités', q: 'Quelle autorité le CE exerce-t-il sur les agents ATTEE ?', hint: 'Hiérarchique vs fonctionnelle', a: 'Autorité FONCTIONNELLE (organisation quotidienne du travail, horaires, sécurité dans l’EPLE). La collectivité (Département ou Région) conserve l’autorité HIÉRARCHIQUE (statut, carrière, rémunération, discipline).', ref: 'Code éduc. L.421-23' },
      { cat: 'Instances', q: 'Quel est le rôle du Conseil pédagogique en EPLE ?', hint: 'Obligatoire et consultatif', a: 'Instance obligatoire présidée par le CE réunissant des enseignants de chaque discipline/niveau et le CPE : favorise la concertation, prépare la partie pédagogique du Projet d’établissement et donne un avis sur la DHG.', ref: 'Code éduc. L.421-5 & R.421-41-1' },
      { cat: 'RH • Statut', q: 'Qu’est-ce que la protection fonctionnelle d’un agent public ?', hint: 'CGFP L.134-1', a: 'Obligation pour l’administration de protéger ses agents victimes de menaces, violences, outrages, diffamations ou harcèlement dans leurs fonctions, et de réparer le préjudice. Le CE accompagne la demande auprès du Rectorat.', ref: 'CGFP L.134-1 à L.134-12' },
      { cat: 'Finances • RGP', q: 'Quel changement majeur introduit la RGP (2023) pour les chefs d’établissement ?', hint: 'Ordonnance 2022-408', a: 'Ordonnateurs et comptables relèvent désormais d’un régime juridictionnel unifié devant la Cour des comptes. Est sanctionnée la FAUTE GRAVE aux règles d’exécution ayant causé un préjudice financier significatif.', ref: 'Ordonnance n°2022-408' },
      { cat: 'Pilotage • DHG', q: 'Que faire si le CA rejette la répartition de la DHG (TRMD) ?', hint: 'Délai de 10 jours', a: 'Le CE convoque un nouveau CA dans un délai de 10 jours. En cas de second rejet, le chef d’établissement arrête l’emploi de la DHG et le transmet à l’autorité académique.', ref: 'Code éduc. R.421-9' },
      { cat: 'Droit Admin', q: 'Quelles sont les 4 conditions de validité d’une délégation de signature en EPLE ?', hint: 'Adjoint / Secrétaire général', a: 'Elle doit être ÉCRITE, NOMINATIVE, PRÉCISE (champ délimité) et PUBLIÉE (affichage/transmission). Le délégant reste responsable et peut toujours signer lui-même.', ref: 'Code éduc. R.421-13' },
      { cat: 'Gouvernance', q: 'Quelle est la composition tripartite du Conseil d’Administration ?', hint: '24 ou 30 membres', a: 'Trois tiers égaux : 1/3 administration + collectivité + personnalités qualifiées ; 1/3 représentants élus des personnels ; 1/3 représentants élus des parents d’élèves et des élèves (24 membres en collège < 600 élèves, sinon 30).', ref: 'Code éduc. R.421-14 à R.421-17' },
      { cat: 'RH • Droit retrait', q: 'À quelle condition stricte un agent peut-il exercer son droit de retrait ?', hint: 'Danger grave et imminent', a: 'L’agent doit avoir un motif raisonnable de penser que sa situation de travail présente un DANGER GRAVE ET IMMINENT pour sa vie ou sa santé (ou une défectuosité des systèmes de protection), et alerter immédiatement l’autorité.', ref: 'Décret n°82-453 Art. 5-6' },
      { cat: 'Protection Enfance', q: 'Quelle est la différence entre Information Préoccupante (IP) et Signalement Art. 40 ?', hint: 'CRIP vs Procureur', a: 'L’IP est transmise à la CRIP (Département) lorsqu’un mineur est en danger ou risque de l’être (évaluation sociale). L’Art. 40 CPP est adressé SANS DÉLAI au Procureur en cas de soupçon de crime/délit ou danger grave immédiat.', ref: 'CASF L.226-2-1 • Art. 40 CPP' },
      { cat: 'Responsabilité', q: 'Que prévoit l’article L.911-4 du Code de l’éducation en cas de dommage subi par un élève ?', hint: 'Substitution de responsabilité', a: 'La responsabilité civile de l’État est substituée à celle des membres de l’enseignement public (y compris chefs d’établissement) en cas de faute de service, sauf faute personnelle détachable.', ref: 'Code éduc. L.911-4' },
      { cat: 'Évaluation', q: 'Quelles sont les deux grandes phases de la démarche d’évaluation des EPLE (CEE) ?', hint: 'Interne puis externe', a: '1) L’auto-évaluation pilotée par l’établissement avec toute la communauté (4 domaines : apprentissages, bien-être, acteurs/stratégie, environnement) ; 2) L’évaluation externe par une équipe plurielle aboutissant à un rapport.', ref: 'Cadre national CEE' },
      { cat: 'Calendrier 2027', q: 'Quelles sont les 3 dates clés de la session PERDIR 2027 ?', hint: 'Janvier & Mars 2027', a: '1) Mercredi 13 janvier 2027 (9h–14h) : Note de synthèse concours interne (et 9h–13h connaissances 3e concours) ; 2) Jeudi 14 janvier 2027 (9h–13h) : Note 3e concours ; 3) 1er mars 2027 : date limite dépôt dossier RAEP sur Cyclades.', ref: 'Calendrier officiel MEN 2027' },
      { cat: 'Concours • Note 5h', q: 'Quelle est la répartition optimale du temps sur les 5h00 de Note de synthèse ?', hint: '5 phases clés', a: '20 min décryptage commande → 70 min lecture & matrice juridique → 30 min plan détaillé (2 parties / 4 sous-parties) → 2h30 rédaction fluide → 30 min relecture finale, orthographe et explicitation des sigles.', ref: 'Rapports de jury PERDIR' },
      { cat: 'Voie Pro', q: 'Quels sont les rôles respectifs du DDFPT et du RBDE en lycée professionnel ?', hint: 'Plateaux techniques vs Entreprises', a: 'Le DDFPT pilote l’organisation pédagogique des enseignements pro/techno, équipements et sécurité des ateliers. Le RBDE (Bureau des entreprises) développe les liens économiques, PFMP, taxe d’apprentissage et insertion.', ref: 'Réforme lycée professionnel' },
      { cat: 'Oral • Admission', q: 'Qu’évalue prioritairement le jury lors de l’entretien oral d’admission ?', hint: 'Au-delà des connaissances', a: 'La capacité à changer de posture (passer d’enseignant/CPE à cadre dirigeant), l’incarnation des valeurs de la République, la loyauté institutionnelle, l’intelligence relationnelle et la capacité de décision sous pression.', ref: 'Rapports de jury PERDIR' }
    ],

    /* ----------------------------------------------------------------------
       7. QCM COMPLET DE 20 QUESTIONS CHRONOMÉTRÉES
       ---------------------------------------------------------------------- */
    quiz: [
      { cat: 'Concours', q: 'Pour le concours interne PERDIR 2027, l’épreuve d’admissibilité du 13 janvier 2027 dure :', opts: ['3 heures', '4 heures', '5 heures (9h00–14h00)', '6 heures'], correct: 2, exp: 'Le concours interne comporte une note de synthèse de 5 heures (coef. 1), programmée le mercredi 13 janvier 2027 de 9h00 à 14h00.' },
      { cat: 'Gouvernance', q: 'En cas de partage égal des voix au Conseil d’Administration d’un EPLE :', opts: ['La délibération est automatiquement rejetée', 'La voix du chef d’établissement président est prépondérante', 'Le vote est reporté de 15 jours', 'La collectivité tranche'], correct: 1, exp: 'Article R.421-14 : le chef d’établissement préside le CA et dispose d’une voix prépondérante en cas de partage égal (hors scrutin secret).' },
      { cat: 'Discipline', q: 'Quelle est la durée maximale d’une exclusion temporaire prononcée par le chef d’établissement seul ?', opts: ['3 jours', '5 jours', '8 jours', '15 jours'], correct: 2, exp: 'Article R.511-13 : le chef d’établissement peut prononcer une exclusion temporaire de la classe ou de l’établissement jusqu’à 8 jours maximum.' },
      { cat: 'Finances', q: 'Un acte budgétaire voté en CA devient exécutoire (en l’absence d’opposition) après :', opts: ['5 jours', '15 jours', '30 jours', '60 jours'], correct: 2, exp: 'Délai de 30 jours après la dernière réception par l’autorité académique et la collectivité territoriale (15 jours pour les actes non budgétaires).' },
      { cat: 'Collectivités', q: 'Vis-à-vis des agents ATTEE d’un lycée, le proviseur exerce :', opts: ['L’autorité hiérarchique complète', 'L’autorité fonctionnelle (organisation quotidienne du service)', 'Aucune autorité', 'Le pouvoir de notation salariale'], correct: 1, exp: 'Article L.421-23 : la Région (lycée) ou le Département (collège) exerce l’autorité hiérarchique ; le chef d’établissement exerce l’autorité fonctionnelle.' },
      { cat: 'Inclusion', q: 'Un élève dyslexique sans dossier MDPH relève prioritairement d’un :', opts: ['PPS', 'PAP', 'PAI', 'PPMS'], correct: 1, exp: 'Le PAP (Plan d’Accompagnement Personnalisé) répond aux troubles durables des apprentissages après avis du médecin scolaire, sans saisine MDPH.' },
      { cat: 'Droit Pénal', q: 'Face à une révélation crédible de faits délictuels subis par un élève, le CE doit :', opts: ['Convoquer d’abord la famille pour vérifier', 'Effectuer un signalement sans délai au Procureur (Art. 40 CPP) et informer sa hiérarchie', 'Attendre le conseil de classe', 'Garder le secret absolu'], correct: 1, exp: 'L’article 40 CPP oblige à saisir sans délai le Procureur de la République sans mener d’enquête personnelle.' },
      { cat: 'Finances', q: 'Quelle instruction budgétaire et comptable régit les EPLE ?', opts: ['M14', 'M57', 'M9-6', 'M4'], correct: 2, exp: 'Les EPLE appliquent l’instruction codificatrice M9-6 (avec le progiciel Op@le).' },
      { cat: 'Pilotage', q: 'En cas de rejet de la DHG (TRMD) par le CA, dans quel délai le CE convoque-t-il un nouveau CA ?', opts: ['48 heures', '5 jours', '10 jours', '30 jours'], correct: 2, exp: 'Article R.421-9 : nouveau CA dans un délai de 10 jours ; en cas de second rejet, le CE arrête l’emploi de la dotation.' },
      { cat: 'Instances', q: 'Quelle instance est présidée par le CE et obligatoirement consultée sur la partie pédagogique du projet d’établissement ?', opts: ['La commission des marchés', 'Le Conseil pédagogique', 'Le CVL seul', 'La commission d’appel'], correct: 1, exp: 'Article L.421-5 : le Conseil pédagogique est obligatoire, présidé par le CE, et prépare la partie pédagogique du projet d’établissement.' },
      { cat: 'Concours', q: 'Quelle est la date limite de dépôt du dossier de présentation sur Cyclades pour les admissibles 2027 ?', opts: ['25 janvier 2027', '15 février 2027', '1er mars 2027', '15 avril 2027'], correct: 2, exp: 'Le calendrier ministériel 2027 fixe la limite de dépôt sur Cyclades au 1er mars 2027.' },
      { cat: 'Sécurité', q: 'Combien d’exercices annuels minimum impose le PPMS unifié (circulaire juin 2023) ?', opts: ['1 exercice tous les 2 ans', '1 exercice par an', '2 exercices par an (dont attentat-intrusion)', '6 exercices par an'], correct: 2, exp: 'Le PPMS unifié impose au moins 2 exercices par année scolaire (risques majeurs et attentat-intrusion) suivis de RETEX.' },
      { cat: 'Laïcité', q: 'Avant de saisir le conseil de discipline pour port d’un signe religieux ostensible (L.141-5-1), le CE doit obligatoirement :', opts: ['Prononcer une exclusion de 8 jours', 'Engager une phase de dialogue avec l’élève et sa famille', 'Faire voter le Conseil pédagogique', 'Saisir le tribunal administratif'], correct: 1, exp: 'La loi du 15 mars 2004 impose un dialogue préalable avec l’élève (et ses représentants légaux) avant toute procédure disciplinaire.' },
      { cat: 'Finances', q: 'Depuis la réforme RGP (Ord. 2022-408), devant quelle juridiction un ordonnateur peut-il être poursuivi pour faute grave ?', opts: ['Le conseil de prud’hommes', 'La chambre du contentieux de la Cour des comptes', 'Le tribunal de commerce', 'Le recteur seul'], correct: 1, exp: 'La réforme RGP unifie le régime des ordonnateurs et comptables devant la chambre du contentieux de la Cour des comptes.' },
      { cat: 'Discipline', q: 'La mesure conservatoire prise dans l’attente d’un conseil de discipline :', opts: ['Est inscrite comme sanction au dossier de l’élève', 'N’est pas une sanction et impose d’assurer la continuité pédagogique', 'Peut durer 3 mois sans convocation', 'Est votée par le CVL'], correct: 1, exp: 'Article D.511-33 : la mesure conservatoire n’a pas le caractère d’une sanction ; la scolarité/continuité pédagogique doit être assurée.' },
      { cat: 'RH', q: 'Le droit de retrait d’un agent public suppose :', opts: ['Un simple désaccord pédagogique', 'Un motif raisonnable de croire à un danger grave et imminent pour sa vie ou sa santé', 'Un préavis de 5 jours ouvrés', 'L’accord du CA'], correct: 1, exp: 'Décret n°82-453 (art. 5-6) : seul un danger grave et imminent pour la vie ou la santé justifie le droit de retrait.' },
      { cat: 'Gouvernance', q: 'Un collège de 480 élèves dispose d’un Conseil d’Administration composé de :', opts: ['18 membres', '24 membres', '30 membres', '36 membres'], correct: 1, exp: 'Un collège de moins de 600 élèves (sans SEGPA) comporte 24 membres au CA (30 membres à partir de 600 élèves ou en lycée).' },
      { cat: 'Droit', q: 'Pour être juridiquement valide, une délégation de signature du CE à son adjoint doit être :', opts: ['Orale et annoncée en salle des professeurs', 'Écrite, nominative, précise et publiée', 'Approuvée par décret ministériel', 'Signée par les parents élus'], correct: 1, exp: 'Article R.421-13 : la délégation de signature doit être écrite, nominative, précise quant aux actes délégués et publiée.' },
      { cat: 'Pilotage', q: 'Que mesure l’IPS (Indice de Position Sociale) publié par la DEPP ?', opts: ['Le taux de réussite au baccalauréat', 'Le contexte socio-économique et culturel des familles d’un établissement', 'Le budget par élève de la région', 'Le taux d’absentéisme enseignant'], correct: 1, exp: 'L’IPS résume les conditions socio-économiques et culturelles des familles des élèves accueillis afin de contextualiser le pilotage et les IVAL/IVAC.' },
      { cat: 'Concours', q: 'Dans une note de synthèse PERDIR, la meilleure pratique consiste à :', opts: ['Résumer chaque document du dossier dans l’ordre (Doc 1, Doc 2...)', 'Croiser les pièces du dossier dans un plan apparent en 2 parties orienté pilotage opérationnel', 'Ignorer les textes juridiques pour privilégier des réflexions personnelles', 'Utiliser un maximum de sigles non explicités pour gagner de la place'], correct: 1, exp: 'Les rapports de jury valorisent systématiquement l’exploitation croisée des pièces dans un plan apparent en 2 parties, avec sigles explicités et propositions réalistes.' }
    ],

    /* ----------------------------------------------------------------------
       8. ORAL D’ADMISSION & DOSSIER RAEP (POUR LE 1ER MARS 2027)
       ---------------------------------------------------------------------- */
    oralChecklist: [
      { id: 'o1', title: 'Rédiger un CV orienté responsabilités & pilotage', detail: 'Mettre en valeur coordination de projets, tutorat, participation aux instances (CA, Conseil pédagogique), partenariats.' },
      { id: 'o2', title: 'Structurer la lettre de motivation autour du changement de posture', detail: 'Expliquer pourquoi passer du métier actuel à la direction d’EPLE (vision systémique, service public, goût du collectif).' },
      { id: 'o3', title: 'Préparer son exposé initial chronométré (strictement calibré)', detail: 'Fil rouge clair, concret, sans lecture monotone, ouvrant des perches maîtrisées pour le dialogue avec le jury.' },
      { id: 'o4', title: 'Anticiper les 15 questions classiques de posture managériale', detail: 'Premiers jours en poste, gestion d’un refus enseignant, relation avec l’adjoint/SG/CPE, autorité vs autoritarisme, équilibre vie pro.' },
      { id: 'o5', title: 'Vérifier et déposer le dossier complet sur Cyclades avant le 1er mars 2027', detail: 'Format PDF propre, relecture orthographique zéro faute, dépôt anticipé 48h avant la clôture.' }
    ],

    /* ----------------------------------------------------------------------
       9. SPRINT 21 JOURS (23 DÉC. 2026 → 13 JANV. 2027)
       ---------------------------------------------------------------------- */
    sprintWeeks: [
      {
        week: 'Semaine 1 (23 → 29 déc. 2026)',
        badge: 'badge-blue',
        goal: 'Fondations EPLE, Méthode 5h & 1re Copie Blanche',
        days: [
          { id: 's1', txt: 'J1 (23 déc.) : Lire les rapports de jury 2025 & 2026 + calibrer la méthode 5h.' },
          { id: 's2', txt: 'J2 (24 déc.) : Bloc 1 (Chaîne institutionnelle, École inclusive PPRE/PAP/PAI/PPS).' },
          { id: 's3', txt: 'J3 (25 déc.) : Session légère — 12 Flashcards 3D + Film annuel IH2EF.' },
          { id: 's4', txt: 'J4 (26 déc.) : Bloc 2 (Instances EPLE : CA, CP, Conseil pédagogique, CESCE, DHG).' },
          { id: 's5', txt: 'J5 (27 déc.) : Bloc 3 (Budget M9-6, Op@le, séparation ordonnateur/comptable, RGP).' },
          { id: 's6', txt: 'J6 (28 déc.) : Note de synthèse blanche n°1 (5h00 — Annale 2025).' },
          { id: 's7', txt: 'J7 (29 déc.) : Autocorrection avec le Coach IA Gemini (mode Correcteur).' }
        ]
      },
      {
        week: 'Semaine 2 (30 déc. → 5 janv. 2027)',
        badge: 'badge-indigo',
        goal: 'Management RH, Laïcité, Sécurité & 2e Copie Blanche',
        days: [
          { id: 's8', txt: 'J8 (30 déc.) : Bloc 5 (Laïcité Loi 2004, pHARe, PPMS unifié, discipline R.511-13).' },
          { id: 's9', txt: 'J9 (31 déc.) : Bloc 4 (Statut CGFP, protection fonctionnelle, droit de retrait, RPS).' },
          { id: 's10', txt: 'J10 (1er janv.) : Session douce — QCM 20 questions + 2 études de cas corrigées.' },
          { id: 's11', txt: 'J11 (2 janv.) : Collectivités territoriales (ATTEE L.421-23), DDFPT, RBDE & voie pro.' },
          { id: 's12', txt: 'J12 (3 janv.) : Bloc 6 (Hiérarchie normes, DEM’ACT 15j/30j, Art. 40 CPP, RGPD).' },
          { id: 's13', txt: 'J13 (4 janv.) : Note de synthèse blanche n°2 (5h00 — Annale 2026).' },
          { id: 's14', txt: 'J14 (5 janv.) : Débriefing copie n°2 + vérification des 36 sigles du Glossaire.' }
        ]
      },
      {
        week: 'Semaine 3 (6 → 13 janv. 2027)',
        badge: 'badge-gold',
        goal: 'Affûtage final, Annale n°3 & Jour J !',
        days: [
          { id: 's15', txt: 'J15 (6 janv.) : Veille BOEN / circulaires 2025–2026 + auto-évaluation CEE.' },
          { id: 's16', txt: 'J16 (7 janv.) : Note de synthèse blanche n°3 (9h–14h exactes — Annale 2023).' },
          { id: 's17', txt: 'J17 (8 janv.) : Fiches réflexes d’une page sur vos 3 points les plus fragiles.' },
          { id: 's18', txt: 'J18 (9 janv.) : 3 plans détaillés rapides (1h15 chacun sur annales 2020–2022).' },
          { id: 's19', txt: 'J19 (10 janv.) : 24 Flashcards 3D à 100 % + QCM final chronométré (objectif 18/20).' },
          { id: 's20', txt: 'J20 (11–12 janv.) : Convocation Cyclades, pièce d’identité, montre, stylos — repos !' },
          { id: 's21', txt: 'J21 (13 janv. 2027 • 09h00) : JOUR J — Épreuve d’admissibilité PERDIR !' }
        ]
      }
    ]
  };

  global.PERDIR_DATA = PERDIR_DATA;
})(window);
