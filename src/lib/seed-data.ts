import type { AnnaleItem, CourseItem, QuizQuestion } from './types';

interface RawCourseSeed {
  id: string;
  title: string;
  subject: string;
  folder: string;
  summary: string;
  source_doc_name: string;
  source_doc_url: string;
  audio1_transcript: string[];
  audio2_transcript: string[];
  problematique: string;
  notions: string[];
  key_facts: { q: string; a: string; d1: string; d2: string; d3: string; exp: string }[];
}

const CORE_PERDIR_QUESTIONS: QuizQuestion[] = [
  { q: 'Quelle est la durée de la note de synthèse au concours interne PERDIR (13 janvier 2027) ?', options: ['5 heures (9h00–14h00)', '3 heures', '4 heures', '6 heures'], correct: 0, explanation: 'L’épreuve écrite d’admissibilité du concours interne dure 5 heures (coef. 1).' },
  { q: 'Quelle assemblée est seule habilitée à voter le budget et le règlement intérieur en EPLE ?', options: ['Le Conseil d’administration (CA)', 'Le Conseil pédagogique', 'Le CESCE', 'La Commission permanente'], correct: 0, explanation: 'Le CA est la seule instance délibérative de l’EPLE (art. L.421-4, R.421-20).' },
  { q: 'Quel est le délai exécutoire d’un acte budgétaire transmis via DEM’ACT ?', options: ['30 jours', '5 jours', '15 jours', '60 jours'], correct: 0, explanation: '30 jours pour les actes budgétaires contre 15 jours pour les actes non budgétaires (L.421-14).' },
  { q: 'Quelle est la limite légale de l’action du chef d’établissement sur la notation des élèves ?', options: ['La liberté pédagogique du professeur (art. L.912-1-1)', 'Le vote du CVL', 'L’accord du maire', 'Le contrôle budgétaire M9-6'], correct: 0, explanation: 'Le chef d’établissement ne modifie jamais une note ; il impulse une politique d’évaluation partagée.' },
  { q: 'Quelle instruction budgétaire et comptable régit les EPLE ?', options: ['L’instruction M9-6', 'L’instruction M14', 'L’instruction M57', 'L’instruction M4'], correct: 0, explanation: 'Les EPLE relèvent de l’instruction codificatrice M9-6 et du progiciel Op@le.' },
  { q: 'Quelle autorité le chef d’établissement exerce-t-il sur les agents territoriaux ATTEE ?', options: ['L’autorité fonctionnelle (art. L.421-23)', 'L’autorité hiérarchique et salariale', 'Aucune autorité', 'Le pouvoir de révocation'], correct: 0, explanation: 'La collectivité détient l’autorité hiérarchique ; le CE exerce l’autorité fonctionnelle quotidienne.' },
  { q: 'Quelle obligation impose l’article 40 du Code de procédure pénale ?', options: ['Aviser sans délai le Procureur de tout crime ou délit', 'Convoquer le CA sous 10 jours', 'Réunir le conseil de classe', 'Publier le règlement intérieur'], correct: 0, explanation: 'Tout fonctionnaire ayant connaissance d’un crime ou délit doit en informer sans délai le Procureur.' },
  { q: 'Quelle est la durée maximale d’une exclusion temporaire prononcée par le chef d’établissement seul ?', options: ['8 jours (art. R.511-13)', '3 jours', '15 jours', '1 mois'], correct: 0, explanation: 'Seul le conseil de discipline peut prononcer une exclusion définitive.' },
  { q: 'Quelle est la nature juridique de la mesure conservatoire (D.511-33) ?', options: ['Ce n’est pas une sanction et la continuité pédagogique reste due', 'Une sanction inscrite au dossier', 'Une exclusion définitive', 'Un avis du CVL'], correct: 0, explanation: 'Elle interdit provisoirement l’accès dans l’attente du conseil de discipline sans être une sanction.' },
  { q: 'Combien d’exercices PPMS annuels minimum sont obligatoires (distincts de l’incendie) ?', options: ['Au moins 2 par an (un menace + un risques majeurs)', '1 tous les deux ans', '1 seul par an', '6 par an'], correct: 0, explanation: 'Le PPMS unifié (circulaire 8 juin 2023) impose au moins 2 exercices par an suivis de RETEX.' },
  { q: 'Que sanctionne la réforme RGP (ordonnance du 23 mars 2022) devant la Cour des comptes ?', options: ['La faute grave d’un gestionnaire public causant un préjudice financier significatif', 'Une erreur pédagogique', 'Un retard de conseil de classe', 'Un vote négatif en CA'], correct: 0, explanation: 'La RGP unifie la responsabilité des ordonnateurs et des comptables depuis 2023.' },
  { q: 'Quelle est la composition du Conseil d’administration d’un lycée ou collège ≥ 600 élèves ?', options: ['30 membres en trois tiers égaux', '14 membres', '18 membres', '42 membres'], correct: 0, explanation: '30 membres (ou 24 en collège < 600 élèves sans SEGPA), présidé par le chef d’établissement.' },
  { q: 'En cas de rejet de la répartition de la DHG par le CA, quel délai s’applique pour un nouveau CA ?', options: ['10 jours (art. R.421-9)', '48 heures', '30 jours', '3 mois'], correct: 0, explanation: 'Après un second rejet sous 10 jours, le chef d’établissement arrête l’emploi de la DHG.' },
  { q: 'Quel dispositif correspond à un trouble durable des apprentissages (ex. dyslexie) sans MDPH ?', options: ['Le PAP (Plan d’Accompagnement Personnalisé)', 'Le PPS', 'Le PAI', 'Le PPMS'], correct: 0, explanation: 'Le PAP est mis en place après avis du médecin scolaire, sans reconnaissance MDPH (contrairement au PPS).' },
  { q: 'Quelle instance prépare la partie pédagogique du projet d’établissement (art. L.421-5) ?', options: ['Le Conseil pédagogique', 'La commission des marchés', 'Le bureau des entreprises', 'La commission des fonds sociaux'], correct: 0, explanation: 'Présidé par le CE, le Conseil pédagogique favorise la concertation et prépare le projet pédagogique.' },
  { q: 'Quelles sont les 4 conditions de validité d’une délégation de signature (R.421-13) ?', options: ['Écrite, nominative, précise et publiée', 'Orale et tacite', 'Votée à bulletin secret en CA', 'Approuvée par décret ministériel'], correct: 0, explanation: 'Le délégant conserve toujours sa responsabilité et sa capacité à signer.' },
  { q: 'Que mesure l’IPS (Indice de Position Sociale) publié par la DEPP ?', options: ['Le profil socio-économique et culturel moyen des familles', 'Le taux de réussite au DNB', 'Le budget annuel de l’EPLE', 'Le taux d’encadrement AED'], correct: 0, explanation: 'L’IPS contextualise les indicateurs et son écart-type mesure la mixité sociale interne.' },
  { q: 'À quoi correspond la valeur ajoutée d’un établissement (IVAL / IVAC) ?', options: ['Résultat constaté moins résultat attendu pour des élèves comparables', 'Résultat brut multiplié par l’IPS', 'Moyenne des notes de contrôle continu', 'Nombre de mentions Très Bien'], correct: 0, explanation: 'La valeur ajoutée isole l’effet propre de l’établissement indépendamment du profil initial des élèves.' },
  { q: 'Quel est le poids du contrôle continu au DNB depuis la session 2026 et au baccalauréat ?', options: ['40 % contrôle continu et 60 % épreuves finales', '50 % / 50 %', '20 % / 80 %', '100 % contrôle continu'], correct: 0, explanation: 'L’arrêté du 10 avril 2025 aligne le DNB 2026 sur 40 % contrôle continu / 60 % épreuves terminales.' },
  { q: 'Avant de saisir le conseil de discipline pour signe religieux ostensible (L.141-5-1), le CE doit :', options: ['Engager une phase de dialogue pédagogique avec l’élève et sa famille', 'Exclure définitivement sur-le-champ', 'Faire voter le conseil pédagogique', 'Saisir la collectivité'], correct: 0, explanation: 'La loi du 15 mars 2004 rend obligatoire la phase préalable de dialogue éducatif.' },
  { q: 'Quelle condition stricte justifie l’exercice du droit de retrait d’un agent public ?', options: ['Un danger grave et imminent pour sa vie ou sa santé', 'Un désaccord sur l’emploi du temps', 'Un préavis de 5 jours', 'L’accord du conseil d’administration'], correct: 0, explanation: 'Décret n°82-453 art. 5-6 : motif raisonnable de danger grave et imminent.' },
  { q: 'Dans le protocole santé mentale (circulaire 29 juin 2026), qui réalise l’évaluation clinique ?', options: ['Uniquement les personnels sociaux et de santé (médecin, infirmier, PsyEN, AS)', 'Le chef d’établissement seul', 'Le conseil de classe', 'Les délégués élèves'], correct: 0, explanation: 'Tout le monde repère et alerte, mais seuls les personnels santé-social évaluent.' },
  { q: 'Quelle est la date limite de dépôt du dossier de présentation sur Cyclades pour la session 2027 ?', options: ['1er mars 2027', '15 janvier 2027', '10 février 2027', '1er mai 2027'], correct: 0, explanation: 'Les candidats admissibles déposent CV et lettre de motivation sur Cyclades au plus tard le 1er mars 2027.' },
  { q: 'Quel est l’objectif principal de la Méthode de la Préoccupation Partagée (MPP) dans pHARe ?', options: ['Traiter sans blâme les intimidations modérées via des entretiens courts sur 15 jours', 'Remplacer définitivement le conseil de discipline en cas de crime', 'Classer les établissements selon leur climat', 'Évaluer les professeurs'], correct: 0, explanation: 'En cas de harcèlement grave ou persistant, la procédure disciplinaire et l’Art. 40 s’appliquent.' },
  { q: 'Combien de séances annuelles obligatoires impose le programme EVARS (BO février 2025) ?', options: ['Au moins 3 séances par an et par niveau', '1 séance tous les 2 ans', '10 séances par trimestre', 'Aucune séance obligatoire au lycée'], correct: 0, explanation: 'Le chef d’établissement est garant de la mise en œuvre des 3 séances annuelles pour 100 % des élèves.' },
  { q: 'Quelle est la périodicité de l’évaluation des établissements pilotée par le CEE ?', options: ['Tous les 5 ans (auto-évaluation puis évaluation externe)', 'Tous les ans', 'Tous les 10 ans', 'Uniquement sur demande des parents'], correct: 0, explanation: 'La circulaire du 1er juillet 2024 aligne évaluation, projet d’établissement et contrat d’objectifs sur 5 ans.' },
  { q: 'Quelle est la différence entre Information Préoccupante (IP) et signalement Article 40 CPP ?', options: ['IP à la CRIP pour mineur en danger ; Art. 40 au Procureur pour crime/délit ou danger grave immédiat', 'Les deux sont adressés au maire', 'L’IP remplace toujours l’article 40', 'Aucune différence'], correct: 0, explanation: 'En cas de soupçon d’infraction pénale, le signalement au Procureur est immédiat et sans enquête interne.' },
  { q: 'Quel principe protège un agent public victime de menaces ou violences dans ses fonctions ?', options: ['La protection fonctionnelle (CGFP art. L.134-1)', 'La délégation de signature', 'Le droit de réserve', 'La marge d’autonomie'], correct: 0, explanation: 'Le chef d’établissement accompagne l’agent dans sa demande auprès du rectorat.' },
  { q: 'Depuis le décret du 1er juillet 2025, la saisine du conseil de discipline est obligatoire en cas de :', options: ['Port d’arme blanche (en plus de violence physique sur un personnel)', 'Simple oubli de carnet de correspondance', 'Retard répété en cours', 'Note insuffisante au brevet blanc'], correct: 0, explanation: 'Le décret n°2025-609 impose aussi d’informer l’élève de son droit de garder le silence.' },
  { q: 'Dans une note de synthèse PERDIR de 5 heures, quelle pratique est la plus valorisée par le jury ?', options: ['Croiser les documents du dossier dans un plan apparent en 2 parties orienté pilotage opérationnel', 'Résumer chaque document dans l’ordre (Doc 1, Doc 2...)', 'Rédiger une dissertation théorique hors dossier', 'Multiplier les sigles sans les expliciter'], correct: 0, explanation: 'Le jury évalue la posture de cadre de l’État, la rigueur juridique et le réalisme opérationnel.' },
];

