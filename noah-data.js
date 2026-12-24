/* ==========================================================================
   PERDIR 2027 — DOCUMENTS NOAH (22 FICHIERS) + COURS AUDIO (28 × 2 PISTES)
   Chaque document Noah & chaque bloc de cours PERDIR dispose de 2 cours audio :
   1) Piste LECTURE (lecture structurée et fidèle du document)
   2) Piste ANALYSE & OUTILS (problématisation, développement écrit 5h, oral)
   ========================================================================== */
(function (global) {
  'use strict';

  const NOAH_DOCUMENTS = [
    /* ======================== 1. PILOTAGE & INSTANCES (2 DOCX) ======================== */
    {
      id: 'noah-indicateurs',
      sourceGroup: 'noah',
      folder: 'pilotage',
      folderLabel: 'Pilotage & Instances (DOCX)',
      badge: 'badge-cyan',
      ext: 'DOCX',
      sizeKB: 27.2,
      fileUrl: 'fichiers-noah/pilotage/cours-indicateurs-de-pilotage.docx',
      title: 'Cours — Les indicateurs de pilotage d’un établissement scolaire',
      subtitle: 'IPS, IVAL, IVAC, InserJeunes, ARCHIPEL, méthode d’analyse en 6 questions et tableau de bord',
      date: '23 déc. 2026',
      tags: ['Pilotage', 'DEPP', 'IVAL / IVAC', 'IPS', 'Oral'],
      keyStats: '5 familles d’indicateurs • Valeur ajoutée = Constaté − Attendu • 60 % des collèges REP+ dans le quart supérieur de VA (IVAC 2025)',
      lecture: [
        'Cours sur les indicateurs de pilotage d’un établissement scolaire, préparé pour le concours de personnel de direction et à jour au 23 décembre 2026.',
        'Idée centrale à retenir : un indicateur n’est jamais un verdict, c’est une question posée à l’équipe. Il éclaire une décision, il ne la prend pas à notre place. Un taux de réussite de 98 pour cent peut cacher un établissement qui a fait partir ses élèves fragiles, tandis qu’un taux de 75 pour cent peut révéler une forte progression d’élèves arrivés en grande difficulté.',
        'Les indicateurs se classent en cinq grandes familles suivant la chaîne contexte, moyens, processus, résultats et perception. Le contexte regroupe l’IPS, l’indice d’éloignement et la part de boursiers. Les moyens regroupent la DHG, les heures par élève H sur E et les élèves par division E sur D. Les processus mesurent l’activité, comme Devoirs faits ou le taux de remplacement. Les résultats mesurent examens, évaluations nationales et orientation. La perception renvoie aux enquêtes de climat scolaire et aux questionnaires du CEE.',
        'La distinction majeure oppose indicateur brut et indicateur en valeur ajoutée. La valeur ajoutée égale le résultat constaté moins le résultat attendu pour des élèves comparables. Elle isole l’effet propre de l’établissement. Dans la publication IVAC 2025 d’avril 2026, près de 60 pour cent des collèges REP+ se situent dans le quart supérieur de la valeur ajoutée.',
        'L’Indice de Position Sociale, ou IPS, résume les conditions socio-économiques et culturelles des familles. Son écart-type mesure l’hétérogénéité et la mixité sociale interne. La DEPP rappelle de ne pas sur-interpréter les écarts inférieurs ou égaux à 3 points.',
        'Pour les lycées, les IVAL croisent taux de réussite au bac, taux d’accès de la seconde au bac, et taux de mentions. Le taux d’accès est l’indicateur clé : il mesure la capacité à accompagner tous les élèves jusqu’au diplôme sans trier. Pour les collèges, les IVAC mesurent réussite et note moyenne à l’écrit du DNB. Pour la voie professionnelle, InserJeunes suit la poursuite d’études, les interruptions et le taux d’emploi à 6, 12, 18 et 24 mois avec sa valeur ajoutée emploi.',
        'Tous ces repères sont accessibles sur ARCHIPEL, qui a remplacé APAE, sur le portail des évaluations nationales et sur les données ouvertes de la DEPP.',
        'La méthode d’analyse tient en six temps : Mesurer, Comparer sur 3 à 5 ans, Contextualiser avec l’IPS, Croiser plusieurs indicateurs, Interpréter en équipe, et Agir. Il faut éviter les pièges des petits effectifs, d’une année isolée, de la moyenne qui masque les écarts filles-garçons, et de l’indicateur transformé en objectif qui crée des effets pervers.'
      ],
      analyse: [
        'Analyse et outils de présentation sur les indicateurs de pilotage pour le concours PERDIR.',
        'Enjeu concours : savoir prouver que vous pilotez par les données sans jamais tomber dans la gestion technocratique ni le classement palmarès. La tension clé consiste à articuler objectivation chiffrée et dialogue humain avec les équipes.',
        'Outil de développement pour la Note de synthèse de 5 heures : dans votre Partie 1 (Diagnostic), classez systématiquement les chiffres du dossier selon les 5 familles (contexte IPS, moyens H/E, activité, résultats IVAL/IVAC, perception climat). Dans votre Partie 2 (Plan d’action), associez à chaque objectif un tableau de bord court de 10 à 15 indicateurs maximum reliés au Contrat d’objectifs.',
        'Outil de présentation à l’oral et en Conseil d’Administration : utilisez la formule en six verbes — Mesurer, Comparer, Contextualiser, Croiser, Interpréter, Agir — et illustrez toujours avec le contraste entre taux de réussite et taux d’accès seconde-bac.',
        'Phrases réflexes à placer devant le jury : « Un indicateur n’est pas un verdict, c’est une question posée à l’équipe », et « Je lis toujours les résultats bruts avec la valeur ajoutée et la perception des acteurs ». Pièges mortels à éviter : parler de palmarès, ou présenter les évaluations nationales comme un outil d’évaluation individuelle des professeurs.'
      ]
    },
    {
      id: 'noah-instances',
      sourceGroup: 'noah',
      folder: 'pilotage',
      folderLabel: 'Pilotage & Instances (DOCX)',
      badge: 'badge-cyan',
      ext: 'DOCX',
      sizeKB: 18.7,
      fileUrl: 'fichiers-noah/pilotage/tableau-recapitulatif-des-instances.docx',
      title: 'Tableau récapitulatif — Les instances d’un collège ou d’un lycée (EPLE)',
      subtitle: 'Présidence, composition, missions, délais de convocation, quorum et textes officiels',
      date: '23 déc. 2026',
      tags: ['EPLE', 'CA', 'Conseil pédagogique', 'Discipline', 'Code éduc.'],
      keyStats: 'CA : 30 membres (ou 24 en collège < 600 élèves sans SEGPA) • Convocation 10 jours (1j urgence) • Conseil de discipline : 14 membres',
      lecture: [
        'Tableau récapitulatif complet des instances d’un collège ou d’un lycée EPLE, à jour au 23 décembre 2026.',
        'Logique d’ensemble : le chef d’établissement préside toutes les instances de l’établissement. Le Conseil d’Administration est la seule assemblée qui décide. La chaîne institutionnelle à retenir est : conseils d’enseignement, puis conseil pédagogique, puis commission permanente, puis conseil d’administration.',
        'Le Conseil d’Administration, articles L.421-4 et R.421-14 à 36, compte 30 membres en trois tiers égaux, ou 24 dans les collèges de moins de 600 élèves sans SEGPA. Il adopte le budget, le compte financier, le règlement intérieur, le projet d’établissement, approuve le contrat d’objectifs et vote la répartition de la DHG. Il se réunit au moins 3 fois par an avec convocation et documents 10 jours avant, ou 1 jour en urgence, sous réserve du quorum.',
        'La Commission Permanente, articles R.421-37 à 41, compte 12 membres répartis en 4 administration, 4 personnels et 4 usagers. Elle instruit obligatoirement les questions d’autonomie pédagogique et éducative avant le CA, et ne peut pas recevoir délégation sur le budget ni l’autonomie pédagogique.',
        'Le Conseil de discipline, 14 membres, est seul compétent pour prononcer l’exclusion définitive, par vote à bulletins secrets et dans le respect du contradictoire. Sa saisine est obligatoire en cas de violence physique contre un personnel et, depuis le décret du 1er juillet 2025, en cas de port d’arme blanche.',
        'Côté pédagogique : le Conseil pédagogique, article L.421-5, favorise la concertation, prépare la partie pédagogique du projet d’établissement et valide le projet d’évaluation au lycée, dans la limite de la liberté pédagogique de l’article L.912-1-1. S’y ajoutent les conseils de classe, les conseils d’enseignement et le conseil école-collège co-présidé par le principal et l’IEN.',
        'Côté participation et suivi transversal : le CVL de 10 lycéens élus, le CVC au collège, l’assemblée générale des délégués, la commission éducative pour les réponses éducatives avant sanction, le CESCE pour la prévention santé-citoyenneté-environnement, la commission d’hygiène et de sécurité en lycée pro et techno, la commission des fonds sociaux, la cellule de veille GPDS et les ESS pour les élèves avec PPS.'
      ],
      analyse: [
        'Analyse et outils de présentation sur les instances de l’EPLE pour réussir l’écrit et l’oral PERDIR.',
        'Enjeu clé : montrer que vous savez orchestrer la démocratie scolaire sans confusion des rôles. Un futur personnel de direction qui confond ce qui relève de l’avis, de la validation ou du vote délibératif perd immédiatement en crédibilité.',
        'Outil de développement pour la Note de synthèse : dans chaque proposition d’action de votre Partie 2, précisez systématiquement le circuit institutionnel exact — préparation en conseil d’enseignement ou groupe de travail, concertation et avis en conseil pédagogique ou CESCE, instruction en commission permanente, puis adoption ou information en Conseil d’Administration.',
        'Outil de présentation visuelle et orale : appuyez-vous sur le calendrier annuel des instances (septembre pré-rentrée et conseil pédagogique, octobre installation du CA, novembre budget et CESCE, janvier-février DHG, printemps compte financier et orientation, juin règlement intérieur et bilans).',
        'Rappels anti-pièges du jury : le CA ne vote pas les notes ni le projet d’évaluation (il en est informé) ; le budget et l’autonomie pédagogique ne sont jamais délégables à la commission permanente ; et les instances élèves CVC/CVL sont des leviers majeurs de climat scolaire.'
      ]
    },

    /* ======================== 2. EXPLICATIONS COMPLÈTES (10 PDF) ======================== */
    {
      id: 'noah-full-climat',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 181.5,
      fileUrl: 'fichiers-noah/explications-completes/climat-scolaire-dossier-du-chef-d-etablissement.pdf',
      title: 'Climat scolaire — Dossier complet du chef d’établissement',
      subtitle: 'Les 7 facteurs (Debarbieux), ELCS, justice scolaire, Portable en pause 2025-2026, décret 2025-609',
      date: '23 déc. 2026',
      tags: ['Climat scolaire', '7 facteurs', 'Discipline', 'Portable en pause'],
      keyStats: '91 % des lycéens se sentent bien • 53 % des personnels ont subi une atteinte verbale/psychique (DEPP 2026) • Décret arme blanche 1er juillet 2025',
      lecture: [
        'Dossier complet du chef d’établissement sur le climat scolaire, rédigé par Noah et à jour au 23 décembre 2026.',
        'Le climat scolaire désigne la qualité de vie à l’école pour les élèves, les personnels et les familles. Il est à la fois une condition de la réussite et un résultat de l’action collective. On ne l’améliore jamais par une mesure isolée, mais en agissant sur les sept facteurs issus des travaux d’Éric Debarbieux et repris par Éduscol : stratégies d’équipe, pédagogie et relation éducative, qualité de vie à l’école, coéducation, partenariats, justice scolaire, et prévention des violences et du harcèlement.',
        'Côté chiffres DEPP récents : 91 pour cent des lycéens se sentent bien dans leur lycée et 93 pour cent en sécurité, mais seulement 78 pour cent aux abords, et 60 pour cent sont stressés par les examens. Chez les personnels en 2025, 92 pour cent se sentent respectés par les élèves mais 53 pour cent ont subi une atteinte verbale ou psychique dans l’année.',
        'Cadre juridique actualisé : articles R.511-12 à 19 sur les sanctions, décret de 2019 raccourcissant les délais disciplinaires, et décret n°2025-609 du 1er juillet 2025 imposant la saisine obligatoire du conseil de discipline en cas de port d’arme blanche ainsi que l’information de l’élève sur son droit de se taire. Côté numérique : généralisation de Portable en pause au collège en 2025-2026, extension de l’interdiction au lycée à la rentrée 2026, et pause des ENT le soir et le week-end selon la circulaire du 10 juillet 2025.',
        'Le chef d’établissement diagnostique via l’Enquête Locale de Climat Scolaire et les tableaux de bord de vie scolaire, fédère via le CESCE, le conseil pédagogique et le CVC ou CVL, et tient un cadre juste et éducatif en distinguant punitions et sanctions, en privilégiant les mesures de responsabilisation et la commission éducative, et en accompagnant le retour d’un élève exclu.',
        'Les priorités s’adaptent au type d’établissement et au territoire : accueil des 6e et pHARe au collège, démocratie lycéenne et gestion du stress en lycée GT, valorisation et sécurité ateliers en lycée pro ; abords et CLSPD en urbain défavorisé, transports scolaires en rural, cohésion d’équipe en REP+.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le climat scolaire pour le concours PERDIR.',
        'Angle d’attaque stratégique : dépasser la fausse opposition entre autorité et bienveillance. Le positionnement attendu d’un cadre de l’État repose sur la justice scolaire perçue et la cohérence des adultes : un cadre ferme, explicite et équitable, qui éduque autant qu’il sanctionne.',
        'Outil de structuration pour la Note de synthèse : utilisez le fil rouge en 4 temps — Mesurer (ELCS, cartographie des lieux sensibles, Sivis), Fédérer (cohérence d’équipe dès la pré-rentrée, CESCE, CVC/CVL), Sécuriser avec justice (règlement intérieur co-construit, Portable en pause, procédure contradictoire et droit de se taire), Évaluer dans la durée (indicateurs de faits et de perception).',
        'Outil de présentation orale : mémorisez la phrase clé — « Le climat scolaire ne se décrète pas, il se construit : je mesure, j’agis avec l’équipe sur les sept facteurs, et je tiens un cadre ferme et juste ». N’oubliez jamais d’associer les agents de la collectivité, témoins majeurs de la cour, de la cantine et des couloirs.',
        'Points de vigilance jury : ne confondez jamais punition scolaire et sanction disciplinaire, n’oubliez pas le suivi éducatif au retour d’exclusion, et rappelez qu’un établissement transformé en bunker sans qualité relationnelle dégrade le sentiment d’appartenance.'
      ]
    },
    {
      id: 'noah-full-evaluation',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 198.0,
      fileUrl: 'fichiers-noah/explications-completes/l-evaluation-au-service-des-apprentissages-dossier-du-chef-d-etablissement.pdf',
      title: 'L’évaluation au service des apprentissages — Dossier complet',
      subtitle: 'Projet d’évaluation LGT (août 2025, coef. 0), DNB 2026 (40/60), CCF, liberté pédagogique (L.912-1-1)',
      date: '23 déc. 2026',
      tags: ['Évaluation', 'LGT 2025', 'DNB 2026', 'Liberté pédagogique'],
      keyStats: 'Bac & DNB 2026 : 40 % contrôle continu / 60 % épreuves • Note de service LGT 25 août 2025 (coef. 0) • Mention TB félicitations > 18/20',
      lecture: [
        'Dossier complet sur l’évaluation au service des apprentissages, à jour au 23 décembre 2026.',
        'Évaluer sert d’abord à faire progresser l’élève et non uniquement à le classer. Trois fonctions doivent rester distinctes : l’évaluation diagnostique pour repérer les besoins, l’évaluation formative qui autorise l’erreur pendant l’apprentissage, et l’évaluation sommative ou certificative qui valide un bilan.',
        'Cadre réglementaire majeur : au lycée général et technologique, la note de service du 25 août 2025 abroge celle de 2021 et rend obligatoire le projet d’évaluation révisé chaque année avant la Toussaint. Elle introduit le coefficient zéro pour protéger le formatif et le diagnostique, encadre le nombre minimal de notes sommatives, la mention EA pour évaluation de remplacement, et la gestion de la fraude incluant l’intelligence artificielle.',
        'Au collège, le décret et l’arrêté du 10 avril 2025 réforment le DNB dès la session 2026 : 40 pour cent de contrôle continu calculé sur la moyenne des moyennes annuelles de toutes les disciplines de 3e au même coefficient, et 60 pour cent d’épreuves finales. Les 800 points disparaissent : le diplôme s’obtient à 10 sur 20, avec une nouvelle mention Très Bien avec félicitations du jury au-delà de 18 sur 20. Pas de projet d’évaluation obligatoire au collège, mais un mémento Éduscol encourage une charte partagée.',
        'En lycée professionnel, l’évaluation repose majoritairement sur le contrôle en cours de formation CCF et la co-évaluation des PFMP avec les tuteurs d’entreprise.',
        'Limite juridique absolue : l’article L.912-1-1 protège la liberté pédagogique. Le chef d’établissement ne note jamais et ne modifie pas une note ; il garantit la représentativité des moyennes, impulse l’harmonisation en conseils d’enseignement et conseil pédagogique avec l’appui des IA-IPR, et lutte contre les biais docimologiques.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur l’évaluation au service des apprentissages.',
        'Tension centrale à nommer d’emblée devant un jury : comment garantir l’équité et la fiabilité du contrôle continu qui pèse 40 pour cent au bac et au brevet tout en respectant strictement la liberté pédagogique de chaque enseignant (L.912-1-1) ?',
        'Outil de développement pour l’écrit de 5 heures : structurez votre stratégie sur 3 niveaux complémentaires — 1) le cadre collectif (projet d’évaluation en LGT ou charte concertée en collège, coefficient 0, règles d’absence et d’IA au règlement intérieur), 2) l’accompagnement professionnel (FIL avec l’EAFC et les IA-IPR, corrections croisées anonymes, devoirs communs), 3) l’exploitation des données nationales (6e, 4e, 2de, CAP) pour ajuster les aides sans jamais classer les professeurs.',
        'Outil de présentation orale et en conseil pédagogique : appuyez-vous sur le circuit annuel en 6 étapes et placez cette formule forte — « Je ne note pas les élèves : je garantis que les règles du jeu sont claires, communes et justes, et j’utilise les résultats pour faire progresser les apprentissages ».',
        'Pièges absolus à éviter : dire que le CA vote le projet d’évaluation (il en est informé après validation en conseil pédagogique), confondre l’ancien DNB sur 800 points avec la réforme 2026 en 40/60, ou oublier l’enjeu de l’IA générative dans les devoirs maison.'
      ]
    },
    {
      id: 'noah-full-eval-etab',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 182.6,
      fileUrl: 'fichiers-noah/explications-completes/l-evaluation-des-etablissements-dossier-du-chef-d-etablissement.pdf',
      title: 'L’évaluation des établissements (CEE) — Dossier complet',
      subtitle: 'Cycle de 5 ans, 4 domaines, 12 points d’entrée (fév. 2026), EOS, circulaire 1er juillet 2024',
      date: '23 déc. 2026',
      tags: ['CEE', 'Auto-évaluation', 'Projet d’établissement', 'Contrat d’objectifs'],
      keyStats: '100 % des collèges/lycées évalués en 1re vague en 2026 • 4 domaines / 12 points d’entrée • Cycle 5 ans aligné Projet + Contrat + Lettre de mission',
      lecture: [
        'Dossier complet sur l’évaluation des établissements scolaires, à jour au 23 décembre 2026.',
        'Instituée par l’article 40 de la loi pour une École de la confiance de 2019 créant le Conseil d’évaluation de l’École, l’évaluation concerne chaque collège et lycée tous les cinq ans. Elle repose sur une auto-évaluation conduite par l’établissement suivie d’une évaluation externe réalisée par 3 ou 4 évaluateurs indépendants. En 2026, 100 pour cent des collèges et lycées ont été évalués une première fois et la deuxième vague démarre.',
        'Le cadre méthodologique mis à jour le 5 février 2026 s’organise autour de quatre domaines et douze points d’entrée tous analysés au prisme de l’équité : apprentissages et parcours, bien-être et climat scolaire, acteurs stratégie et fonctionnement, et environnement institutionnel et partenarial.',
        'La circulaire majeure du 1er juillet 2024 transforme profondément son usage : l’évaluation remplace désormais les diagnostics préalables et fonde directement le projet d’établissement, le contrat d’objectifs sur cinq ans — idéalement tripartite avec la collectivité — et la lettre de mission du chef d’établissement.',
        'Déroulement concret : le chef d’établissement installe un comité de pilotage représentatif et des groupes de travail, diffuse les questionnaires du CEE aux élèves, parents, enseignants et non-enseignants, croise les indicateurs sur cinq ans et dépose le rapport d’auto-évaluation de 15 à 20 pages sur la plateforme EOS. Après la visite externe et la restitution co-animée, l’établissement dispose de 15 jours d’observations sur le pré-rapport avant le rapport final.',
        'Le bilan du CEE pointe toutefois une faiblesse persistante : les indicateurs figurent dans 80 pour cent des rapports d’auto-évaluation mais servent encore trop peu à une véritable réflexion stratégique.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur l’évaluation des établissements (sujet tombé au 3e concours 2025).',
        'Enjeu managérial majeur : transformer un exercice parfois perçu comme bureaucratique ou contrôlant en véritable levier d’intelligence collective et d’autonomie. Votre posture doit rassurer les équipes dès la pré-rentrée en rappelant la charte de déontologie : ce n’est ni une inspection individuelle ni un palmarès.',
        'Outil de développement écrit et stratégique : présentez la chaîne intégrée sur 5 ans issue de la circulaire du 1er juillet 2024 — Auto-évaluation participative → Regard d’amis critiques externes → Document unique à deux volets (Projet d’établissement + Contrat d’objectifs tripartite) → Plan de formation EAFC → Suivi annuel au CA et bilan à mi-parcours.',
        'Outil de présentation orale : retenez la formule d’accroche — « L’évaluation n’est pas un examen que passe l’établissement, c’est un miroir que nous construisons ensemble pour décider de nos priorités des cinq prochaines années ».',
        'Pièges du jury : ne jamais dire que le CA vote le rapport d’évaluation (il le reçoit et adopte ensuite le projet d’établissement et approuve le contrat d’objectifs), et toujours prévoir des modalités concrètes pour recueillir la parole des élèves et des familles éloignées de l’écrit.'
      ]
    },
    {
      id: 'noah-full-crise',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 184.1,
      fileUrl: 'fichiers-noah/explications-completes/la-gestion-de-crise-dossier-du-chef-d-etablissement.pdf',
      title: 'La gestion de crise — Dossier complet du chef d’établissement',
      subtitle: 'Les 3 temps (Avant / Pendant / Après), PPMS unifié (juin 2023), cellule de crise, R.421-10, CUMP',
      date: '23 déc. 2026',
      tags: ['Gestion de crise', 'PPMS unifié', 'R.421-10', 'Sécurité'],
      keyStats: 'PPMS unifié obligatoire avant rentrée 2028 • Min. 2 exercices/an (menace + risques majeurs) • Numéros : 15, 17, 18, 112, 114 (SMS)',
      lecture: [
        'Dossier complet du chef d’établissement sur la gestion de crise, à jour au 23 décembre 2026.',
        'Une crise est un événement soudain qui dépasse le fonctionnement ordinaire et menace la sécurité, la continuité du service ou la confiance : intrusion ou arme blanche, risque majeur naturel ou industriel, décès ou événement traumatique, crise sanitaire, crise de réputation sur les réseaux sociaux ou cyberattaque.',
        'Base juridique : l’article R.421-10 du Code de l’éducation rend le chef d’établissement responsable de la sécurité des personnes et des biens et l’autorise, en cas de difficultés graves, à interdire l’accès aux locaux ou suspendre les enseignements en rendant compte au recteur, au CA et à la collectivité.',
        'La circulaire du 8 juin 2023 crée le PPMS unifié, fusionnant risques majeurs et attentat-intrusion, à adopter au plus tard en 2027-2028. Il comporte trois parties : description de l’établissement, organisation interne et conduites à tenir (s’échapper, se cacher, alerter ; ou confiner et évacuer), et annexes opérationnelles (annuaire, fiches réflexes, main courante, kits). Au moins deux exercices PPMS par an sont obligatoires, distincts de l’incendie.',
        'La crise se gère en trois temps : Avant (anticiper, diagnostiquer avec le référent sûreté, prévoir un ordre de suppléance écrit et des modèles de messages à froid), Pendant (protéger d’abord, alerter les secours 15/17/18/112/114 puis le DASEN, activer la cellule de crise avec main courante horodatée, communiquer d’une seule voix avec le rectorat et renvoyer les médias au service communication), et Après (cellule d’écoute ou CUMP, soutien aux personnels et protection fonctionnelle, signalement Faits établissement et article 40 CPP, reprise ritualisée et RETEX à froid).'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur la gestion de crise pour le concours PERDIR.',
        'Point cardinal d’évaluation du jury : votre sang-froid, votre sens de la priorité vitale et votre maîtrise de la chaîne d’alerte. En cas de crise, une erreur d’ordre des priorités (appeler le rectorat avant les secours, ou improviser une interview média) est immédiatement rédhibitoire.',
        'Outil de développement et de présentation structurée : utilisez systématiquement la matrice en 3 temps — AVANT (culture de prévention, PPMS co-construit, suppléance écrite), PENDANT (Protéger → Secours → DASEN → Cellule de crise + Main courante → Communication unique), APRÈS (Cellule d’écoute, protection fonctionnelle, suites pénales/disciplinaires, RETEX et compte rendu au CA).',
        'Phrase clé pour l’oral : « Je protège d’abord, j’alerte ensuite, je décide et je communique d’une seule voix avec l’autorité académique ; puis je prends soin de la communauté et je tire les leçons ».',
        'Pièges classiques à déjouer : rappeler que le chef d’établissement ne fouille jamais lui-même les sacs (prérogative des forces de l’ordre sur réquisition du procureur), ne jamais confondre alarme incendie et signal PPMS, et toujours mentionner le numéro 114 par SMS utilisable en silence lors d’une intrusion.'
      ]
    },
    {
      id: 'noah-full-savoirs6e',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 177.6,
      fileUrl: 'fichiers-noah/explications-completes/les-savoirs-fondamentaux-en-sixieme-dossier-du-chef-d-etablissement.pdf',
      title: 'Les savoirs fondamentaux en sixième — Dossier complet',
      subtitle: 'Décret 10 mars 2026 (fin groupes obligatoires), accompagnement renforcé, Devoirs faits, cycle 3',
      date: '23 déc. 2026',
      tags: ['Savoirs fondamentaux', '6e', 'Décret 2026-172', 'Cycle 3'],
      keyStats: 'Décret 2026-172 du 10 mars 2026 • Fluence 6e : 128 mots/min • Écart REP+ : −33 pts français / −35 pts maths (DEPP)',
      lecture: [
        'Dossier complet sur les savoirs fondamentaux en classe de sixième, à jour au 23 décembre 2026.',
        'La sixième est une année charnière : dernière année du cycle 3 et entrée au collège. Son cadre a évolué chaque année : Devoirs faits obligatoire en 2023, groupes de besoins en 2024, nouveaux programmes de français et mathématiques du cycle 3 en avril 2025, et surtout décret n°2026-172 du 10 mars 2026 qui supprime l’obligation des groupes sur tout l’horaire et instaure un accompagnement pédagogique renforcé souple en 6e et 5e, avec groupes possibles sur tout ou partie de l’horaire et heure de soutien ciblée.',
        'Les chiffres DEPP de novembre 2026 montrent des acquis stables en 6e et en hausse depuis 2017, avec une fluence moyenne de 128 mots par minute. Toutefois, les écarts sociaux demeurent considérables : dans les 20 pour cent de collèges les moins favorisés, 46,6 pour cent des élèves sont dans les groupes les plus faibles en français et 52,5 pour cent en mathématiques, contre 13 et 17 pour cent dans les collèges les plus favorisés. La DEPP observe également qu’en 2024-2025 les groupes de besoins figés n’ont pas produit d’effet significatif mesuré en début de 4e.',
        'Le chef d’établissement pilote quatre leviers : exploiter finement les évaluations nationales et la fluence avant la Toussaint, organiser les alignements d’emplois du temps et des groupes réellement flexibles révisés à chaque période, faire de Devoirs faits un vrai temps d’apprentissage inscrit dans l’emploi du temps, et animer la continuité du cycle 3 en co-présidant le Conseil école-collège avec l’IEN, notamment durant les années de transition de programmes 2025-2027.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur les savoirs fondamentaux en 6e.',
        'Atout majeur au concours 2027 : maîtriser la toute dernière bascule réglementaire du décret du 10 mars 2026. Là où un candidat peu à jour parlerait encore des groupes de besoins obligatoires de 2024, vous démontrez une veille réglementaire irréprochable en parlant d’accompagnement pédagogique renforcé flexible.',
        'Outil de développement pour une Note de synthèse : articulez toujours 4 axes — 1) Diagnostic CM2-6e (commission de liaison + évaluations nationales + fluence), 2) Ingénierie pédagogique et DHG (créneaux alignés, groupes évolutifs par période, co-intervention, Devoirs faits intégré), 3) Transversalité disciplinaire (quart d’heure lecture, écrits courts et consignes dans toutes les matières), 4) Pilotage du cycle 3 avec les écoles et suivi de cohorte jusqu’en 4e.',
        'Phrase clé pour l’oral : « Ce qui compte n’est pas la forme figée du groupe, mais la réponse ajustée à chaque besoin, révisée à chaque période avec les équipes et en continuité avec le premier degré ».',
        'Extension lycée : montrez que même un proviseur est concerné via les tests de positionnement de seconde et de CAP, la co-intervention en lycée pro et le retour d’information vers les collèges de bassin.'
      ]
    },
    {
      id: 'noah-full-mobilisation',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 175.6,
      fileUrl: 'fichiers-noah/explications-completes/mobilisation-des-personnels-dossier-du-chef-d-etablissement.pdf',
      title: 'Mobilisation des personnels — Dossier complet du chef d’établissement',
      subtitle: 'Leadership distribué, enquête DEPP vécu au travail 2025, IMP/Pacte, PPCR, QVT/DUERP',
      date: '23 déc. 2026',
      tags: ['RH', 'Management', 'Leadership', 'Pacte / IMP', 'DUERP'],
      keyStats: 'Enquête DEPP 2025 : 92 % respectés par élèves, 88 % métier non valorisé, 40 % envisagent de changer sous 3 ans • Pacte : 27 % en 2nd degré',
      lecture: [
        'Dossier complet sur la mobilisation des personnels en EPLE, à jour au 23 décembre 2026.',
        'Mobiliser les personnels consiste à fédérer tous les adultes — enseignants, CPE, AED, AESH, administratifs, santé-social, PsyEN et agents territoriaux — autour de la réussite des élèves. L’exercice est exigeant car le chef d’établissement dispose d’une autorité statutaire bornée : il ne choisit pas ses titulaires, ne fixe pas leur salaire de base, n’évalue pas seul la pédagogie et ne sanctionne pas disciplinairement un enseignant.',
        'L’enquête DEPP 2025 sur le vécu au travail révèle un paradoxe fort : 92 pour cent se sentent respectés par les élèves et 83 pour cent bien sur leur lieu d’exercice, mais 88 pour cent jugent leur métier peu valorisé, 77 pour cent estiment les consignes inadaptées au temps et aux moyens, 53 pour cent ont subi une atteinte verbale ou psychique et 40 pour cent envisagent de changer de poste sous trois ans.',
        'Pour mobiliser durablement, le chef d’établissement développe un leadership partagé et distribué reposant sur cinq leviers : donner du sens par un diagnostic partagé et un projet lisible ; organiser le collectif avec des temps de concertation, une répartition transparente des services et des délégations claires ; reconnaître le travail via des critères transparents d’IMP et de Pacte, les rendez-vous de carrière PPCR et la valorisation symbolique ; accompagner et former via les FIL et le tutorat des contractuels ; enfin prendre soin et protéger via le DUERP incluant les risques psychosociaux, la charte des courriels et la protection fonctionnelle.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur la mobilisation des personnels.',
        'Enjeu de posture managériale : prouver que vous comprenez le management en EPLE non comme un commandement descendant, mais comme une animation d’intelligence collective respectueuse des statuts et centrée sur l’élève.',
        'Outil de développement écrit et oral : mémorisez la grille en 5 leviers — Sens, Organisation collective, Reconnaissance (matérielle ET symbolique), Accompagnement/Formation, Protection/QVT — et appuyez-vous sur une équipe de direction soudée (lettre de mission de l’adjoint, lien SG/gestionnaire et CPE).',
        'Outil de nuance indispensable devant le jury : ne réduisez jamais la mobilisation aux seules primes ou au Pacte (l’audit Cour des comptes de juillet 2025 souligne son empilement avec IMP et HSE), n’opposez jamais volontaires et non-volontaires, et pensez toujours aux personnels souvent invisibilisés : AED, AESH, contractuels et agents ATTEE.',
        'Phrase clé pour l’oral : « Je ne mobilise pas par l’injonction mais par le sens, l’organisation et la reconnaissance, en protégeant les personnels et en restant exigeant sur la réussite des élèves ».'
      ]
    },
    {
      id: 'noah-full-colleges-progres',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 152.2,
      fileUrl: 'fichiers-noah/explications-completes/perdir-et-colleges-en-progres-dossier-complet.pdf',
      title: 'PERDIR 2027 & Démarche « Collèges en progrès » — Dossier complet',
      subtitle: 'Concours 2027 (stats 2026), EPLE, instructions déc. 2025 & août 2026 (756 collèges), CEC et bassin',
      date: '23 déc. 2026',
      tags: ['Concours 2027', 'Collèges en progrès', '756 collèges', 'Liaison CEC'],
      keyStats: 'Session 2026 interne : 600 postes (27,9 % réussite, barre écrit 10,3) • Collèges en progrès : 756 collèges (3 ans, 4 demi-journées/an)',
      lecture: [
        'Dossier complet réunissant l’essentiel du concours PERDIR session 2027 et de la démarche nationale Collèges en progrès.',
        'Sur le concours : en 2026, le concours interne proposait 600 postes pour 2 141 présents, soit un taux de réussite de 27,93 pour cent avec une barre d’admissibilité à 10,3 sur 20 et d’admission à 12,40. Le troisième concours comptait 45 postes pour 260 présents, soit 17,3 pour cent. Pour la session 2027, l’écrit interne de 5 heures a lieu le mercredi 13 janvier 2027 de 9h à 14h, les écrits de 3e voie les 13 et 14 janvier, et le dossier de présentation est à déposer sur Cyclades avant le 1er mars 2027.',
        'Sur Collèges en progrès : lancée par l’instruction du 17 décembre 2025 puis installée dans la durée par celle du 24 août 2026, cette démarche sur trois ans cible 756 collèges publics où au moins 4 élèves sur 10 obtiennent moins de 8 sur 20 en français et en mathématiques au brevet.',
        'Elle s’appuie sur trois temps — diagnostic partagé (Archipel, copies du DNB, IVAC, Climat scolaire 360), feuille de route resserrée à trois ans, et suivi-ajustement avec l’inspecteur référent — et sur quatre principes : collégialité, cohérence dans toutes les disciplines, continuum premier-second degré et implication des familles.',
        'Les moyens apportés sont du temps collectif (deux journées banalisées en 2026 puis quatre demi-journées par an en 2026-2027 et 2027-2028), une équipe ressource académique non évaluative, des formations EAFC/IH2EF, les ressources CSEN et Magistère, et des fonds sociaux renforcés — sans dotation DHG supplémentaire spécifique.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le concours PERDIR et Collèges en progrès.',
        'Valeur stratégique énorme pour janvier 2027 : Collèges en progrès est l’un des chantiers ministériels les plus récents de 2025-2026. Savoir le mobiliser avec justesse montre immédiatement que vous lisez le BOEN et maîtrisez l’actualité du second degré.',
        'Outil de développement en 5 étapes pour présenter un plan d’action : 1) Diagnostic chiffré (2 à 3 constats DNB/évaluations 6e/climat), 2) Priorités resserrées (2 à 3 objectifs sur 3 ans), 3) Leviers ciblés (co-intervention, analyse de pratiques, lecture quotidienne, papothèque familles), 4) Instances (Conseil pédagogique, CA, Conseil école-collège), 5) Suivi trimestriel aux demi-journées collectives et lien avec le CASF.',
        'Outil de présentation à trois échelles : montrez que le chef d’établissement pilote simultanément dans l’établissement, avec les écoles du secteur via le Conseil école-collège et le cycle 3, et à l’échelle du bassin (mutualisation, échanges entre pairs, lien avec les lycées).',
        'Nuance critique appréciée du jury : connaître la limite débattue par les syndicats (absence de DHG ou d’heures supplémentaires dédiées) tout en sachant montrer comment mobiliser intelligemment le temps banalisé, l’équipe ressource et le Pacte.'
      ]
    },
    {
      id: 'noah-full-phare',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 187.9,
      fileUrl: 'fichiers-noah/explications-completes/phare-et-harcelement-scolaire-dossier-du-chef-d-etablissement.pdf',
      title: 'pHARe et harcèlement scolaire — Dossier complet du chef d’établissement',
      subtitle: 'Loi 2022-299, décret août 2023, 5 piliers, label 3 niveaux, Méthode Préoccupation Partagée (MPP), CAP',
      date: '23 déc. 2026',
      tags: ['pHARe', 'Harcèlement', 'MPP', '3018', 'Loi 2022-299'],
      keyStats: '5 % collégiens / 6 % LP / 6 à 9 % en CAP • Loi 2 mars 2022 (délit pénal) • Équipe ressource ≥ 5 personnels + ≥ 10 ambassadeurs',
      lecture: [
        'Dossier complet sur le programme pHARe et la lutte contre le harcèlement scolaire, à jour au 23 décembre 2026.',
        'Le harcèlement scolaire se définit par trois critères : la répétition, le rapport de force et l’isolement de la victime. Selon les notes DEPP de 2025 et 2026, 3 pour cent des écoliers, 4 à 5 pour cent des collégiens et 2 à 3 pour cent des lycéens déclarent une situation de harcèlement, avec un pic particulièrement préoccupant en lycée professionnel et surtout en 2e et 3e année de CAP (6 à 9 pour cent).',
        'Le socle légal combine la loi du 2 mars 2022 créant le délit pénal de harcèlement scolaire (jusqu’à 10 ans de prison et 150 000 euros d’amende), la généralisation obligatoire de pHARe, le décret du 16 août 2023 rendant la procédure disciplinaire systématique au second degré y compris contre un élève d’un autre établissement en cas de cyberharcèlement, et le plan interministériel de septembre 2023.',
        'Chaque établissement doit constituer une équipe ressource d’au moins 5 personnels pluricatégoriels formés, former au moins 10 élèves ambassadeurs, assurer 10 heures annuelles d’apprentissage et compétences psychosociales, organiser un atelier parents, informer sur le 3018 et viser le label pHARe en trois niveaux (engagement, approfondissement, expertise).',
        'Le protocole national s’articule en deux voies après la protection immédiate de la victime et l’information des familles : pour les intimidations et situations modérées, la Méthode de la Préoccupation Partagée (MPP d’Anatol Pikas, entretiens courts non blâmants sur 15 jours) ; pour le harcèlement grave ou persistant, saisie disciplinaire, Faits établissement, article 40 au procureur et changement d’établissement possible de l’auteur, avec journalisation jusqu’à résolution.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur pHARe et le harcèlement scolaire.',
        'Clé de réussite au concours : maîtriser parfaitement la bifurcation entre voie non blâmante (MPP) et voie disciplinaire/pénale, sans jamais inverser l’ordre absolu — d’abord protéger la victime et prévenir les familles, toujours journaliser.',
        'Outil de développement pour l’écrit : structurez vos mesures selon les 5 leviers — Prévenir (10h/an, empathie, Portable en pause, ambassadeurs), Repérer (questionnaire annuel de novembre désormais nominatif possible depuis 2025, formation de 100 pour cent des personnels d’ici 2027), Traiter vite (MPP vs protocole grave), Sanctionner et réparer (décret août 2023, exclusion de l’auteur plutôt que départ de la victime, Art. 40), Suivre (lien protocole santé mentale et bilan CESCE/CA).',
        'Atout différenciant à l’oral : mentionnez spontanément l’exposition spécifique des élèves de CAP et des périodes de PFMP en lycée professionnel (sensibilisation des tuteurs et convention de stage), ainsi que la vigilance sur les transports scolaires en rural et l’internat sans répit le soir.'
      ]
    },
    {
      id: 'noah-full-sante-mentale',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 202.5,
      fileUrl: 'fichiers-noah/explications-completes/sante-mentale-des-eleves-dossier-du-chef-d-etablissement.pdf',
      title: 'Santé mentale des élèves — Dossier complet du chef d’établissement',
      subtitle: 'Protocole obligatoire 2025, circulaire coupe-file 29 juin 2026 (3 niveaux), 2 personnels repères PSSM',
      date: '23 déc. 2026',
      tags: ['Santé mentale', 'Circulaire juin 2026', 'PSSM', '3114', 'CESCE'],
      keyStats: 'EnCLASS 2024 : 20 % des lycéens ont eu des pensées suicidaires dans l’année • Circulaire 29 juin 2026 : 3 niveaux & « coupe-file » vers le soin',
      lecture: [
        'Dossier complet sur la santé mentale des élèves, à jour au 23 décembre 2026.',
        'Grande Cause nationale 2025 reconduite en 2026, la santé mentale des adolescents constitue une urgence documentée par l’enquête EnCLASS 2024 publiée en juin 2026 : 15 pour cent des collégiens et près de 20 pour cent des lycéens ressentent de la solitude, 20 pour cent des lycéens déclarent des pensées suicidaires dans les douze derniers mois, et les filles sont particulièrement exposées.',
        'Deux textes récents structurent l’action : la notice Éduscol de juin 2025 rendant obligatoire un protocole « Santé mentale : du repérage à la prise en charge » avec deux personnels repères formés aux premiers secours en santé mentale PSSM par établissement, et la circulaire interministérielle DGOS-DGESCO du 29 juin 2026 instaurant trois niveaux de réponse et une orientation prioritaire dite « coupe-file » vers les structures de soins adossée à une convention ARS-rectorat.',
        'Règle d’or du protocole en 5 étapes (Repérer, Alerter, Évaluer, Orienter, Suivre) : tout le monde repère et alerte, mais seuls les personnels sociaux et de santé — médecin, infirmier, PsyEN, assistant social — évaluent. Le chef d’établissement n’évalue jamais médicalement : il constitue l’équipe ressource, fait vivre le protocole en CESCE et en CA, informe les familles et gère l’urgence.',
        'Les trois niveaux sont : Niveau 1 mal-être (suivi interne, Mon soutien psy, Maison des adolescents, Fil Santé Jeunes), Niveau 2 souffrance évaluée (courrier explicatif et demande coupe-file aux responsables légaux), Niveau 3 crise et risque vital (ne jamais laisser l’élève seul, appel immédiat au 15 / SAS, lien 3114 et VigilanS, information famille et DASEN).'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur la santé mentale des élèves (sujet d’actualité brûlante pour la session 2027).',
        'Limite professionnelle cruciale à affirmer devant le jury : le chef d’établissement est pilote et garant du circuit, jamais soignant ni évaluateur clinique. Le respect du secret médical et du consentement parental (sauf danger grave impliquant Procureur/CRIP) est non négociable.',
        'Outil de développement écrit et oral : présentez l’articulation entre prévention universelle (stratégie CPS 2022-2037, calendrier raisonné des évaluations, semaine du bien-être CVC/CVL, pHARe), repérage précoce (2 personnels repères PSSM, affichage 3114/3018/Fil Santé Jeunes, cellule de veille), orientation territoriale (convention ARS-rectorat, PTSM, permanence MDA, fonds social pour transports vers le soin) et accompagnement scolaire (PAI/PAP/PPS, retour progressif post-hospitalisation, APADHE).',
        'Phrase clé pour l’oral : « Tout le monde repère, seuls les personnels sociaux et de santé évaluent ; mon rôle est d’organiser le circuit, de fédérer le réseau de soins du territoire et de ne jamais oublier non plus la santé mentale des personnels ».'
      ]
    },
    {
      id: 'noah-full-egalite',
      sourceGroup: 'noah',
      folder: 'explications-completes',
      folderLabel: 'Dossiers Complets (PDF)',
      badge: 'badge-indigo',
      ext: 'PDF',
      sizeKB: 181.0,
      fileUrl: 'fichiers-noah/explications-completes/egalite-filles-garcons-dossier-du-chef-d-etablissement.pdf',
      title: 'Égalité filles-garçons — Dossier complet du chef d’établissement',
      subtitle: 'Référent égalité, Label 5 leviers, programme EVARS (2025-2026), Plan Filles et maths (mai 2025)',
      date: '23 déc. 2026',
      tags: ['Égalité F/G', 'EVARS', 'Filles et maths', 'Label 3 niveaux'],
      keyStats: 'DEPP 2026 : 94 % réussite bac filles vs 90 % garçons, mais 42 % filles en spé maths Term • Plan Filles et maths : +30 000 filles d’ici 2030 • 3 séances EVARS/an',
      lecture: [
        'Dossier complet sur l’égalité filles-garçons en EPLE, à jour au 23 décembre 2026.',
        'L’édition 2026 de la publication DEPP « Filles et garçons sur le chemin de l’égalité » illustre un paradoxe persistant : les filles réussissent mieux à tous les diplômes (89 pour cent au DNB contre 83, 94 pour cent au bac contre 90), mais un écart en mathématiques apparaît dès le CE1, seules 42 pour cent des filles gardent la spécialité mathématiques en terminale, la voie professionnelle reste très ségréguée (85 pour cent de garçons en production, 64 pour cent de filles en services), et les filles se sentent moins en sécurité aux abords (71 pour cent) et dans les transports (78 pour cent).',
        'Le chef d’établissement dispose de quatre outils structurants : le référent égalité obligatoire depuis 2018 (lettre de mission et IMP possible) ; le Label Égalité filles-garçons en 3 niveaux fondé sur 5 leviers (pilotage, formation, vie scolaire, pédagogie, partenariats) ; le programme national EVARS obligatoire depuis la rentrée 2025 imposant au moins 3 séances par an et par niveau (objectif 100 pour cent rappelé au BO d’août 2026) ; et le plan Filles et maths du 7 mai 2025 visant 30 000 filles supplémentaires en spécialité maths d’ici 2030, cible directement intégrée aux objectifs des chefs d’établissement.',
        'Toute politique sérieuse débute par un diagnostic chiffré ventilé par sexe : résultats, choix de spécialités, sanctions, passages à l’infirmerie, parité des élus et occupation de la cour de récréation. Elle veille aussi à la réussite des garçons, plus exposés au décrochage et aux sanctions.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur l’égalité filles-garçons pour le concours PERDIR.',
        'Structure imparable pour un oral ou une note de synthèse : utilisez les 5 leviers officiels du Label Égalité (Pilotage, Formation, Vie scolaire & espaces, Pédagogie & orientation, Partenariats & temps forts 25 novembre / 8 mars / 17 mai) en couvrant systématiquement les 3 dimensions — réussite et orientation, violences sexistes/sexuelles, et culture de l’égalité.',
        'Outil de différenciation 2026-2027 : citez explicitement l’objectif chiffré du plan Filles et maths (environ 2 filles supplémentaires par lycée et par an en spécialité mathématiques + répartition équitable des enseignants + classes à horaires aménagés maths-sciences en 4e-3e avec au moins 50 pour cent de filles) et la garantie effective des 3 séances EVARS.',
        'Vigilance managériale : montrer un propos équilibré qui lutte à la fois contre l’autocensure scientifique des filles, les violences sexistes (y compris en PFMP en lycée pro), et le décrochage ou les difficultés de lecture des garçons.'
      ]
    },

    /* ======================== 3. FICHES RÉCAPITULATIVES EXPRESS (10 PDF) ======================== */
    {
      id: 'noah-recap-climat',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 73.9,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-climat-scolaire.pdf',
      title: 'Fiche récap — Le climat scolaire (2 pages)',
      subtitle: 'Synthèse flash : 7 facteurs, chiffres DEPP, instances, horizons court/moyen/long terme et phrase clé',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Climat scolaire', 'Révision flash'],
      keyStats: 'Format express 2 pages • 7 facteurs • Phrase clé + pièges oral',
      lecture: [
        'Fiche récapitulative express sur le climat scolaire en deux pages, à jour au 23 décembre 2026.',
        'À retenir en un coup d’œil : le climat scolaire repose sur les 7 facteurs de Debarbieux et Éduscol. Côté droit : échelle des sanctions R.511-12 et suivants, délais raccourcis 2019, décret du 1er juillet 2025 imposant le conseil de discipline pour arme blanche et le droit de se taire, Portable en pause au collège et interdiction au lycée en 2026.',
        'Chiffres flash : 91 pour cent des lycéens se sentent bien mais 60 pour cent sont stressés par les examens ; 53 pour cent des personnels ont subi une atteinte verbale ou psychique en 2025. Instances clés : CESCE pour la stratégie, CA pour le règlement intérieur, CVC/CVL pour co-construire, commission éducative avant sanction.',
        'Plan en trois horizons : premier trimestre culture commune et tableau de bord ; année scolaire enquête locale de climat et révision du règlement intérieur ; long terme aménagement des espaces et nouvelle enquête. Phrase clé : le climat scolaire ne se décrète pas, il se construit en mesurant et en tenant un cadre ferme et juste.'
      ],
      analyse: [
        'Analyse flash et outil de présentation rapide à partir de la fiche récap Climat scolaire.',
        'Comment exploiter cette fiche 48 heures avant l’épreuve : mémorisez la séquence logique 7 facteurs → 3 instances (CESCE, CA, CVC/CVL) → 3 horizons temporels → 4 pièges à éviter (réduire à la discipline, confondre punition/sanction, oublier le retour d’exclusion, oublier les agents).',
        'Outil de présentation express en 90 secondes à l’oral : commencez par la phrase clé de la fiche, citez 2 chiffres DEPP actualisés et déclinez immédiatement votre réponse selon le type d’établissement (collège, LGT ou LP) et le territoire.'
      ]
    },
    {
      id: 'noah-recap-egalite',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 73.5,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-egalite-filles-garcons.pdf',
      title: 'Fiche récap — Égalité filles-garçons (2 pages)',
      subtitle: 'Synthèse flash : chiffres DEPP 2026, référent, label 3 niveaux, EVARS, Filles et maths',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Égalité F/G', 'EVARS', 'Révision flash'],
      keyStats: 'Format express 2 pages • 4 outils clés • 5 leviers du label',
      lecture: [
        'Fiche récapitulative express sur l’égalité filles-garçons, à jour au 23 décembre 2026.',
        'Chiffres DEPP 2026 à connaître par cœur : DNB 89 pour cent pour les filles contre 83 pour les garçons, bac 94 pour cent contre 90, passage en seconde GT 67 contre 55, mais seulement 42 pour cent de filles en spécialité mathématiques en terminale, et sentiment de sécurité aux abords de 71 pour cent chez les filles contre 79 chez les garçons.',
        'Quatre outils clés du chef d’établissement : le référent égalité obligatoire depuis 2018 avec IMP possible ; le label en 3 niveaux articulé en 5 leviers ; le programme EVARS imposant au moins 3 séances par an et par niveau depuis 2025 ; et le plan Filles et maths de mai 2025 (+30 000 filles en spécialité maths d’ici 2030).',
        'Phrase clé pour l’oral : partir d’un diagnostic chiffré par sexe, agir sur les cinq leviers du label, garantir les trois séances EVARS et suivre la cible Filles et maths, sans oublier la réussite des garçons ni la lutte contre les violences sexistes.'
      ],
      analyse: [
        'Analyse flash et méthode de présentation de la fiche Égalité filles-garçons.',
        'Outil de développement rapide en note de synthèse : vérifiez systématiquement si les données du dossier sont genrées ; si elles ne le sont pas, proposez dès l’étape 0 un diagnostic ventilé par sexe (résultats, spécialités, sanctions, infirmerie, occupation de la cour).',
        'Outil de présentation orale : en 1 minute, énumérez les 4 outils réglementaires (Référent, Label, EVARS, Filles et maths) puis montrez l’adaptation au lycée professionnel (accueil de l’élève minoritaire, vestiaires, tuteurs de PFMP).'
      ]
    },
    {
      id: 'noah-recap-eval-etab',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 73.1,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-evaluation-des-etablissements.pdf',
      title: 'Fiche récap — L’évaluation des établissements (2 pages)',
      subtitle: 'Synthèse flash : loi 2019, cadre CEE fév. 2026, circulaire juillet 2024, EOS et 12 points d’entrée',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'CEE', 'Auto-évaluation', 'Révision flash'],
      keyStats: 'Format express 2 pages • 4 domaines / 12 points d’entrée • Cycle 5 ans',
      lecture: [
        'Fiche récapitulative express sur l’évaluation des établissements, à jour au 23 décembre 2026.',
        'Cadre juridique : loi du 26 juillet 2019 créant le Conseil d’évaluation de l’École, cadre mis à jour le 5 février 2026, et circulaire du 1er juillet 2024 alignant projet d’établissement, contrat d’objectifs tripartite et lettre de mission sur un même cycle de cinq ans.',
        'Repères clés : 100 pour cent des collèges et lycées évalués en première vague en 2026, rapport d’auto-évaluation de 15 à 20 pages déposé sur EOS, évaluation externe par 3 à 4 évaluateurs, pré-rapport sous 30 jours et 15 jours d’observations.',
        'Phrase clé : l’évaluation n’est pas un examen que passe l’établissement, c’est un miroir construit collectivement pour décider des priorités des cinq prochaines années. Pièges : ne jamais dire que le CA vote le rapport ni parler de classement.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Évaluation des établissements.',
        'Outil mnémotechnique pour le jour J : retenez les chiffres 5-4-12-30-15 (tous les 5 ans, 4 domaines, 12 points d’entrée, pré-rapport sous 30 jours, 15 jours d’observations).',
        'Outil de développement écrit : insistez sur l’après-évaluation (transformation concrète en 3 ou 4 axes prioritaires, plan de formation EAFC et point d’étape à mi-parcours à 2 ans et demi) pour dépasser le simple constat.'
      ]
    },
    {
      id: 'noah-recap-evaluation',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 74.1,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-evaluation.pdf',
      title: 'Fiche récap — L’évaluation au service des apprentissages (2 pages)',
      subtitle: 'Synthèse flash : note de service LGT 25 août 2025, DNB 2026 40/60, évaluations nationales',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Évaluation', 'DNB 2026', 'Révision flash'],
      keyStats: 'Format express 2 pages • 3 fonctions • Coef. 0 • L.912-1-1',
      lecture: [
        'Fiche récapitulative express sur l’évaluation au service des apprentissages, à jour au 23 décembre 2026.',
        'Trois fonctions à ne pas confondre : diagnostique, formative et sommative. Au lycée GT, le projet d’évaluation est obligatoire selon la note de service du 25 août 2025 avec introduction du coefficient zéro. Au collège, le DNB 2026 passe à 40 pour cent contrôle continu sur toutes les moyennes de 3e et 60 pour cent épreuves finales, avec diplôme à 10 sur 20 et fin des 800 points.',
        'Limite légale : liberté pédagogique de l’article L.912-1-1. Le chef d’établissement ne modifie jamais les notes : il anime les instances, veille à la représentativité des moyennes, organise devoirs communs et rattrapages, et exploite les évaluations nationales avant la Toussaint.',
        'Phrase clé : je ne note pas les élèves, je garantis des règles du jeu claires, communes et justes, avec l’appui des corps d’inspection.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Évaluation au service des apprentissages.',
        'Méthode d’argumentation express : distinguez clairement ce qui est obligatoire en LGT (projet d’évaluation), incitatif au collège (charte + mémento DNB) et spécifique en lycée pro (CCF + PFMP avec tuteurs).',
        'Outil de présentation en conseil pédagogique : proposez deux actions concrètes qui rassurent et fédèrent sans brusquer la liberté pédagogique — la correction croisée de copies anonymes et le calendrier partagé des devoirs sur l’ENT.'
      ]
    },
    {
      id: 'noah-recap-crise',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 74.1,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-gestion-de-crise.pdf',
      title: 'Fiche récap — La gestion de crise (2 pages)',
      subtitle: 'Synthèse flash : R.421-10, PPMS unifié, cellule de crise, numéros d’urgence et phrase clé',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Gestion de crise', 'PPMS', 'Révision flash'],
      keyStats: 'Format express 2 pages • Avant / Pendant / Après • 15 / 17 / 18 / 112 / 114',
      lecture: [
        'Fiche récapitulative express sur la gestion de crise, à jour au 23 décembre 2026.',
        'Base juridique : article R.421-10 (sécurité des personnes et des biens, pouvoir d’interdire l’accès ou suspendre les cours en rendant compte). Circulaire du 8 juin 2023 sur le PPMS unifié en trois parties à adopter au plus tard en 2027-2028, avec au moins deux exercices par an distincts de l’incendie.',
        'Sécurité opérationnelle : avant la crise, PPMS co-construit, suppléance écrite et kits ; pendant la crise, protéger d’abord, appeler les secours puis le DASEN, main courante horodatée et communication unique ; après la crise, cellule d’écoute, protection fonctionnelle, signalements et RETEX à froid.',
        'Numéros vitaux : 15, 17, 18, 112 et 114 par SMS si l’on ne peut pas parler. Phrase clé : je protège d’abord, j’alerte ensuite, je décide et je communique d’une seule voix avec l’autorité académique.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Gestion de crise.',
        'Check-list réflexe à dégainer en 30 secondes sur un cas de crise à l’oral : 1) Protection immédiate des personnes, 2) Alerte Secours puis DASEN, 3) Activation Cellule de crise + Main courante + Suppléance, 4) Communication unique validée Rectorat, 5) Cellule d’écoute + Art. 40 / Faits établissement + RETEX.',
        'Pièges éliminatoires rappelés par la fiche : appeler le rectorat avant les secours, laisser circuler plusieurs versions aux médias, ou dire que le chef d’établissement fouille lui-même les sacs.'
      ]
    },
    {
      id: 'noah-recap-mobilisation',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 73.8,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-mobilisation-des-personnels.pdf',
      title: 'Fiche récap — Mobilisation des personnels (2 pages)',
      subtitle: 'Synthèse flash : vécu au travail DEPP 2025, 5 leviers RH, leadership distribué, IMP/Pacte/DUERP',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'RH', 'Management', 'Révision flash'],
      keyStats: 'Format express 2 pages • 5 leviers • Enquête DEPP 2025',
      lecture: [
        'Fiche récapitulative express sur la mobilisation des personnels, à jour au 23 décembre 2026.',
        'Constat DEPP 2025 : 92 pour cent se sentent respectés par les élèves et 83 pour cent bien dans leur établissement, mais 88 pour cent jugent leur métier peu valorisé, 77 pour cent les consignes inadaptées au temps et aux moyens, et 40 pour cent envisagent une mobilité sous trois ans.',
        'Parce que l’autorité hiérarchique du chef d’établissement est encadrée, la mobilisation s’appuie sur cinq leviers : sens et projet partagé, organisation collective et délégation, reconnaissance transparente (IMP, Pacte, PPCR, valorisation symbolique), accompagnement et formation FIL, et protection/QVT (DUERP, RPS, protection fonctionnelle, charte courriels).',
        'Phrase clé : je ne mobilise pas par l’injonction mais par le sens, l’organisation et la reconnaissance, en protégeant les personnels et en restant exigeant sur la réussite des élèves.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Mobilisation des personnels.',
        'Outil de développement pour tout sujet RH : appliquez le prisme « Direction soudée + Relais intermédiaires (coordonnateurs, PP, référents) + Inclusivité de tous les métiers (AED, AESH, BIATSS, ATTEE) ».',
        'Pièges à éviter absolument : réduire le management à la distribution du Pacte, opposer les personnels engagés aux autres, ou prétendre que le chef d’établissement sanctionne seul un professeur titulaire.'
      ]
    },
    {
      id: 'noah-recap-colleges',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 74.9,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-perdir-colleges-en-progres.pdf',
      title: 'Fiche récap — PERDIR & Collèges en progrès (2 pages)',
      subtitle: 'Synthèse flash : concours 2027, 756 collèges (BO déc. 2025 & août 2026), CEC et travail en bassin',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Concours 2027', 'Collèges en progrès', 'Révision flash'],
      keyStats: 'Format express 2 pages • 756 collèges • 3 temps • 4 principes • 3 échelles',
      lecture: [
        'Fiche récapitulative express sur le concours PERDIR 2027 et la démarche Collèges en progrès.',
        'Calendrier 2027 : écrit interne le 13 janvier 2027 de 9h à 14h, écrits 3e voie les 13 et 14 janvier, dossier sur Cyclades avant le 1er mars 2027. En 2026, 600 postes à l’interne (27,9 pour cent de réussite) et 45 en 3e voie.',
        'Collèges en progrès (instructions du 17 décembre 2025 et du 24 août 2026) concerne 756 collèges publics sur trois ans, autour de trois temps (diagnostic, feuille de route resserrée, suivi-ajustement) et quatre principes (collégialité, cohérence, continuum, familles), avec 4 demi-journées collectives par an et une équipe ressource non évaluative.',
        'Phrase clé : le chef d’établissement fait vivre la démarche à trois échelles — établissement (conseil pédagogique, CA), écoles du secteur (CEC, cycle 3) et bassin (formations mutualisées, échanges entre pairs, lien lycées).'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche PERDIR & Collèges en progrès.',
        'Outil de mémorisation rapide : 756 collèges, 3 ans, 3 temps, 4 principes (Collégialité, Cohérence, Continuum, Familles), 4 demi-journées/an, 3 échelles (EPLE, Écoles, Bassin).',
        'Conseil de présentation : dans toute question sur la grande difficulté scolaire au collège, reliez cette démarche au Conseil école-collège (L.401-4) et à l’analyse concrète des copies du DNB avec les équipes.'
      ]
    },
    {
      id: 'noah-recap-phare',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 73.8,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-phare.pdf',
      title: 'Fiche récap — pHARe et harcèlement scolaire (2 pages)',
      subtitle: 'Synthèse flash : loi 2022-299, décret 2023-782, protocole MPP vs discipline, label 3 niveaux, 3018',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'pHARe', 'Harcèlement', 'Révision flash'],
      keyStats: 'Format express 2 pages • 5 piliers • Label 3 niveaux • 3018',
      lecture: [
        'Fiche récapitulative express sur pHARe et le harcèlement scolaire, à jour au 23 décembre 2026.',
        'Repères clés : loi du 2 mars 2022 créant le délit pénal, décret du 16 août 2023 imposant la procédure disciplinaire systématique au second degré y compris contre un élève d’un autre établissement, pHARe obligatoire partout avec au moins 5 personnels en équipe ressource, 10 élèves ambassadeurs et 10 heures par an.',
        'Protocole en 4 temps : révélation prise au sérieux, protection immédiate de la victime et information des familles, puis traitement adapté — MPP non blâmante sur 15 jours si intimidation modérée, ou procédure disciplinaire, Faits établissement, article 40 et exclusion possible de l’auteur si grave ou persistant — enfin suivi et journalisation.',
        'Numéros essentiels : 3018 gratuit et anonyme, 119 enfance en danger, 3114 prévention suicide.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche pHARe.',
        'Grille d’argumentation express en 4 verbes pour l’oral et l’écrit : Protéger (immédiatement la victime) → Qualifier (MPP non blâmante vs gravité disciplinaire/pénale) → Prévenir collectivement (10h, ambassadeurs, CESCE, familles) → Suivre dans la durée (journalisation + lien santé mentale).',
        'Rappel décisif : mettez toujours en avant le pic statistique en CAP (6 à 9 pour cent) et la vigilance sur le cyberharcèlement inter-établissements.'
      ]
    },
    {
      id: 'noah-recap-sante',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 74.6,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-sante-mentale.pdf',
      title: 'Fiche récap — Santé mentale des élèves (2 pages)',
      subtitle: 'Synthèse flash : EnCLASS 2024, protocole 2025, circulaire coupe-file 29 juin 2026, 3 niveaux',
      date: '23 déc. 2026',
      tags: ['Fiche récap', 'Santé mentale', 'Circulaire 2026', 'Révision flash'],
      keyStats: 'Format express 2 pages • 5 étapes • 3 niveaux • 15 & 3114',
      lecture: [
        'Fiche récapitulative express sur la santé mentale des élèves, à jour au 23 décembre 2026.',
        'Chiffres clés EnCLASS 2024 : 20 pour cent des lycéens déclarent des pensées suicidaires dans l’année et 15 pour cent une tentative au cours de leur vie. Protocole obligatoire depuis 2025 avec deux personnels repères PSSM, complété par la circulaire du 29 juin 2026 créant trois niveaux de réponse et le coupe-file vers le soin.',
        'Qui fait quoi : tous repèrent et alertent ; seuls médecin, infirmier, PsyEN et assistant social évaluent. Niveau 1 mal-être (suivi interne et ressources), Niveau 2 souffrance évaluée (demande coupe-file remise aux parents), Niveau 3 urgence vitale (appel au 15, SAS, lien 3114, ne jamais laisser seul).',
        'Phrase clé : tout le monde repère, seuls les personnels sociaux et de santé évaluent ; le chef d’établissement organise le circuit et le réseau territorial de soins.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Santé mentale.',
        'Structure imparable pour répondre à un cas de détresse d’élève : distinguez immédiatement le rôle organisationnel du chef d’établissement et le rôle d’évaluation clinique réservé aux personnels santé-social, puis déclinez le niveau 1, 2 ou 3 de la circulaire de juin 2026.',
        'Astuce territoriale : en zone rurale, citez l’infirmier pivot, l’équipe mobile de la MDA et le fonds social pour financer les trajets des familles vers le soin.'
      ]
    },
    {
      id: 'noah-recap-savoirs6e',
      sourceGroup: 'noah',
      folder: 'fiches-recap',
      folderLabel: 'Fiches Récap Express (PDF)',
      badge: 'badge-gold',
      ext: 'PDF',
      sizeKB: 74.3,
      fileUrl: 'fichiers-noah/fiches-recap/fiche-recap-savoirs-fondamentaux-6e.pdf',
      title: 'Fiche récap — Les savoirs fondamentaux en sixième (2 pages)',
      subtitle: 'Synthèse flash : décret 10 mars 2026, accompagnement renforcé, fluence 128 mots/min, cycle 3',
      date: '23 déc. 2026',
      tags: ['Fiche récap', '6e', 'Savoirs fondamentaux', 'Révision flash'],
      keyStats: 'Format express 2 pages • Décret 2026-172 • Fluence 128 mots/min',
      lecture: [
        'Fiche récapitulative express sur les savoirs fondamentaux en sixième, à jour au 23 décembre 2026.',
        'Évolution clé : après les groupes de besoins de 2024 et les nouveaux programmes d’avril 2025, le décret n°2026-172 du 10 mars 2026 supprime l’obligation des groupes sur tout l’horaire et installe un accompagnement pédagogique renforcé souple en 6e et 5e, aux côtés des 25 heures d’enseignements et de Devoirs faits obligatoire.',
        'Chiffres DEPP : fluence moyenne de 128 mots par minute en 6e, part d’élèves les plus faibles ramenée de 31,7 pour cent en 2017 à 28,7 pour cent en 2026, mais forts écarts sociaux et aucun effet significatif mesuré des groupes figés en début de 4e.',
        'Phrase clé : ce qui compte n’est pas la forme du groupe mais la réponse ajustée à chaque besoin, révisée à chaque période et construite en continuité avec l’école.'
      ],
      analyse: [
        'Analyse flash et outil de présentation de la fiche Savoirs fondamentaux en 6e.',
        'Outil de développement express : vérifiez toujours que vous couvrez les 4 piliers — Liaison CM2-6e (CEC), Exploitation des évaluations nationales + fluence avant la Toussaint, Organisation flexible (groupes évolutifs + Devoirs faits intégré), et Suivi de cohorte jusqu’en 4e.',
        'Piège majeur à éviter : affirmer que les groupes de besoins sont toujours obligatoires sur l’intégralité de l’horaire — ils ont été assouplis et remplacés par le décret du 10 mars 2026.'
      ]
    }
  ];

  /* ======================== 4. COURS AUDIO DES 6 BLOCS PERDIR DU SITE ======================== */
  const SITE_COURSE_AUDIO = [
    {
      id: 'course-bloc1',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 1',
      badge: 'badge-blue',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 1 — Système éducatif, École inclusive & Réformes',
      subtitle: 'Chaîne institutionnelle, PPRE/PAP/PAI/PPS, REP/REP+, orientation et voie professionnelle',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 1', 'Institution', 'École inclusive', 'Orientation'],
      keyStats: 'Code éduc. L.112-1 & L.211-1 • Loi 2005 • Parcours Avenir & voie pro',
      lecture: [
        'Cours audio du Bloc 1 du programme PERDIR 2027 : le système éducatif français, l’école inclusive et les réformes du second degré.',
        'L’organisation repose sur une gouvernance déconcentrée : le Ministère définit la politique nationale, le Recteur de région académique pilote l’académie, le DASEN pilote le département et le chef d’établissement dirige l’EPLE autonome sous tutelle académique, en lien avec les corps d’inspection IA-IPR et IEN.',
        'L’école inclusive (loi du 11 février 2005, articles L.112-1 à L.112-5) distingue quatre dispositifs à ne jamais confondre : le PPRE pour les difficultés scolaires pédagogiques, le PAP pour les troubles durables des apprentissages après avis du médecin scolaire sans MDPH, le PAI pour un problème de santé ou allergie, et le PPS élaboré par la MDPH pour un handicap reconnu ouvrant droit à un AESH ou une ULIS, coordonnés via les PIAL et PAS.',
        'Les priorités nationales croisent consolidation des savoirs fondamentaux, éducation prioritaire (REP, REP+, Cités éducatives), mixité sociale mesurée par l’IPS, politique d’orientation Parcours Avenir / Parcoursup et transformation de la voie professionnelle (parcours en Y, RBDE, GPDS contre le décrochage).'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le Bloc 1 Institution & École inclusive.',
        'Angle concours : montrer que le chef d’établissement est un traducteur loyal et intelligent des politiques publiques nationales dans le contexte singulier de son territoire.',
        'Outil de développement pour une Note de synthèse : dans votre Partie 1, rattachez toujours la situation locale aux textes fondateurs (loi de 2005, Code de l’éducation, circulaires de rentrée) ; dans votre Partie 2, déclinez des parcours personnalisés coordonnant enseignants, PsyEN, AESH et familles.',
        'Outil de présentation orale : soyez capable d’expliquer en 20 secondes la différence exacte entre PPRE, PAP, PAI et PPS — c’est une question classique récurrente des jurys.'
      ]
    },
    {
      id: 'course-bloc2',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 2',
      badge: 'badge-indigo',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 2 — Gouvernance EPLE, Instances, Projet & DHG',
      subtitle: 'Autonomie (R.421-2 à R.421-54), CA, Commission permanente, Conseil pédagogique, TRMD/DHG',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 2', 'EPLE', 'DHG / TRMD', 'CA'],
      keyStats: 'Code éduc. R.421-2 à R.421-54 • Rejet DHG : nouveau CA sous 10 jours (R.421-9)',
      lecture: [
        'Cours audio du Bloc 2 : l’autonomie de l’EPLE, la gouvernance par les instances et le pilotage de la DHG.',
        'L’EPLE dispose de la personnalité morale et d’une autonomie pédagogique, éducative, administrative et financière. Le chef d’établissement porte une double casquette : organe exécutif de l’EPLE présidant le CA et représentant de l’État dans l’établissement.',
        'Le Conseil d’Administration (24 ou 30 membres en trois tiers) est la seule instance délibérative. La Commission permanente instruit les dossiers d’autonomie pédagogique. Le Conseil pédagogique (L.421-5) organise la concertation pédagogique et donne un avis sur la répartition de la DHG.',
        'La Dotation Horaire Globale, composée d’heures postes HP et d’heures supplémentaires années HSA, est traduite en Tableau de Répartition des Moyens par Discipline TRMD, présentée au conseil pédagogique puis votée en CA. En cas de rejet, le chef d’établissement convoque un nouveau CA sous 10 jours ; si un second rejet intervient, il arrête l’emploi de la DHG (article R.421-9).'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le Bloc 2 Gouvernance EPLE et DHG.',
        'Enjeu central : faire vivre une autonomie réelle et concertée. Une DHG bien préparée en amont avec les coordonnateurs et la commission permanente passe dans le dialogue plutôt que dans l’affrontement en CA.',
        'Outil de développement écrit : reliez toujours les choix de DHG (groupes, options, accompagnement, marge d’autonomie) aux axes prioritaires du Projet d’établissement et du Contrat d’objectifs.',
        'Outil de présentation orale : entraînez-vous à exposer la procédure exacte en cas de rejet de la DHG en CA avec calme, respect démocratique et rigueur réglementaire.'
      ]
    },
    {
      id: 'course-bloc3',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 3',
      badge: 'badge-cyan',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 3 — Finances de l’EPLE, M9-6, Op@le & RGP',
      subtitle: 'Séparation ordonnateur / agent comptable, budget, contrôle 30 jours, marchés publics et Cour des comptes',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 3', 'M9-6', 'Op@le', 'RGP 2023'],
      keyStats: 'Décret GBCP • M9-6 • Contrôle budgétaire 30 jours • Ord. 2022-408 (RGP)',
      lecture: [
        'Cours audio du Bloc 3 : la gestion financière et comptable de l’EPLE, la nomenclature M9-6, Op@le et la Responsabilité des Gestionnaires Publics.',
        'Le principe cardinal des finances publiques (décret GBCP et instruction M9-6) est la séparation stricte entre l’ordonnateur — le chef d’établissement qui engage, liquide et ordonnance — et l’agent comptable qui contrôle la régularité, recouvre et paie.',
        'Le budget, préparé avec le secrétaire général adjoint gestionnaire et voté en équilibre réel par le CA, devient exécutoire 30 jours après sa dernière réception par l’autorité académique et la collectivité via DEM’ACT. Les ajustements en cours d’exercice passent par des Décisions Budgétaires Modificatives DBM, et les achats respectent le Code de la commande publique dans le progiciel Op@le.',
        'Depuis janvier 2023, l’ordonnance n°2022-408 instaure le régime unifié de Responsabilité des Gestionnaires Publics (RGP) devant la chambre du contentieux de la Cour des comptes, sanctionnant toute faute grave causant un préjudice financier significatif.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur les finances de l’EPLE.',
        'Point de posture décisif : même sans être comptable, le chef d’établissement est ordonnateur et responsable. Le binôme chef d’établissement / secrétaire général (adjoint gestionnaire) et le dialogue loyal avec l’agent comptable garantissent la sécurité financière.',
        'Outil de développement en note de synthèse : montrez que le budget n’est pas une contrainte technique isolée mais la traduction financière du Projet d’établissement (crédits pédagogiques, fonds sociaux, voyages, projets culturels, soutenabilité du fonds de roulement).',
        'Outil de présentation orale : sachez expliquer en 30 secondes ce que change la RGP 2023 pour un proviseur ou un principal, et refusez toujours tout paiement irrégulier hors bon de commande préalable.'
      ]
    },
    {
      id: 'course-bloc4',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 4',
      badge: 'badge-emerald',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 4 — Management, Statut CGFP, PPCR & Collectivités',
      subtitle: 'Droits et obligations, protection fonctionnelle, droit de retrait, ATTEE (L.421-23), RPS',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 4', 'CGFP', 'ATTEE', 'PPCR'],
      keyStats: 'CGFP L.134-1 (protection fonctionnelle) • L.421-23 (autorité fonctionnelle ATTEE) • Décret 82-453 (droit retrait)',
      lecture: [
        'Cours audio du Bloc 4 : le management des équipes, le Code général de la fonction publique et le partenariat avec les collectivités territoriales.',
        'Le CGFP encadre les obligations des agents — neutralité, laïcité, probité, dignité, obéissance hiérarchique, discrétion et règles de cumul — ainsi que leurs droits : protection fonctionnelle (L.134-1) en cas d’atteinte dans l’exercice des fonctions, droit syndical, droit de grève et droit de retrait en cas de danger grave et imminent pour la vie ou la santé.',
        'L’évaluation des enseignants repose sur les rendez-vous de carrière PPCR avec appréciation croisée chef d’établissement et inspecteur, complétée par les entretiens professionnels des personnels BIATSS.',
        'Avec les collectivités territoriales — Département pour le collège, Région pour le lycée — la répartition est précise : la collectivité exerce l’autorité hiérarchique sur les agents techniques ATTEE, tandis que le chef d’établissement exerce l’autorité fonctionnelle sur leur organisation quotidienne dans l’EPLE (article L.421-23).'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le management RH et le statut.',
        'Enjeu de jury : démontrer une autorité sereine, respectueuse du droit statutaire et attentive aux conditions de travail (prévention des risques psychosociaux, DUERP, médiation).',
        'Outil de développement écrit et oral : face à tout conflit humain, appliquez une méthode en 4 temps — Écoute individuelle et factuelle, Rappel du cadre statutaire et de l’intérêt des élèves, Médiation / accompagnement (inspection, RH de proximité), et si nécessaire rapport circonstancié à l’autorité académique.',
        'Réflexe juridique : face à un désaccord avec un agent ATTEE, passez toujours par un dialogue constructif avec le responsable de la collectivité dans le cadre de la convention, sans confondre autorité fonctionnelle et pouvoir disciplinaire hiérarchique.'
      ]
    },
    {
      id: 'course-bloc5',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 5',
      badge: 'badge-rose',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 5 — Laïcité, Valeurs républicaines, Sécurité & Discipline',
      subtitle: 'Loi 2004 (L.141-5-1), Vademecum Laïcité, pHARe, PPMS unifié, échelle des sanctions & mesure conservatoire',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 5', 'Laïcité', 'Discipline', 'Sécurité'],
      keyStats: 'L.141-5-1 (dialogue obligatoire) • Exclusion CE max 8 jours (R.511-13) • Mesure conservatoire (D.511-33)',
      lecture: [
        'Cours audio du Bloc 5 : laïcité, valeurs de la République, sécurité et procédures disciplinaires en EPLE.',
        'La loi du 15 mars 2004 (article L.141-5-1) interdit le port de signes ou tenues manifestant ostensiblement une appartenance religieuse. Toute situation impose une phase préalable de dialogue pédagogique avec l’élève et sa famille, le signalement dans Faits établissement, l’appui possible de l’Équipe Académique Valeurs de la République EAVR, et la saisine du conseil de discipline uniquement en cas de refus persistant.',
        'En matière disciplinaire (R.511-12 à R.511-44), il faut distinguer punitions scolaires et sanctions disciplinaires. Le chef d’établissement peut prononcer seul avertissement, blâme, mesure de responsabilisation jusqu’à 20 heures, ou exclusion temporaire de la classe ou de l’établissement jusqu’à 8 jours maximum. Seul le conseil de discipline peut prononcer l’exclusion définitive.',
        'En attente du conseil de discipline, la mesure conservatoire (D.511-33) n’est pas une sanction et impose d’assurer la continuité pédagogique. Toute procédure respecte les principes de légalité, proportionnalité, individualisation, contradictoire et, depuis juillet 2025, le droit de l’élève de garder le silence.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur la laïcité, la sécurité et la discipline.',
        'Posture attendue : incarner les valeurs de la République avec fermeté, calme et pédagogie — ni faiblesse, ni escalade passionnelle. La laïcité est présentée comme un principe de liberté et de protection de tous les élèves.',
        'Outil de présentation en cas pratique disciplinaire : vérifiez toujours les 5 garanties juridiques (faits matérialisés, délai de défense, contradictoire, proportionnalité/individualisation, notification motivée avec voies et délais de recours devant le Recteur).',
        'Rappel de sûreté : articulez toujours réponse disciplinaire ferme et travail éducatif de fond en CESCE, EVARS et pHARe.'
      ]
    },
    {
      id: 'course-bloc6',
      sourceGroup: 'site',
      folder: 'cours-perdir',
      folderLabel: 'Cours PERDIR — Bloc 6',
      badge: 'badge-gold',
      ext: 'COURS',
      sizeKB: null,
      fileUrl: 'programme.html',
      title: 'Bloc 6 — Droit administratif, Responsabilités & Numérique (RGPD/IA)',
      subtitle: 'Hiérarchie des normes, DEM’ACT (15j/30j), faute de service (L.911-4), Art. 40 CPP, IP/CRIP, RGPD & IA',
      date: 'Programme PERDIR 2027',
      tags: ['Bloc 6', 'Droit', 'Art. 40 CPP', 'RGPD / IA'],
      keyStats: 'DEM’ACT : 15j non budgétaire / 30j budget • Délégation R.421-13 (4 critères) • Art. 40 CPP sans délai',
      lecture: [
        'Cours audio du Bloc 6 : la sécurité juridique des actes, les responsabilités du chef d’établissement et la gouvernance numérique.',
        'Le chef d’établissement agit dans le respect de la hiérarchie des normes : Constitution, traités, lois, décrets, arrêtés, circulaires. Les actes du CA télétransmis via DEM’ACT deviennent exécutoires après 15 jours pour les actes non budgétaires et 30 jours pour les actes budgétaires (articles L.421-14 et R.421-54).',
        'Une délégation de signature (R.421-13) vers l’adjoint ou le gestionnaire doit impérativement être écrite, nominative, précise et publiée ; le chef d’établissement conserve sa responsabilité. Sur le plan administratif, l’article L.911-4 substitue la responsabilité de l’État à celle de l’agent en cas de faute de service, sauf faute personnelle détachable.',
        'Sur le plan pénal, l’article 40 du Code de procédure pénale impose d’aviser sans délai le Procureur de la République de tout crime ou délit connu dans les fonctions, distinct de l’Information Préoccupante (IP) adressée à la CRIP du département pour un mineur en danger. Enfin, la gouvernance numérique impose le respect du RGPD avec le DPD académique et l’encadrement éthique et pédagogique de l’intelligence artificielle.'
      ],
      analyse: [
        'Analyse, développement et outils de présentation sur le cadre juridique et les responsabilités.',
        'Atout décisif au concours : prouver que vous savez sécuriser juridiquement chaque décision d’établissement pour protéger les élèves, les personnels et l’institution.',
        'Outil mnémotechnique à placer dans vos copies et à l’oral : les 4 critères de la délégation de signature (Écrite, Nominative, Précise, Publiée), les 2 délais DEM’ACT (15 jours / 30 jours), et la boussole protection de l’enfance (IP à la CRIP = danger/risque ; Art. 40 au Procureur = crime/délit ou danger grave immédiat, jamais d’enquête soi-même).',
        'Ouverture contemporaine valorisée en 2027 : intégrer systématiquement les enjeux de RGPD, de cybersécurité (plan de continuité après cyberattaque) et d’encadrement de l’IA générative dans le projet d’évaluation et la charte informatique.'
      ]
    }
  ];

  global.NOAH_LIBRARY = {
    documents: NOAH_DOCUMENTS,
    siteCourses: SITE_COURSE_AUDIO,
    allAudioItems: [...NOAH_DOCUMENTS, ...SITE_COURSE_AUDIO]
  };
})(window);