function buildQuiz30(seed: RawCourseSeed): QuizQuestion[] {
  const specific: QuizQuestion[] = seed.key_facts.map((f) => ({
    q: f.q,
    options: [f.a, f.d1, f.d2, f.d3],
    correct: 0,
    explanation: f.exp,
  }));

  const pool = [...specific, ...CORE_PERDIR_QUESTIONS];
  // Guarantee exactly 30 questions with deterministic option rotation so correct answer isn't always index 0
  return pool.slice(0, 30).map((item, idx) => {
    const shift = idx % 4;
    const rotated = [0, 1, 2, 3].map((k) => item.options[(k + shift) % 4]) as [string, string, string, string];
    const newCorrect = (item.correct - shift + 4) % 4;
    return {
      q: item.q,
      options: rotated,
      correct: newCorrect,
      explanation: item.explanation,
    };
  });
}

function hydrateCourse(seed: RawCourseSeed): CourseItem {
  return {
    id: seed.id,
    title: seed.title,
    subject: seed.subject,
    folder: seed.folder,
    summary: seed.summary,
    source_doc_name: seed.source_doc_name,
    source_doc_url: seed.source_doc_url,
    audio1_url: null,
    audio1_duration_sec: Math.max(180, seed.audio1_transcript.join(' ').split(' ').length * 0.42 | 0),
    audio1_transcript: seed.audio1_transcript,
    audio2_url: null,
    audio2_duration_sec: Math.max(150, seed.audio2_transcript.join(' ').split(' ').length * 0.44 | 0),
    audio2_transcript: seed.audio2_transcript,
    fiche_dev_construit: {
      problematique: seed.problematique,
      introduction: `Au cœur des responsabilités du personnel de direction, « ${seed.title} » engage directement la réussite des élèves et la sécurité juridique de l’EPLE. Face à la problématique — ${seed.problematique} — il convient d’établir un diagnostic rigoureux inscrit dans le cadre réglementaire (I) avant de déployer une stratégie managériale concertée et évaluable (II).`,
      parties: [
        {
          titre: 'I. Diagnostic contextualisé et cadre réglementaire de référence',
          arguments: [
            seed.audio1_transcript[1] || seed.summary,
            seed.audio1_transcript[2] || 'Ancrage dans le Code de l’éducation, les circulaires actualisées 2025–2026 et les données DEPP/ARCHIPEL.',
          ],
          transition: 'Ce cadre posé et partagé avec la communauté éducative, le chef d’établissement doit désormais traduire ces constats en leviers de pilotage concrets.',
        },
        {
          titre: 'II. Pilotage opérationnel, mobilisation des instances et évaluation des effets',
          arguments: [
            seed.audio2_transcript[1] || 'Animation concertée des instances (Conseil pédagogique, CESCE, Commission permanente, Conseil d’administration).',
            seed.audio2_transcript[2] || 'Déclinaison territoriale (collège, LGT, LP ; urbain, rural, REP+) et suivi par tableau de bord d’indicateurs de processus, résultats et perception.',
          ],
          transition: 'Cette démarche pluriannuelle s’inscrit ainsi durablement dans le projet d’établissement et le contrat d’objectifs.',
        },
      ],
      conclusion: `Piloter « ${seed.title} » exige une posture de cadre de l’État alliant loyauté institutionnelle, dialogue humain et rigueur d’évaluation. En liant sens collectif, cadre juridique sûr et indicateurs partagés, l’EPLE fait progresser chaque élève dans la durée.`,
      notions_indispensables: seed.notions,
    },
    quiz_questions: buildQuiz30(seed),
    is_published: true,
  };
}

const RAW_SEEDS: RawCourseSeed[] = [
  {
    id: 'indicateurs-de-pilotage',
    title: 'Les indicateurs de pilotage d’un établissement scolaire',
    subject: 'Pilotage & Données',
    folder: 'Pilotage & Instances (DOCX)',
    summary: 'IPS, IVAL, IVAC, InserJeunes, ARCHIPEL, 5 familles d’indicateurs et méthode d’analyse en 6 questions.',
    source_doc_name: 'Cours indicateurs de pilotage.docx',
    source_doc_url: '/docs/cours-indicateurs-de-pilotage.docx',
    problematique: 'Comment faire des indicateurs chiffrés un levier de dialogue et de pilotage pédagogique sans tomber dans le classement ni les effets pervers ?',
    notions: ['IPS & écart-type', 'IVAL / IVAC', 'Valeur ajoutée', 'InserJeunes', 'ARCHIPEL', 'Taux d’accès 2de-bac'],
    audio1_transcript: [
      'Lecture intégrale structurée : Cours sur les indicateurs de pilotage d’un établissement scolaire, à jour au 23 décembre 2026.',
      'Principe fondamental : un indicateur n’est jamais un verdict, c’est une question posée à l’équipe. Les indicateurs se répartissent en cinq familles : contexte (IPS, éloignement), moyens (DHG, H/E, E/D), processus (Devoirs faits, remplacement), résultats (examens, évaluations nationales, valeur ajoutée) et perception (enquêtes de climat, questionnaires CEE).',
      'La distinction clé oppose indicateur brut et indicateur en valeur ajoutée (constaté moins attendu). En 2025, près de 60 pour cent des collèges REP+ se situent dans le quart supérieur de la valeur ajoutée IVAC.',
      'Les IVAL croisent taux de réussite, taux d’accès de la seconde au bac et taux de mentions. InserJeunes mesure en voie professionnelle poursuite d’études, interruptions et valeur ajoutée sur l’emploi à 6–24 mois.',
      'Méthode d’analyse en six verbes : Mesurer, Comparer sur 3 à 5 ans, Contextualiser, Croiser, Interpréter et Agir, tout en évitant petits effectifs, année isolée et moyennes masquant les écarts.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : maîtriser les indicateurs de pilotage devant un jury PERDIR.',
      'Point clé : ne jamais lire un taux de réussite seul. Un lycée à 99 pour cent de réussite mais à moins 8 points de valeur ajoutée sur le taux d’accès seconde-bac pratique une sélection ou des réorientations qu’il faut interroger.',
      'Définitions simples : l’IPS situe le profil social moyen, son écart-type mesure la mixité interne (ne pas sur-interpréter un écart inférieur ou égal à 3 points). ARCHIPEL remplace APAE comme tableau de bord de référence.',
      'Articulation logique : un tableau de bord efficace reste court (15 indicateurs maximum), équilibré entre les 5 familles et relié au contrat d’objectifs quinquennal.'
    ],
    key_facts: [
      { q: 'Selon le cours, quelle formule résume la méthode d’analyse d’un indicateur en 6 temps ?', a: 'Mesurer – Comparer – Contextualiser – Croiser – Interpréter – Agir', d1: 'Classer – Sanctionner – Publier – Noter – Archiver – Fermer', d2: 'Compter – Moyenner – Afficher – Imposer – Voter – Clore', d3: 'Collecter – Isoler – Juger – Comparer – Exclure – Archiver', exp: 'Les 6 temps permettent de passer du chiffre brut au levier d’action partagé.' },
      { q: 'Dans les IVAC 2025 publiés en avril 2026, quelle proportion de collèges REP+ figure dans le quart supérieur de valeur ajoutée ?', a: 'Près de 60 % des collèges REP+', d1: 'Moins de 5 %', d2: 'Exactement 15 %', d3: 'Aucun collège REP+', exp: 'La valeur ajoutée révèle l’efficacité réelle d’équipes travaillant avec des publics fragiles.' },
      { q: 'Quel outil national a remplacé APAE à la rentrée 2023 pour consulter les tableaux de bord EPLE ?', a: 'ARCHIPEL', d1: 'Op@le', d2: 'Cyclades', d3: 'Sivis', exp: 'ARCHIPEL centralise IPS, résultats, parcours, évaluations nationales et comparaisons.' }
    ]
  },
  {
    id: 'tableau-instances-eple',
    title: 'Tableau récapitulatif des instances d’un EPLE',
    subject: 'Gouvernance EPLE',
    folder: 'Pilotage & Instances (DOCX)',
    summary: 'Présidence, composition, missions, délais de convocation et textes de toutes les instances d’un collège ou lycée.',
    source_doc_name: 'Tableau recapitulatif des instances.docx',
    source_doc_url: '/docs/tableau-recapitulatif-des-instances.docx',
    problematique: 'Comment faire vivre la démocratie scolaire et la chaîne décisionnelle de l’EPLE dans le respect strict des compétences de chaque instance ?',
    notions: ['CA (24/30 membres)', 'Commission permanente', 'Conseil pédagogique', 'Conseil de discipline', 'CESCE', 'CVC / CVL'],
    audio1_transcript: [
      'Lecture structurée : Tableau récapitulatif des instances d’un collège ou d’un lycée EPLE.',
      'Chaîne institutionnelle : conseils d’enseignement, puis conseil pédagogique, puis commission permanente, puis Conseil d’administration — seule assemblée qui décide, présidée par le chef d’établissement.',
      'Le CA compte 30 membres en trois tiers (24 en collège de moins de 600 élèves sans SEGPA), convoqué au moins 3 fois par an avec documents 10 jours avant (1 jour en urgence). La Commission permanente (12 membres) instruit obligatoirement les questions d’autonomie pédagogique.',
      'Le Conseil de discipline (14 membres) prononce seul l’exclusion définitive ; sa saisine est obligatoire pour violence physique sur personnel ou port d’arme blanche (décret 1er juillet 2025).',
      'S’y ajoutent le conseil pédagogique, les conseils de classe, le conseil école-collège co-présidé avec l’IEN, le CVL/CVC, la commission éducative, le CESCE, la CHS, la commission des fonds sociaux, la cellule de veille GPDS et les ESS.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : orchestrer les instances sans jamais confondre leurs compétences juridiques.',
      'Point clé : le conseil pédagogique propose, la commission permanente instruit, le CA adopte (budget, DHG, projet, règlement intérieur) mais ne vote ni les notes ni le projet d’évaluation.',
      'Délégation interdite : le CA ne peut jamais déléguer à la commission permanente le budget ni les principes d’autonomie pédagogique et éducative.',
      'Articulation annuelle : installation en octobre, budget en novembre-décembre, DHG en janvier-février, compte financier au printemps, règlement intérieur et bilans en juin.'
    ],
    key_facts: [
      { q: 'Quel est le délai réglementaire d’envoi de la convocation et des documents avant un CA ordinaire ?', a: 'Au moins 10 jours avant (1 jour en cas d’urgence)', d1: '24 heures en permanence', d2: '30 jours minimum', d3: '2 mois avant', exp: 'Un envoi tardif fragilise la légalité des délibérations du Conseil d’administration.' },
      { q: 'Combien de membres composent le Conseil de discipline d’un EPLE ?', a: '14 membres', d1: '6 membres', d2: '24 membres', d3: '30 membres', exp: 'Chef d’établissement, adjoint, gestionnaire, CPE, 5 personnels et 5 usagers.' }
    ]
  },
  {
    id: 'climat-scolaire-dossier',
    title: 'Climat scolaire — Dossier complet du chef d’établissement',
    subject: 'Climat & Vie scolaire',
    folder: 'Explications Complètes (PDF)',
    summary: 'Les 7 facteurs (Debarbieux), ELCS, justice scolaire, Portable en pause 2025-2026 et décret arme blanche 2025-609.',
    source_doc_name: "Climat scolaire — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/climat-scolaire-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment construire un climat scolaire serein conciliant autorité, justice éducative et cohésion de toute la communauté ?',
    notions: ['7 facteurs Debarbieux', 'ELCS', 'Justice scolaire', 'Portable en pause', 'Décret 2025-609', 'CESCE'],
    audio1_transcript: [
      'Lecture du dossier complet Climat scolaire, à jour au 23 décembre 2026.',
      'Le climat scolaire recouvre la qualité de vie pour élèves, personnels et familles. On agit simultanément sur les 7 facteurs d’Éric Debarbieux : stratégies d’équipe, pédagogie, qualité de vie, coéducation, partenariats, justice scolaire et prévention des violences.',
      'Chiffres DEPP : 91 % des lycéens se sentent bien (78 % en sécurité aux abords, 60 % stressés par les examens) ; 92 % des personnels se sentent respectés par les élèves mais 53 % ont subi une atteinte verbale ou psychique en 2025.',
      'Textes récents : décret du 1er juillet 2025 (saisine obligatoire du conseil de discipline pour port d’arme blanche + droit de garder le silence), Portable en pause généralisé au collège en 2025-2026 et étendu au lycée à la rentrée 2026, pause des ENT le soir et le week-end.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : dépasser la fausse opposition entre autorité et bienveillance grâce à la justice scolaire perçue.',
      'Un règlement plus sévère sans cohérence d’équipe ni accompagnement au retour d’exclusion dégrade le climat. Le chef d’établissement mesure (ELCS, cartographie), fédère en CESCE et CVC/CVL, et sécurise avec justice.',
      'Déclinaisons : accueil des 6e au collège, démocratie lycéenne et stress en LGT, valorisation et sécurité ateliers en LP ; abords et CLSPD en urbain, transports en rural.'
    ],
    key_facts: [
      { q: 'Combien de facteurs structurent la démarche nationale sur le climat scolaire (Debarbieux / Éduscol) ?', a: '7 facteurs complémentaires', d1: '2 facteurs (discipline et caméras)', d2: '3 facteurs', d3: '12 facteurs', exp: 'Stratégies d’équipe, pédagogie, qualité de vie, coéducation, partenariats, justice scolaire, prévention.' },
      { q: 'Que prévoit la circulaire du 10 juillet 2025 sur le numérique raisonné ?', a: 'Une pause des ENT le soir et le week-end', d1: 'La suppression des ENT', d2: 'L’autorisation libre du téléphone', d3: 'La fin des carnets papier', exp: 'Elle complète Portable en pause pour protéger le repos des élèves et des personnels.' }
    ]
  },
  {
    id: 'evaluation-apprentissages-dossier',
    title: 'L’évaluation au service des apprentissages — Dossier complet',
    subject: 'Pédagogie & Évaluation',
    folder: 'Explications Complètes (PDF)',
    summary: 'Note de service LGT 25 août 2025 (coef. 0), DNB 2026 (40/60), évaluations nationales, CCF et liberté pédagogique.',
    source_doc_name: "L'évaluation au service des apprentissages — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/l-evaluation-au-service-des-apprentissages-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment garantir l’équité du contrôle continu (40 % bac et DNB) tout en préservant l’évaluation formative et la liberté pédagogique ?',
    notions: ['Diagnostique / Formatif / Sommatif', 'Coefficient 0', 'NS 25 août 2025', 'DNB 2026 (40/60)', 'Art. L.912-1-1', 'CCF'],
    audio1_transcript: [
      'Lecture du dossier complet L’évaluation au service des apprentissages.',
      'Trois fonctions distinctes : diagnostique, formative (droit à l’erreur) et sommative/certificative. Au lycée GT, la note de service du 25 août 2025 impose un projet d’évaluation révisé chaque année avant la Toussaint, introduit le coefficient zéro et encadre absences, remplacements (EA) et fraude incluant l’IA.',
      'Au collège, le DNB 2026 repose sur 40 % contrôle continu (moyenne des moyennes annuelles de 3e) et 60 % épreuves finales, avec obtention à 10/20 (fin des 800 points) et mention TB félicitations au-delà de 18/20.',
      'Le chef d’établissement garantit la représentativité des moyennes sans jamais noter lui-même (liberté pédagogique L.912-1-1).'
    ],
    audio2_transcript: [
      'Analyse pédagogique : piloter une culture commune d’évaluation sans heurter les enseignants.',
      'Leviers efficaces : demi-journée banalisée de révision du projet en LGT ou charte concertée au collège, corrections croisées anonymes, FIL avec l’EAFC et les IA-IPR, agenda partagé des devoirs sur l’ENT.',
      'Phrase clé : « Je ne note pas les élèves : je garantis des règles du jeu claires, communes et justes ».'
    ],
    key_facts: [
      { q: 'Quelle nouveauté majeure introduit la note de service LGT du 25 août 2025 pour protéger le formatif ?', a: 'Les évaluations à coefficient 0 n’entrant pas dans la moyenne', d1: 'La suppression de toute note chiffrée', d2: 'La notation directe par le proviseur', d3: 'Le contrôle continu à 80 %', exp: 'Les notes coef. 0 apparaissent sur le relevé sans pénaliser la moyenne certificative.' }
    ]
  },
  {
    id: 'evaluation-etablissements-dossier',
    title: 'L’évaluation des établissements (CEE) — Dossier complet',
    subject: 'Pilotage & Qualité',
    folder: 'Explications Complètes (PDF)',
    summary: 'Cycle 5 ans, 4 domaines et 12 points d’entrée (fév. 2026), EOS, circulaire 1er juillet 2024 et contrat tripartite.',
    source_doc_name: "L'évaluation des établissements — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/l-evaluation-des-etablissements-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment faire de l’évaluation quinquennale un levier d’autonomie et de projet collectif plutôt qu’un exercice bureaucratique ?',
    notions: ['CEE (loi 2019)', '4 domaines / 12 points d’entrée', 'Auto-évaluation', 'Évaluation externe', 'Plateforme EOS', 'Circulaire 1er juillet 2024'],
    audio1_transcript: [
      'Lecture du dossier complet sur l’évaluation des établissements (CEE).',
      'Instituée par la loi de 2019, elle concerne 100 % des collèges et lycées tous les 5 ans : auto-évaluation collective (rapport 15–20 pages sur EOS) puis visite de 3 à 4 évaluateurs externes indépendants (pré-rapport sous 30 jours, 15 jours d’observations).',
      'Le cadre mis à jour en février 2026 s’appuie sur 4 domaines et 12 points d’entrée lus au prisme de l’équité. Depuis la circulaire du 1er juillet 2024, l’évaluation fonde directement projet d’établissement, contrat d’objectifs tripartite et lettre de mission.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : rassurer dès la pré-rentrée en rappelant la charte de déontologie (ni inspection individuelle, ni palmarès).',
      'Le CEE relève que les indicateurs figurent dans 80 % des rapports mais servent encore trop peu à la réflexion stratégique : transformez le rapport en 3 ou 4 axes prioritaires suivis chaque année au CA.'
    ],
    key_facts: [
      { q: 'Quelle circulaire aligne évaluation d’établissement, projet d’établissement et contrat d’objectifs sur 5 ans ?', a: 'La circulaire du 1er juillet 2024', d1: 'La loi de 1905', d2: 'La circulaire du 8 juin 2023', d3: 'Le décret PPCR', exp: 'Un document unique à deux volets et un contrat tripartite avec la collectivité sont recommandés.' }
    ]
  },
  {
    id: 'gestion-de-crise-dossier',
    title: 'La gestion de crise — Dossier complet du chef d’établissement',
    subject: 'Sécurité & Crise',
    folder: 'Explications Complètes (PDF)',
    summary: 'Les 3 temps (Avant / Pendant / Après), R.421-10, PPMS unifié (juin 2023), cellule de crise, CUMP et RETEX.',
    source_doc_name: "La gestion de crise — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/la-gestion-de-crise-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment anticiper, conduire et réparer une crise grave en protégeant la communauté éducative et la continuité du service public ?',
    notions: ['Art. R.421-10', 'PPMS unifié', 'Cellule de crise', 'Main courante', 'Suppléance', 'RETEX / CUMP'],
    audio1_transcript: [
      'Lecture du dossier complet La gestion de crise en EPLE.',
      'L’article R.421-10 rend le chef d’établissement responsable de la sécurité des personnes et des biens et l’autorise à fermer l’accès ou suspendre les cours en cas de difficultés graves.',
      'La circulaire du 8 juin 2023 crée le PPMS unifié (risques majeurs + attentat-intrusion, obligatoire avant rentrée 2028) avec au moins 2 exercices annuels distincts de l’incendie.',
      'Trois temps impératifs : Avant (PPMS co-construit, suppléance écrite, kits), Pendant (Protéger → Secours 15/17/18/112/114 → DASEN → Cellule de crise + Main courante → Communication unique), Après (Cellule d’écoute / CUMP, protection fonctionnelle, Faits établissement, Art. 40, RETEX).'
    ],
    audio2_transcript: [
      'Analyse pédagogique : la crise se gagne avant qu’elle n’arrive, et se juge à l’ordre absolu des priorités.',
      'Ne jamais appeler le rectorat avant les secours, ne jamais fouiller soi-même les sacs (prérogative des forces de l’ordre sur réquisition du procureur), et toujours renvoyer les médias vers le service communication académique.'
    ],
    key_facts: [
      { q: 'Quel numéro d’urgence par SMS peut être utilisé en silence lors d’une intrusion ?', a: 'Le 114', d1: 'Le 3018', d2: 'Le 3919', d3: 'Le 119', exp: 'Le 114 permet d’alerter les secours par SMS sans parler.' }
    ]
  },
  {
    id: 'savoirs-fondamentaux-6e-dossier',
    title: 'Les savoirs fondamentaux en sixième — Dossier complet',
    subject: 'Pédagogie & Cycle 3',
    folder: 'Explications Complètes (PDF)',
    summary: 'Décret 10 mars 2026 (fin groupes obligatoires), accompagnement renforcé, fluence 128 mots/min, Devoirs faits et CEC.',
    source_doc_name: "Les savoirs fondamentaux en sixième — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/les-savoirs-fondamentaux-en-sixieme-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment consolider les savoirs fondamentaux en 6e dans un cadre réglementaire évolutif en assurant la continuité du cycle 3 ?',
    notions: ['Décret 2026-172 (10 mars 2026)', 'Accompagnement renforcé', 'Fluence 128 mots/min', 'Devoirs faits', 'Conseil école-collège'],
    audio1_transcript: [
      'Lecture du dossier complet Les savoirs fondamentaux en sixième.',
      'Après les groupes de besoins de 2024 et les nouveaux programmes de français et maths d’avril 2025, le décret n°2026-172 du 10 mars 2026 abroge l’obligation des groupes sur tout l’horaire et crée un accompagnement pédagogique renforcé flexible en 6e et 5e.',
      'Chiffres DEPP 2026 : fluence moyenne 128 mots/min, part d’élèves fragiles ramenée de 31,7 % en 2017 à 28,7 % en 2026, mais forts écarts REP+/hors EP et aucun effet mesuré des groupes figés en début de 4e.',
      'Quatre leviers : exploiter évaluations nationales et fluence avant la Toussaint, aligner les emplois du temps pour des groupes révisés chaque période, intégrer Devoirs faits et animer le Conseil école-collège.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : maîtriser la réforme du 10 mars 2026 est un avantage décisif au concours 2027.',
      'Insistez sur la flexibilité périodique des groupes, la transversalité de la lecture et du calcul dans toutes les disciplines et le suivi de cohorte jusqu’en 4e.'
    ],
    key_facts: [
      { q: 'Que change le décret n°2026-172 du 10 mars 2026 pour l’organisation de la 6e et de la 5e ?', a: 'Il supprime l’obligation des groupes sur tout l’horaire et crée un accompagnement pédagogique renforcé souple', d1: 'Il supprime Devoirs faits', d2: 'Il rend la 6e facultative', d3: 'Il supprime les évaluations nationales', exp: 'Les collèges retrouvent une souplesse d’organisation pédagogique adaptée aux besoins.' }
    ]
  },
  {
    id: 'mobilisation-personnels-dossier',
    title: 'Mobilisation des personnels — Dossier complet',
    subject: 'Management & RH',
    folder: 'Explications Complètes (PDF)',
    summary: 'Leadership distribué, enquête DEPP 2025 vécu au travail, IMP/Pacte, PPCR, QVT, DUERP et dialogue social.',
    source_doc_name: "Mobilisation des personnels — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/mobilisation-des-personnels-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment fédérer durablement l’ensemble des personnels de l’EPLE alors que les leviers hiérarchiques et financiers du chef d’établissement sont bornés ?',
    notions: ['Leadership distribué', 'Enquête DEPP 2025', 'IMP / Pacte / PPCR', 'DUERP & RPS', 'Protection fonctionnelle'],
    audio1_transcript: [
      'Lecture du dossier complet Mobilisation des personnels en EPLE.',
      'Enquête DEPP printemps 2025 : 92 % des personnels se sentent respectés par les élèves et 83 % bien sur leur lieu d’exercice, mais 88 % jugent leur métier non valorisé, 77 % les consignes inadaptées aux moyens et 40 % envisagent un changement sous 3 ans.',
      'Cinq leviers de mobilisation : sens et projet co-construit, organisation collective et délégation, reconnaissance transparente (IMP, Pacte, PPCR, valorisation symbolique), accompagnement et formation (FIL, tutorat des contractuels), et protection/QVT (DUERP, RPS, charte courriels, protection fonctionnelle).'
    ],
    audio2_transcript: [
      'Analyse pédagogique : un management public fondé sur le sens, l’équité et la reconnaissance de TOUS les métiers.',
      'Pensez systématiquement aux personnels précaires ou peu visibles (AED, AESH, contractuels, agents ATTEE) et ne réduisez jamais la mobilisation aux seules primes du Pacte.'
    ],
    key_facts: [
      { q: 'Dans l’enquête DEPP 2025 sur le vécu au travail, quelle part de personnels envisagent de changer de poste dans les 3 ans ?', a: '40 %', d1: '5 %', d2: '12 %', d3: '85 %', exp: 'Un indicateur fort qui souligne l’enjeu de QVT, de reconnaissance et d’accompagnement RH.' }
    ]
  },
  {
    id: 'perdir-colleges-en-progres-dossier',
    title: 'PERDIR 2027 & Démarche « Collèges en progrès » — Dossier complet',
    subject: 'Concours & Réformes',
    folder: 'Explications Complètes (PDF)',
    summary: 'Concours 2027 (stats 2026), double casquette EPLE, instructions déc. 2025 & août 2026 (756 collèges), CEC et bassin.',
    source_doc_name: 'Perdir et Collèges en progrès — dossier complet.pdf',
    source_doc_url: '/docs/perdir-et-colleges-en-progres-dossier-complet.pdf',
    problematique: 'Comment piloter la démarche « Collèges en progrès » sur trois ans à trois échelles (EPLE, écoles du secteur, bassin) sans dotation horaire dédiée ?',
    notions: ['756 collèges publics', 'BO 18 déc. 2025 & 25 août 2026', '4 principes', '4 demi-journées/an', 'Équipe ressource', 'CASF'],
    audio1_transcript: [
      'Lecture du dossier complet PERDIR 2027 et Collèges en progrès.',
      'Concours 2026 : 600 postes à l’interne (27,93 % de réussite, barre écrit 10,3), 45 en 3e voie (17,3 %). Session 2027 : écrit interne le 13 janvier 2027 (9h–14h), dossier Cyclades avant le 1er mars 2027.',
      'Collèges en progrès (instructions du 17 décembre 2025 et du 24 août 2026) concerne 756 collèges où ≥ 40 % des élèves ont moins de 8/20 en français et maths au DNB : 3 temps (diagnostic, feuille de route resserrée à 3 ans, suivi-ajustement), 4 principes (collégialité, cohérence, continuum, familles), 4 demi-journées collectives/an et équipe ressource académique non évaluative.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : maîtriser ce chantier ministériel tout neuf fait immédiatement la différence en janvier 2027.',
      'Présentez votre action à 3 échelles : dans le collège (analyse de copies DNB, co-intervention), avec les écoles (CEC, cycle 3) et dans le bassin (formations mutualisées, lien lycées).'
    ],
    key_facts: [
      { q: 'Combien de collèges publics sont concernés par la démarche nationale « Collèges en progrès » (2025-2028) ?', a: '756 collèges publics', d1: '120 collèges', d2: '2 500 collèges', d3: 'Tous les collèges de France', exp: 'Environ 15 % des collèges concentrant les plus grandes difficultés au DNB.' }
    ]
  },
  {
    id: 'phare-harcelement-dossier',
    title: 'pHARe et harcèlement scolaire — Dossier complet',
    subject: 'Climat & Protection',
    folder: 'Explications Complètes (PDF)',
    summary: 'Loi 2022-299, décret 16 août 2023, 5 piliers, label 3 niveaux, Méthode Préoccupation Partagée (MPP) et pic CAP.',
    source_doc_name: "pHARe et harcèlement scolaire — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/phare-et-harcelement-scolaire-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment articuler prévention universelle, méthode non blâmante (MPP) et fermeté disciplinaire/pénale contre le harcèlement et le cyberharcèlement ?',
    notions: ['3 critères harcèlement', 'Loi 2 mars 2022', 'Décret 16 août 2023', 'MPP (Anatol Pikas)', 'Label pHARe 3 niveaux', '3018'],
    audio1_transcript: [
      'Lecture du dossier complet pHARe et harcèlement scolaire.',
      'Trois critères définissent le harcèlement : répétition, rapport de force et isolement. Chiffres DEPP : 3 % écoliers, 4–5 % collégiens, 2–3 % lycéens, mais 6 % en lycée pro et jusqu’à 9 % en 2e-3e année de CAP.',
      'Cadre : loi du 2 mars 2022 (délit pénal), décret du 16 août 2023 (procédure disciplinaire systématique au second degré y compris contre un élève d’un autre établissement), équipe ressource ≥ 5 personnels, ≥ 10 ambassadeurs, 10h/an.',
      'Protocole : protection immédiate de la victime et information familles, puis MPP sur 15 jours si modéré, ou discipline + Faits établissement + Art. 40 + changement d’établissement de l’auteur si grave.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : toujours commencer par la protection immédiate de la victime et la journalisation.',
      'Point fort oral : souligner l’exposition majeure en CAP et l’intégration du harcèlement dans les conventions de PFMP avec les tuteurs en entreprise.'
    ],
    key_facts: [
      { q: 'Quelle filière présente la proportion la plus élevée d’élèves en situation de harcèlement dans les enquêtes DEPP 2024–2025 ?', a: 'Les classes de CAP (6 % en 2024, jusqu’à 9 % en 2025)', d1: 'La classe de terminale générale', d2: 'Les CPGE', d3: 'Les classes de CM1', exp: 'Le lycée professionnel et le CAP appellent une vigilance renforcée dès l’entrée en formation.' }
    ]
  },
  {
    id: 'sante-mentale-eleves-dossier',
    title: 'Santé mentale des élèves — Dossier complet',
    subject: 'Santé & Bien-être',
    folder: 'Explications Complètes (PDF)',
    summary: 'EnCLASS 2024, protocole obligatoire 2025, 2 personnels repères PSSM, circulaire coupe-file du 29 juin 2026.',
    source_doc_name: "Santé mentale des élèves — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/sante-mentale-des-eleves-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment organiser un circuit de repérage et d’orientation rapide vers le soin en respectant le secret médical et les prérogatives de chaque acteur ?',
    notions: ['Protocole santé mentale 2025', 'Circulaire 29 juin 2026', '3 niveaux / Coupe-file', '2 repères PSSM', 'ARS-Rectorat / PTSM', '3114 & 15'],
    audio1_transcript: [
      'Lecture du dossier complet Santé mentale des élèves.',
      'EnCLASS 2024 (publiée en juin 2026) : 20 % des lycéens ont eu des pensées suicidaires dans l’année et 15 % une tentative au cours de leur vie.',
      'Protocole obligatoire depuis 2025 avec 2 personnels repères PSSM par établissement, renforcé par la circulaire interministérielle du 29 juin 2026 : 3 niveaux de réponse, orientation prioritaire coupe-file et convention ARS-rectorat.',
      'Règle d’or : tout le monde repère et alerte, mais seuls médecin, infirmier, PsyEN et assistant social évaluent. Niveau 3 (crise vitale) : ne jamais laisser seul, appel au 15, famille et DASEN.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : affirmer clairement les frontières professionnelles — le chef d’établissement pilote, n’évalue pas cliniquement.',
      'Action territoriale : faire venir la MDA en permanence dans l’établissement, mobiliser le fonds social pour les trajets ruraux vers le soin et organiser le retour progressif post-hospitalisation.'
    ],
    key_facts: [
      { q: 'Dans la circulaire du 29 juin 2026, à quoi correspond une réponse de Niveau 2 en santé mentale ?', a: 'Souffrance psychique évaluée : courrier explicatif et demande d’orientation prioritaire « coupe-file » remis aux familles', d1: 'Appel immédiat au 15 pour urgence vitale', d2: 'Simple affichage dans le carnet', d3: 'Convocation du conseil de discipline', exp: 'Le Niveau 1 relève du suivi interne, le Niveau 2 du coupe-file soins, le Niveau 3 de l’appel au 15.' }
    ]
  },
  {
    id: 'egalite-filles-garcons-dossier',
    title: 'Égalité filles-garçons — Dossier complet',
    subject: 'Valeurs & Égalité',
    folder: 'Explications Complètes (PDF)',
    summary: 'Chiffres DEPP 2026, référent égalité, Label 5 leviers, programme EVARS (2025-2026), Plan Filles et maths (mai 2025).',
    source_doc_name: "Égalité filles-garçons — dossier du chef d'établissement.pdf",
    source_doc_url: '/docs/egalite-filles-garcons-dossier-du-chef-d-etablissement.pdf',
    problematique: 'Comment corriger l’orientation genrée, les inégalités de sécurité et les stéréotypes en mobilisant EVARS, le label et le plan Filles et maths ?',
    notions: ['Référent égalité', 'Label 3 niveaux / 5 leviers', 'EVARS (3 séances/an)', 'Plan Filles et maths (mai 2025)', 'Diagnostic sexué'],
    audio1_transcript: [
      'Lecture du dossier complet Égalité filles-garçons, à jour au 23 décembre 2026.',
      'DEPP 2026 : les filles réussissent mieux au DNB (89 % vs 83 %) et au bac (94 % vs 90 %), mais seulement 42 % gardent la spécialité maths en terminale, la voie pro reste très genrée (85 % garçons en production) et les filles se sentent moins en sécurité aux abords (71 % vs 79 %).',
      'Quatre outils majeurs : référent égalité obligatoire depuis 2018, Label en 3 niveaux et 5 leviers, programme EVARS obligatoire depuis 2025 (3 séances/an pour 100 % des élèves), et plan Filles et maths du 7 mai 2025 (+30 000 filles en spécialité maths d’ici 2030, cible intégrée aux objectifs des proviseurs).'
    ],
    audio2_transcript: [
      'Analyse pédagogique : couvrir systématiquement 3 dimensions — réussite et orientation (sans oublier les garçons), climat/violences sexistes et culture de l’égalité.',
      'Commencez toujours par un diagnostic chiffré ventilé par sexe (notes, spécialités, sanctions, occupation de la cour) avant de structurer votre plan sur les 5 leviers du label.'
    ],
    key_facts: [
      { q: 'Quel objectif fixe le plan national « Filles et maths » du 7 mai 2025 d’ici 2030 ?', a: '30 000 filles de plus en spécialité mathématiques (≈ 2 par lycée et par an)', d1: 'Supprimer les mathématiques en terminale', d2: 'Des classes non mixtes généralisées', d3: '1 000 filles supplémentaires seulement', exp: 'Cette cible est directement intégrée aux objectifs des chefs d’établissement.' }
    ]
  },
  /* --- 10 FICHES RÉCAP EXPRESS (PDF) --- */
  {
    id: 'fiche-recap-climat',
    title: 'Fiche récap — Le climat scolaire (2 pages)',
    subject: 'Climat & Vie scolaire',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : 7 facteurs, chiffres DEPP, instances, 3 horizons et phrase clé oral.',
    source_doc_name: 'Fiche recap climat scolaire.pdf',
    source_doc_url: '/docs/fiche-recap-climat-scolaire.pdf',
    problematique: 'Quels repères essentiels mobiliser en 2 minutes sur le climat scolaire le jour du concours ?',
    notions: ['7 facteurs', 'Décret 1er juillet 2025', 'Portable en pause', 'ELCS', 'Justice éducative'],
    audio1_transcript: [
      'Lecture express de la fiche récap Climat scolaire (2 pages).',
      'Cadre : 7 facteurs Debarbieux, décret du 1er juillet 2025 (arme blanche, droit de se taire), Portable en pause au collège et au lycée en 2026, pause ENT.',
      'Phrase clé : « Le climat scolaire ne se décrète pas, il se construit : je mesure, j’agis avec l’équipe sur tous les facteurs, et je tiens un cadre ferme mais juste ».'
    ],
    audio2_transcript: [
      'Analyse express : révisez cette fiche pour verrouiller les 4 pièges classiques (réduire à la discipline, confondre punition/sanction, oublier le retour après exclusion et les agents territoriaux).'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-egalite',
    title: 'Fiche récap — Égalité filles-garçons (2 pages)',
    subject: 'Valeurs & Égalité',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : DEPP 2026, 4 outils (Référent, Label, EVARS, Filles et maths) et phrase clé.',
    source_doc_name: 'Fiche recap egalite filles garcons.pdf',
    source_doc_url: '/docs/fiche-recap-egalite-filles-garcons.pdf',
    problematique: 'Comment synthétiser la politique d’égalité filles-garçons en EPLE à partir d’un diagnostic sexué ?',
    notions: ['DEPP 2026', 'Référent égalité', 'EVARS 3 séances', 'Label 5 leviers', 'Filles et maths'],
    audio1_transcript: [
      'Lecture express de la fiche récap Égalité filles-garçons.',
      '4 outils : référent égalité, label 3 niveaux en 5 leviers, EVARS 3 séances obligatoires, plan Filles et maths.',
      'Phrase clé : partir d’un diagnostic chiffré par sexe, agir sur les 5 leviers, garantir EVARS et Filles et maths sans oublier la réussite des garçons.'
    ],
    audio2_transcript: [
      'Analyse express : 1 minute pour citer les 4 outils, 30 secondes pour décliner en collège, LGT et LP (élève minoritaire en atelier/PFMP).'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-eval-etab',
    title: 'Fiche récap — L’évaluation des établissements (2 pages)',
    subject: 'Pilotage & Qualité',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : loi 2019, cadre CEE fév. 2026, circulaire juillet 2024, EOS et pièges.',
    source_doc_name: 'Fiche recap evaluation des etablissements.pdf',
    source_doc_url: '/docs/fiche-recap-evaluation-des-etablissements.pdf',
    problematique: 'Comment résumer le cycle quinquennal d’évaluation d’établissement et ses suites stratégiques ?',
    notions: ['Cycle 5 ans', '4 domaines / 12 points', 'EOS', 'Circulaire juillet 2024', 'Contrat tripartite'],
    audio1_transcript: [
      'Lecture express de la fiche récap Évaluation des établissements.',
      'Repères 5-4-12-30-15 : tous les 5 ans, 4 domaines, 12 points d’entrée, pré-rapport sous 30 jours, 15 jours d’observations.',
      'Phrase clé : l’évaluation est un miroir construit ensemble pour décider des priorités des cinq prochaines années.'
    ],
    audio2_transcript: [
      'Analyse express : rappelez que le CA reçoit le rapport mais ne le vote pas ; il adopte le projet d’établissement et approuve le contrat d’objectifs.'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-evaluation',
    title: 'Fiche récap — L’évaluation au service des apprentissages (2 pages)',
    subject: 'Pédagogie & Évaluation',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : NS 25 août 2025 (coef. 0), DNB 2026 (40/60), liberté pédagogique et phrase clé.',
    source_doc_name: 'Fiche recap evaluation.pdf',
    source_doc_url: '/docs/fiche-recap-evaluation.pdf',
    problematique: 'Quels repères juridiques et pédagogiques maîtriser sur l’évaluation en collège, LGT et LP ?',
    notions: ['NS 25 août 2025', 'Coef. 0', 'DNB 40/60', 'L.912-1-1', 'Commission harmonisation'],
    audio1_transcript: [
      'Lecture express de la fiche récap Évaluation au service des apprentissages.',
      'LGT : projet d’évaluation obligatoire + coef. 0. Collège : DNB 2026 en 40/60, fin des 800 points, mémento Éduscol. LP : CCF et PFMP.',
      'Phrase clé : je ne note pas les élèves, je garantis des règles du jeu claires, communes et justes.'
    ],
    audio2_transcript: [
      'Analyse express : évitez les 3 pièges majeurs (modifier une note, faire voter le projet au CA, confondre ancien DNB 800 pts et réforme 2026).'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-crise',
    title: 'Fiche récap — La gestion de crise (2 pages)',
    subject: 'Sécurité & Crise',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : R.421-10, PPMS unifié, cellule de crise, numéros 15/17/18/112/114.',
    source_doc_name: 'Fiche recap gestion de crise.pdf',
    source_doc_url: '/docs/fiche-recap-gestion-de-crise.pdf',
    problematique: 'Quelle séquence réflexe appliquer instantanément face à une crise en EPLE ?',
    notions: ['R.421-10', 'PPMS unifié', 'Avant/Pendant/Après', 'Main courante', '114 SMS'],
    audio1_transcript: [
      'Lecture express de la fiche récap Gestion de crise.',
      'Avant : PPMS co-construit, suppléance écrite, 2 exercices/an. Pendant : protéger, secours puis DASEN, cellule de crise, communication unique. Après : écoute, protection fonctionnelle, RETEX.',
      'Phrase clé : je protège d’abord, j’alerte ensuite, je décide et communique d’une seule voix.'
    ],
    audio2_transcript: [
      'Analyse express : mémorisez la chaîne de priorité vitale et les pièges (jamais rectorat avant secours, jamais fouille de sacs par le CE).'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-mobilisation',
    title: 'Fiche récap — Mobilisation des personnels (2 pages)',
    subject: 'Management & RH',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : DEPP 2025, 5 leviers RH, leadership distribué, DUERP et pièges.',
    source_doc_name: 'Fiche recap mobilisation des personnels.pdf',
    source_doc_url: '/docs/fiche-recap-mobilisation-des-personnels.pdf',
    problematique: 'Quels 5 leviers actionner pour mobiliser durablement tous les adultes d’un EPLE ?',
    notions: ['5 leviers RH', 'DEPP 2025', 'IMP / Pacte', 'DUERP / RPS', 'Dialogue social'],
    audio1_transcript: [
      'Lecture express de la fiche récap Mobilisation des personnels.',
      '5 leviers : Sens, Collectif, Reconnaissance, Formation/accompagnement, Protection et bien-être.',
      'Phrase clé : je ne mobilise pas par l’injonction mais par le sens, l’organisation et la reconnaissance.'
    ],
    audio2_transcript: [
      'Analyse express : n’oubliez jamais l’équipe de direction soudée, les non-enseignants (AED, AESH, agents) et la prévention des RPS.'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-colleges-progres',
    title: 'Fiche récap — PERDIR & Collèges en progrès (2 pages)',
    subject: 'Concours & Réformes',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : calendrier 2027, 756 collèges, 3 temps, 4 principes, liaison CEC et bassin.',
    source_doc_name: 'Fiche recap perdir Colleges en progres.pdf',
    source_doc_url: '/docs/fiche-recap-perdir-colleges-en-progres.pdf',
    problematique: 'Comment résumer le dispositif Collèges en progrès à 3 échelles (EPLE, écoles, bassin) ?',
    notions: ['756 collèges', '4 demi-journées/an', '4 principes', 'CEC L.401-4', 'Bassin'],
    audio1_transcript: [
      'Lecture express de la fiche récap PERDIR et Collèges en progrès.',
      '756 collèges publics sur 3 ans, 3 temps (diagnostic, feuille de route, suivi), 4 principes (collégialité, cohérence, continuum, familles), 4 demi-journées/an et équipe ressource.',
      'Phrase clé : agir à trois échelles — établissement, écoles du secteur et bassin.'
    ],
    audio2_transcript: [
      'Analyse express : reliez toujours Collèges en progrès aux copies du DNB, au Conseil école-collège et aux limites sur les moyens horaires.'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-phare',
    title: 'Fiche récap — pHARe et harcèlement scolaire (2 pages)',
    subject: 'Climat & Protection',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : loi 2022, décret août 2023, MPP vs discipline, label 3 niveaux, 3018.',
    source_doc_name: 'Fiche recap pHARe.pdf',
    source_doc_url: '/docs/fiche-recap-phare.pdf',
    problematique: 'Comment synthétiser la prévention et le protocole national pHARe en 4 étapes ?',
    notions: ['Loi 2022-299', 'Décret 2023-782', 'MPP 15 jours', 'Label 3 niveaux', '3018'],
    audio1_transcript: [
      'Lecture express de la fiche récap pHARe et harcèlement scolaire.',
      'Protocole en 4 temps : révélation, protection immédiate, voie MPP (modéré) ou voie disciplinaire + Art. 40 (grave), suivi et journalisation.',
      'Numéros clés : 3018, 119, 3114.'
    ],
    audio2_transcript: [
      'Analyse express : retenez le pic en CAP (6–9 %) et la possibilité de sanctionner un élève d’un autre établissement en cas de cyberharcèlement.'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-sante-mentale',
    title: 'Fiche récap — Santé mentale des élèves (2 pages)',
    subject: 'Santé & Bien-être',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : EnCLASS 2024, protocole 2025, circulaire coupe-file 29 juin 2026 et 3 niveaux.',
    source_doc_name: 'Fiche recap sante mentale.pdf',
    source_doc_url: '/docs/fiche-recap-sante-mentale.pdf',
    problematique: 'Comment présenter le circuit santé mentale en 5 étapes et 3 niveaux devant le jury ?',
    notions: ['5 étapes', '3 niveaux', 'Coupe-file juin 2026', '2 repères PSSM', '15 & 3114'],
    audio1_transcript: [
      'Lecture express de la fiche récap Santé mentale des élèves.',
      'Tout le monde repère et alerte ; seuls médecin, infirmier, PsyEN et assistant social évaluent. Niveau 1 suivi interne, Niveau 2 coupe-file soin, Niveau 3 appel au 15.',
      'Numéros à afficher : 15, 3114, 3018, 119, Fil Santé Jeunes.'
    ],
    audio2_transcript: [
      'Analyse express : montrez la complémentarité prévention CPS + repérage précoce + réseau territorial ARS/MDA/CLSM.'
    ],
    key_facts: []
  },
  {
    id: 'fiche-recap-savoirs-6e',
    title: 'Fiche récap — Les savoirs fondamentaux en 6e (2 pages)',
    subject: 'Pédagogie & Cycle 3',
    folder: 'Fiches Récap Express (PDF)',
    summary: 'Synthèse flash 2 pages : décret 10 mars 2026, accompagnement renforcé, fluence 128 mots/min et cycle 3.',
    source_doc_name: 'Fiche recap savoirs fondamentaux 6e.pdf',
    source_doc_url: '/docs/fiche-recap-savoirs-fondamentaux-6e.pdf',
    problematique: 'Quels repères actualisés citer sur la 6e et les savoirs fondamentaux depuis mars 2026 ?',
    notions: ['Décret 2026-172', 'Accompagnement renforcé', 'Fluence 128 mots/min', 'Devoirs faits', 'Cycle 3'],
    audio1_transcript: [
      'Lecture express de la fiche récap Savoirs fondamentaux en sixième.',
      'Décret du 10 mars 2026 : fin des groupes obligatoires sur tout l’horaire, accompagnement pédagogique renforcé flexible, Devoirs faits obligatoire.',
      'Phrase clé : ce qui compte n’est pas la forme du groupe mais la réponse révisée à chaque période.'
    ],
    audio2_transcript: [
      'Analyse express : retenez les chiffres clés (128 mots/min, 28,7 % élèves fragiles) et la transition des programmes 2025–2027.'
    ],
    key_facts: []
  },
  /* --- 3 DOCUMENTS COMPLÉMENTAIRES DÉTECTÉS SUR LA CLÉ USB D:\ --- */
  {
    id: 'synthese-juridique-eple',
    title: 'Synthèse juridique — Chef d’établissement & EPLE',
    subject: 'Droit & Responsabilités',
    folder: 'Documents Clé USB (D:)',
    summary: 'Panorama juridique complet : statuts de l’EPLE, actes administratifs, contrôle de légalité et responsabilités.',
    source_doc_name: 'synthese_juridique_chef_etablissement_eple.pdf',
    source_doc_url: '/docs/synthese-juridique-chef-etablissement-eple.pdf',
    problematique: 'Comment sécuriser juridiquement l’ensemble des actes et décisions du chef d’établissement en EPLE ?',
    notions: ['Hiérarchie des normes', 'DEM’ACT 15j/30j', 'Délégation R.421-13', 'Faute de service L.911-4', 'Art. 40 CPP', 'RGP'],
    audio1_transcript: [
      'Lecture structurée de la synthèse juridique du chef d’établissement en EPLE.',
      'Le chef d’établissement agit dans le respect de la hiérarchie des normes et assure la télétransmission des actes via DEM’ACT (15 jours actes fonctionnement, 30 jours actes budgétaires).',
      'Sa responsabilité s’articule sur trois plans : administratif (substitution de l’État L.911-4 hors faute personnelle), pénal (signalement sans délai Art. 40 CPP, sécurité R.421-10) et financier (RGP 2023 devant la Cour des comptes).'
    ],
    audio2_transcript: [
      'Analyse pédagogique : maîtriser les réflexes juridiques de sécurité protège à la fois les élèves, les équipes et votre propre responsabilité.',
      'Vérifiez toujours les 4 conditions d’une délégation de signature (écrite, nominative, précise, publiée) et la procédure contradictoire en matière disciplinaire.'
    ],
    key_facts: []
  },
  {
    id: 'lien-ecole-monde-pro-parcoursup',
    title: 'Lien École–Monde professionnel & Parcoursup',
    subject: 'Orientation & Voie Pro',
    folder: 'Documents Clé USB (D:)',
    summary: 'Continuum Bac−3 / Bac+3, Parcours Avenir, Parcoursup, Bureau des entreprises (RBDE) et partenariats économiques.',
    source_doc_name: 'Lien ecole avec le monde professionnel - parcours sup.pdf',
    source_doc_url: '/docs/lien-ecole-avec-le-monde-professionnel-parcours-sup.pdf',
    problematique: 'Comment ouvrir l’EPLE sur le monde économique et l’enseignement supérieur pour lutter contre l’autocensure et sécuriser les parcours ?',
    notions: ['Parcours Avenir', 'Parcoursup', 'Bac−3 / Bac+3', 'RBDE & DDFPT', 'PFMP', 'Cordées de la réussite'],
    audio1_transcript: [
      'Lecture structurée : Lien entre l’École, le monde professionnel et Parcoursup.',
      'L’orientation se construit dans la continuité : Parcours Avenir dès la 6e, stages d’observation en 3e et seconde, Bureau des entreprises (RBDE) et DDFPT en lycée professionnel, et liaison Bac−3 / Bac+3 avec l’enseignement supérieur pour éclairer les choix Parcoursup.'
    ],
    audio2_transcript: [
      'Analyse pédagogique : montrer que l’ouverture économique et universitaire est un puissant levier d’égalité des chances (notamment en rural et en REP+).',
      'Articulez le travail des professeurs principaux, des PsyEN, des familles et des partenaires territoriaux dans le volet orientation du projet d’établissement.'
    ],
    key_facts: []
  },
  {
    id: 'epreuve-blanche-1',
    title: 'Épreuve blanche n°1 — Entraînement Note de Synthèse (5h)',
    subject: 'Entraînement Concours',
    folder: 'Documents Clé USB (D:)',
    summary: 'Sujet complet d’épreuve blanche PERDIR pour s’entraîner en conditions réelles de 5 heures.',
    source_doc_name: 'epreuve blanche 1_compressed.pdf',
    source_doc_url: '/docs/epreuve-blanche-1-compressed.pdf',
    problematique: 'Comment traiter efficacement un dossier d’épreuve blanche PERDIR en 5 heures en adoptant la posture attendue par le jury ?',
    notions: ['Commande & Destinataire', 'Timbre administratif', 'Plan apparent 2 parties', 'Exploitation croisée', 'Sigles explicités'],
    audio1_transcript: [
      'Lecture de cadrage pour l’épreuve blanche n°1 de Note de synthèse PERDIR.',
      'Calibrez strictement vos 5 heures : 20 minutes pour décrypter la commande et survoler le dossier, 70 minutes de lecture analytique et matrice juridique, 30 minutes de plan détaillé en 2 parties et 4 sous-parties, 2 heures 30 de rédaction fluide et 30 minutes de relecture orthographique et vérification des sigles.'
    ],
    audio2_transcript: [
      'Analyse et méthode de réussite sur copie blanche : évitez le résumé document par document, croisez textes juridiques et chiffres locaux, et terminez par des propositions réalistes, calendées et évaluables.',
      'Une fois votre devoir rédigé, déposez-le dans la page Annales pour obtenir une correction volontairement stricte et exigeante.'
    ],
    key_facts: []
  }
];

export const SEED_COURSES: CourseItem[] = RAW_SEEDS.map(hydrateCourse);

export const SEED_ANNALES: AnnaleItem[] = [
  {
    id: 'annale-2026-interne',
    year: 2026,
    title: 'Concours interne 2026 — Pilotage de l’orientation en collège rural (Parcours Avenir)',
    exam_type: 'Concours interne (5h)',
    theme: 'Orientation & Territoire rural',
    role_context: 'Principal·e de collège rural rédigeant une note de 4 à 6 pages pour un groupe de professeurs principaux (11 documents).',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 2026 : 1) En-tête administratif complet (timbre, destinataires, objet). 2) Diagnostic contextualisé des inégalités territoriales et genrées d’orientation et de l’absence de formalisation du PPO. 3) Problématique managériale claire. 4) Plan apparent en 2 parties équilibrées : I. Enjeux éducatifs, sociaux et institutionnels du Parcours Avenir ; II. Axes de pilotage concertés (Conseil pédagogique, PsyEN, familles, bassin) et 2 pistes d’action concrètes chiffrées et datées avec indicateurs de suivi.',
    rubric: [
      'Respect strict du destinataire (groupe de professeurs principaux) et posture de principal·e',
      'Exploitation croisée des textes officiels (Parcours Avenir, Code éduc.) et des constats chiffrés',
      'Plan apparent en 2 parties / 4 sous-parties avec titres opérationnels',
      'Propositions concrètes réalistes, calendées et assorties d’indicateurs évaluables',
      'Qualité de la langue, neutralité et explicitation de tous les sigles (EPLE, PPO, PsyEN, CA...)'
    ],
    is_published: true,
  },
  {
    id: 'annale-2025-interne',
    year: 2025,
    title: 'Concours interne 2025 — Conseil pédagogique & réussite en lycée polyvalent',
    exam_type: 'Concours interne (5h)',
    theme: 'Pilotage pédagogique & Auto-évaluation',
    role_context: 'Proviseur·e de lycée polyvalent préparant un conseil pédagogique stratégique articulé avec l’auto-évaluation.',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 2025 : Articuler le rôle légal du Conseil pédagogique (L.421-5) dans le respect de la liberté pédagogique (L.912-1-1), croiser les indicateurs IVAL / InserJeunes des trois voies (GT et Pro), mobiliser les coordonnateurs et le DDFPT, et traduire les préconisations dans le projet d’établissement et la DHG.',
    rubric: [
      'Posture rassembleuse de proviseur·e de lycée polyvalent (GT + Pro)',
      'Maîtrise du cadre du Conseil pédagogique (L.421-5) et de la liberté pédagogique (L.912-1-1)',
      'Exploitation rigoureuse des indicateurs (IVAL, taux d’accès, InserJeunes)',
      'Articulation concrète avec la démarche CEE (auto-évaluation) et le projet d’établissement',
      'Clarté rédactionnelle, transitions et réalisme calendaire'
    ],
    is_published: true,
  },
  {
    id: 'annale-2025-3voie',
    year: 2025,
    title: 'Troisième concours 2025 — Évaluation des établissements & auto-évaluation (CEE)',
    exam_type: 'Troisième concours (4h — 2 pages max)',
    theme: 'Évaluation des établissements (CEE)',
    role_context: 'Chef d’établissement pilotant l’entrée dans la démarche d’auto-évaluation du Conseil d’évaluation de l’École.',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 3e voie 2025 : Respect impératif du format synthétique (2 pages max), distinction nette entre auto-évaluation participative et inspection/palmarès, mobilisation des 4 domaines CEE et de la circulaire du 1er juillet 2024 (alignement projet + contrat d’objectifs sur 5 ans).',
    rubric: [
      'Esprit de synthèse extrême et respect strict du format',
      'Maîtrise du cadre légal (loi 2019, circulaire 1er juillet 2024, EOS)',
      'Stratégie de mobilisation rassurante (personnels, élèves, parents)',
      'Transformation du rapport en priorités du projet d’établissement et contrat d’objectifs',
      'Rigueur syntaxique et précision terminologique'
    ],
    is_published: true,
  },
  {
    id: 'annale-2024-interne',
    year: 2024,
    title: 'Concours interne 2024 — Préparer le Conseil école-collège & résultats de 6e',
    exam_type: 'Concours interne (5h)',
    theme: 'Savoirs fondamentaux & Cycle 3',
    role_context: 'Principal·e nouvellement nommé·e préparant le prochain Conseil école-collège à partir du diagnostic et des évaluations nationales de 6e.',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 2024 : Co-présidence Principal / IEN (art. L.401-4), exploitation non stigmatisante des évaluations nationales de 6e et de la fluence, programme d’actions inter-degrés resserré (cycle 3, liaison CM2-6e, PPRE passerelle, observations croisées) et vote en CA / conseils d’école.',
    rubric: [
      'Posture de co-pilotage loyal avec l’IEN de circonscription (L.401-4)',
      'Analyse fine des évaluations nationales de 6e et des inégalités (IPS)',
      'Actions concrètes de continuité cycle 3 (progressions, fluence, Devoirs faits)',
      'Respect du circuit institutionnel (Conseil pédagogique, CEC, CA, conseils d’école)',
      'Style administratif fluide et propositions mesurables'
    ],
    is_published: true,
  },
  {
    id: 'annale-2023-interne',
    year: 2023,
    title: 'Concours interne 2023 — Pilotage managérial, réformes & évaluation en EPLE',
    exam_type: 'Concours interne (5h — 1re session réforme)',
    theme: 'Management & Conduite du changement',
    role_context: 'Chef d’établissement conduisant une démarche de transformation collective dans un contexte de résistances.',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 2023 : Abandon définitif de la dissertation académique ; mobilisation des 5 leviers RH (sens, organisation, reconnaissance, formation, QVT), transparence des instances et suivi par indicateurs partagés.',
    rubric: [
      'Posture de cadre dirigeant (zéro ton universitaire)',
      'Articulation cadre juridique strict et leadership distribué',
      'Plan apparent équilibré et transitions nettes',
      'Leviers réalistes (FIL, concertation, IMP/Pacte, dialogue social)',
      'Clarté orthographique et explicitation des sigles'
    ],
    is_published: true,
  },
  {
    id: 'annale-2019-interne',
    year: 2019,
    title: 'Concours interne 2019 — LPO A, Cordées de la réussite & mobilité en baccalauréat professionnel',
    exam_type: 'Concours interne (5h)',
    theme: 'Égalité des chances, Cordées & Voie professionnelle',
    role_context: 'Proviseur·e adjoint·e en lycée polyvalent (LPO A) mobilisant les Cordées de la réussite, la mixité et la mobilité professionnelle/internationale en bac pro.',
    subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
    official_correction: 'Attendus officiels 2019 : Respect absolu de la voie hiérarchique (loyauté envers le proviseur et l’IA-DASEN), légalité budgétaire (vote du CA, autonomie du FSE/MDL, fonds sociaux sur avis de la commission), mobilisation volontaire et rémunérée des personnels (IMP/HSE/Pacte, jamais de bénévolat imposé), coéducation avec les familles (accord parental pour la mobilité), respect de la répartition des compétences Région (équipement, locaux, aides à la mobilité) / État (pédagogie), et ouverture inclusive des Cordées (priorité aux boursiers, adhésion volontaire).',
    rubric: [
      'Posture de chef d’établissement en LPO & respect de la voie hiérarchique',
      'Sécurité juridique, budgétaire (CA, M9-6, autonomie FSE) et compétences Région/État',
      'Pilotage des Cordées de la réussite, égalité des chances et mobilité bac pro',
      'Coéducation avec les familles et respect du statut des personnels (ORS/IMP/HSE)',
      'Anonymat strict, qualité rédactionnelle et opérationnalité du plan d’action'
    ],
    is_published: true,
  },
  {
    id: 'annale-epreuve-blanche-usb',
    year: 2026,
    title: 'Épreuve blanche n°1 (Clé USB) — Dossier complet d’entraînement 5h',
    exam_type: 'Épreuve blanche (5h)',
    theme: 'Entraînement complet',
    role_context: 'Entraînement en temps réel sur le sujet complet issu de votre dossier clé USB.',
    subject_url: '/docs/epreuve-blanche-1-compressed.pdf',
    official_correction: 'Attendus officiels épreuve blanche : diagnostic structuré appuyé sur toutes les pièces du dossier, problématique managériale, plan en 2 parties / 4 sous-parties, propositions réalistes avec acteurs, instances, calendrier et indicateurs d’évaluation.',
    rubric: [
      'Respect de la commande et posture de chef d’établissement',
      'Exploitation complète et croisée du dossier documentaire',
      'Pertinence juridique et institutionnelle',
      'Opérationnalité du plan d’action (acteurs, instances, calendrier, indicateurs)',
      'Qualité de l’expression écrite et mise en page administrative'
    ],
    is_published: true,
  },
];
