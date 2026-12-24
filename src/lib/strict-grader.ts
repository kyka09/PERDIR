import type {
  RedFlagCategory,
  RedFlagSeverity,
  RedFlagViolation,
  StrictCorrectionFeedback,
  SubjectCoherenceCheck,
} from './types';

interface KnownSessionSignature {
  id: string;
  year: number | null;
  label: string;
  rubric: string[];
  patterns: RegExp[];
}

const KNOWN_SESSIONS: KnownSessionSignature[] = [
  {
    id: 'annale-2019-interne',
    year: 2019,
    label: 'Session 2019 — LPO A, Cordées de la réussite & mobilité en baccalauréat professionnel',
    rubric: [
      'Posture de chef d’établissement en LPO & respect de la voie hiérarchique',
      'Cadre juridique, budgétaire (CA, M9-6, autonomie FSE) et compétences Région/État',
      'Pilotage des Cordées de la réussite, égalité des chances et mobilité bac pro',
      'Coéducation avec les familles et respect du statut des personnels (ORS/IMP/HSE)',
      'Qualité rédactionnelle, anonymat et opérationnalité du plan d’action',
    ],
    patterns: [
      /\blpo\s*a\b/i,
      /cord[eé]es?\s+de\s+la\s+r[eé]ussite/i,
      /mobilit[eé]\s+(internationale|europ[eé]enne|en\s+bac|des\s+[eé]l[eè]ves|professionnelle)/i,
      /bac(calaur[eé]at)?\s+pro(fessionnel)?/i,
      /\bpfmp\b|erasmus/i,
    ],
  },
  {
    id: 'annale-2026-interne',
    year: 2026,
    label: 'Session 2026 — Pilotage de l’orientation en collège rural (Parcours Avenir)',
    rubric: [
      'Posture de principal·e de collège rural et leadership éducatif',
      'Cadre juridique de l’orientation (Parcours Avenir, dialogue familles, PsyEN)',
      'Analyse des inégalités territoriales et sociales (IPS, auto-censure)',
      'Gouvernance EPLE (Conseil pédagogique, CA, liaison collège-lycée)',
      'Opérationnalité, calendrier et indicateurs de suivi',
    ],
    patterns: [
      /coll[eè]ge\s+rural/i,
      /parcours\s+avenir/i,
      /orientation\s+post-?3[eè]/i,
      /affectation\s+en\s+(seconde|2de|cap|lyc[eé]e)/i,
    ],
  },
  {
    id: 'annale-2025-interne',
    year: 2025,
    label: 'Session 2025 — Conseil pédagogique, auto-évaluation (CEE) & réussite en lycée polyvalent',
    rubric: [
      'Posture rassembleuse de proviseur·e de lycée polyvalent (GT + Pro)',
      'Maîtrise du Conseil pédagogique (L.421-5) et de la liberté pédagogique (L.912-1-1)',
      'Exploitation des indicateurs (IVAL, InserJeunes, taux d’accès)',
      'Articulation avec la démarche CEE et le projet d’établissement',
      'Clarté rédactionnelle et réalisme calendaire',
    ],
    patterns: [
      /auto-?[eé]valuation/i,
      /conseil\s+d['’][eé]valuation\s+de\s+l['’][eé]cole|\bcee\b/i,
      /\binserjeunes\b|\bival\b/i,
    ],
  },
  {
    id: 'annale-2024-interne',
    year: 2024,
    label: 'Session 2024 — Conseil école-collège & savoirs fondamentaux en 6e',
    rubric: [
      'Co-pilotage loyal Principal / IEN (L.401-4)',
      'Analyse des évaluations nationales de 6e et de la fluence',
      'Continuité cycle 3 (CM2-6e, PPRE passerelle, Devoirs faits)',
      'Respect du circuit institutionnel (CEC, Conseil pédagogique, CA)',
      'Style administratif et indicateurs mesurables',
    ],
    patterns: [
      /conseil\s+[eé]cole-?coll[eè]ge|\bcec\b/i,
      /fluence/i,
      /liaison\s+cm2-?6[eè]/i,
      /\bcycle\s*3\b/i,
    ],
  },
];

export const FREE_SUBJECT_RUBRIC = [
  'Respect strict de l’anonymat, de la commande et de la posture de chef d’établissement',
  'Sécurité juridique, statutaire (RH/ORS) et budgétaire (CA, M9-6, FSE)',
  'Respect des compétences institutionnelles (État / Collectivités) et principes du service public',
  'Gouvernance EPLE, problématisation et plan apparent structuré',
  'Opérationnalité du plan d’action, calendrier, indicateurs et qualité rédactionnelle',
];

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?\n])\s+|\r?\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);
}

function clipQuote(segment: string, maxLen = 190): string {
  const clean = segment.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

export function detectSubjectCoherence(
  text: string,
  selectedAnnaleId: string,
  selectedAnnaleTitle: string
): { coherence: SubjectCoherenceCheck; effectiveTitle: string; effectiveRubric: string[] | null } {
  let best: { session: KnownSessionSignature; hits: number } | null = null;
  for (const s of KNOWN_SESSIONS) {
    const hits = s.patterns.reduce((acc, rx) => acc + (rx.test(text) ? 1 : 0), 0);
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { session: s, hits };
    }
  }

  const isFreeSelection = selectedAnnaleId === '__libre__' || !selectedAnnaleId;

  if (isFreeSelection) {
    const detectedLabel =
      best && best.hits >= 2
        ? best.session.label
        : selectedAnnaleTitle && selectedAnnaleTitle !== 'Autre session / Sujet libre'
          ? selectedAnnaleTitle
          : best
            ? best.session.label
            : 'Sujet libre (analyse réglementaire et managériale générale)';
    return {
      coherence: {
        sujet_selectionne: selectedAnnaleTitle || 'Autre session / Sujet libre',
        sujet_detecte: detectedLabel,
        coherent: true,
      },
      effectiveTitle: detectedLabel,
      effectiveRubric: best ? best.session.rubric : FREE_SUBJECT_RUBRIC,
    };
  }

  // Check if selected subject clearly conflicts with detected session
  const selectedYearMatch = selectedAnnaleTitle.match(/\b(20\d{2})\b/);
  const selectedYear = selectedYearMatch ? Number(selectedYearMatch[1]) : null;
  const copyExplicitYear = text.match(/\bsession\s+(20\d{2})\b/i)?.[1];

  if (best && best.hits >= 2 && best.session.id !== selectedAnnaleId && best.session.year !== selectedYear) {
    return {
      coherence: {
        sujet_selectionne: selectedAnnaleTitle,
        sujet_detecte: best.session.label,
        coherent: false,
        alerte: `Décalage de sujet détecté : vous avez sélectionné « ${selectedAnnaleTitle} », mais la copie correspond manifestement à « ${best.session.label} ». Le correcteur a automatiquement basculé sur le sujet détecté pour ne pas appliquer une grille erronée.`,
      },
      effectiveTitle: best.session.label,
      effectiveRubric: best.session.rubric,
    };
  }

  if (copyExplicitYear && selectedYear && Number(copyExplicitYear) !== selectedYear) {
    const detectedLabel = `Session ${copyExplicitYear} (détectée dans la copie)`;
    return {
      coherence: {
        sujet_selectionne: selectedAnnaleTitle,
        sujet_detecte: detectedLabel,
        coherent: false,
        alerte: `Décalage d’année détecté : sujet sélectionné ${selectedYear}, mais la copie mentionne la session ${copyExplicitYear}. Bascule automatique en analyse adaptée au texte fourni.`,
      },
      effectiveTitle: detectedLabel,
      effectiveRubric: FREE_SUBJECT_RUBRIC,
    };
  }

  return {
    coherence: {
      sujet_selectionne: selectedAnnaleTitle,
      sujet_detecte: best && best.hits >= 2 ? best.session.label : selectedAnnaleTitle,
      coherent: true,
    },
    effectiveTitle: selectedAnnaleTitle,
    effectiveRubric: null,
  };
}

interface RedFlagRule {
  id: string;
  categorie: RedFlagCategory;
  severite: RedFlagSeverity;
  match: (sentence: string, fullText: string) => boolean;
  regle_violee: string;
  correction_attendue: string;
}

const RED_FLAG_RULES: RedFlagRule[] = [
  // 1. RUPTURE D'ANONYMAT
  {
    id: 'anonymat-signature-identite',
    categorie: 'Anonymat',
    severite: 'eliminatoire',
    match: (s) =>
      /(sign[eé]\s*:|signature\s*:|je\s+m['’]appelle|mon\s+nom\s+est|candidat\s+n[°o]|matricule\s*:)/i.test(s) ||
      /(cordialement|bien\s+à\s+vous|sinc[eè]res\s+salutations|respectueusement)\s*,?\s*[A-ZÉÈÊÀÂÎÔÙ][a-zà-ÿ-]+\s+[A-ZÉÈÊÀÂÎÔÙ]{2,}/.test(s) ||
      /^(de|[eé]metteur|r[eé]dig[eé]\s+par)\s*:\s*(m\.|mme|monsieur|madame)?\s*[A-ZÉÈÊÀÂÎÔÙ][a-zà-ÿ-]+\s+[A-ZÉÈÊÀÂÎÔÙ][A-Za-zÀ-ÿ-]+/.test(s) ||
      /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(s) ||
      /\b0[67](?:[\s.-]?\d{2}){4}\b/.test(s),
    regle_violee:
      'Principe impératif d’anonymat des épreuves écrites du concours PERDIR (règlement général des concours de la fonction publique) : toute mention nominative, signature, adresse électronique ou signe distinctif identifiant le candidat entraîne l’annulation de la copie (note 0/20).',
    correction_attendue:
      'Utiliser exclusivement la fonction anonyme indiquée dans la commande (ex. « Le proviseur adjoint du LPO A ») sans aucun nom propre, prénom, signature manuscrite ni coordonnée personnelle.',
  },
  // 2. GESTION DE FAIT / FSE / MDL / COOPÉRATIVE
  {
    id: 'budget-gestion-de-fait-fse',
    categorie: 'Budget/FSE',
    severite: 'eliminatoire',
    match: (s) =>
      /(fse|foyer\s+socio-?[eé]ducatif|mdl|maison\s+des\s+lyc[eé]ens|coop[eé]rative\s+scolaire)/i.test(s) &&
      /(puiser|taper|pr[eé]lever|r[eé]quisitionner|utiliser\s+les\s+(fonds|r[eé]serves|caisses)|transf[eé]rer|financer|payer|prendre\s+(dans|sur)|ponctionner|fl[eé]cher|mobiliser\s+la\s+tr[eé]sorerie|obliger\s+le\s+fse)/i.test(s),
    regle_violee:
      'Interdiction absolue de la gestion de fait et autonomie des associations loi 1901 (Code de l’éducation, instruction budgétaire M9-6, juridiction financière) : le chef d’établissement ne peut jamais disposer des fonds du FSE ou de la MDL, ni les intégrer/prélever pour financer des dépenses de l’EPLE.',
    correction_attendue:
      'Respecter strictement l’autonomie associative du FSE/MDL. Pour un cofinancement légal (ex. mobilité), solliciter les crédits dédiés (Erasmus+, subventions Région, fonds sociaux en commission, budget EPLE voté en CA) et formaliser toute participation associative par délibération autonome de l’association.',
  },
  // 3. ENGAGEMENT BUDGÉTAIRE SANS VOTE DU CA
  {
    id: 'budget-sans-vote-ca',
    categorie: 'Budget/FSE',
    severite: 'majeure',
    match: (s) =>
      /(sans\s+(attendre|passer\s+par|consulter|l['’]accord|vote\s+du)\s+(le\s+)?(ca|conseil\s+d['’]administration)|passer\s+outre\s+(le\s+)?(ca|conseil\s+d['’]administration)|engager\s+(les\s+|des\s+)?(fonds|cr[eé]dits|d[eé]penses)\s+(imm[eé]diatement|directement|sans\s+vote)|modifier\s+le\s+budget\s+sans\s+(ca|dbm)|d[eé]cision\s+budg[eé]taire\s+unilat[eé]rale)/i.test(s),
    regle_violee:
      'Art. R.421-20 et R.421-59 du Code de l’éducation : le Conseil d’administration vote seul le budget et les décisions budgétaires modificatives (DBM). L’ordonnateur ne peut engager aucune dépense hors autorisation budgétaire régulière.',
    correction_attendue:
      'Inscrire le plan de financement et la convention à l’ordre du jour du CA (avec avis de la commission permanente si nécessaire) et préparer une DBM avec l’adjoint gestionnaire avant tout engagement comptable.',
  },
  // 4. FONDS SOCIAUX HORS COMMISSION / DÉTOURNÉS
  {
    id: 'budget-fonds-sociaux-illegaux',
    categorie: 'Budget/FSE',
    severite: 'majeure',
    match: (s) =>
      /fonds\s+socia(l|ux)/i.test(s) &&
      /(sans\s+commission|hors\s+commission|directement|discr[eé]tionnairement|automatiquement|pour\s+financer\s+(tout|l['’]ensemble|le\s+voyage\s+collectif|le\s+dispositif)|verser\s+au\s+fse|r[eé]quisitionner|r[eé]partir\s+en\s+parts\s+[eé]gales)/i.test(s),
    regle_violee:
      'Circulaire n° 2017-1225 relative aux fonds sociaux en EPLE : les aides sont strictement individuelles, attribuées après instruction confidentielle par l’assistante sociale et avis de la commission des fonds sociaux — jamais pour un financement collectif ou sans commission.',
    correction_attendue:
      'Saisir la commission des fonds sociaux sur dossiers individuels anonymisés instruits avec l’assistante de service social pour aider ponctuellement les familles en difficulté.',
  },
  // 5. ILLÉGALITÉ RH : HEURES BÉNÉVOLES / IMPOSÉES HORS ORS
  {
    id: 'rh-heures-benevoles-imposees',
    categorie: 'RH',
    severite: 'majeure',
    match: (s) =>
      /(b[eé]n[eé]vole(s|ment)?|gratuitement|sans\s+r[eé]mun[eé]ration|sans\s+(hse|imp|indemnit[eé])|hors\s+ors\s+sans|imposer\s+(des\s+|les\s+)?heures|obliger\s+les\s+(enseignants|professeurs|personnels)\s+[àa]\s+(encadrer|accompagner|participer|assurer|travailler|donner|venir)|heures\s+suppl[eé]mentaires\s+non\s+pay[eé]es|sur\s+leur\s+temps\s+libre\s+(obligatoire|impos[eé]))/i.test(s),
    regle_violee:
      'Décret n° 2014-940 relatif aux obligations réglementaires de service (ORS) des enseignants et Code général de la fonction publique : le chef d’établissement ne peut imposer ni bénévolat ni heures supplémentaires non rémunérées hors ORS.',
    correction_attendue:
      'Mobiliser les personnels sur la base du volontariat et mobiliser les leviers statutaires légaux : IMP, HSE, Pacte enseignant, ou pondération/aménagement de service validé dans le cadre de la DHG.',
  },
  // 6. ILLÉGALITÉ RH / DISCIPLINE HORS COMPÉTENCE
  {
    id: 'rh-sanction-hors-competence',
    categorie: 'RH',
    severite: 'majeure',
    match: (s) =>
      /(sanctionner\s+(les\s+|un\s+)?(enseignants|professeurs|personnels)|bl[aâ]me\s+(au|aux)\s+(professeur|enseignant)|retenue\s+sur\s+salaire\s+pour\s+refus|exclure\s+d[eé]finitivement\s+(un\s+[eé]l[eè]ve\s+)?sans\s+conseil\s+de\s+discipline|exclusion\s+temporaire\s+de\s+(10|15|20|30)\s+jours|sanction\s+collective|z[eé]ro\s+disciplinaire|baisser\s+la\s+note)/i.test(s),
    regle_violee:
      'Art. R.511-13 et R.511-14 du Code de l’éducation (pouvoir disciplinaire borné : max 8 jours pour le chef d’établissement, exclusion définitive réservée au conseil de discipline) et CGFP (pouvoir disciplinaire sur les personnels titulaires réservé au Recteur/Ministre).',
    correction_attendue:
      'Respecter strictement l’échelle des sanctions et les compétences disciplinaires : dialogue professionnel/rapport hiérarchique au Recteur pour un personnel ; procédure contradictoire et conseil de discipline pour les fautes graves d’élèves.',
  },
  // 7. ARRÊTÉ ILLÉGAL PRIS PAR UN CHEF D'ÉTABLISSEMENT
  {
    id: 'gouvernance-arrete-illegal',
    categorie: 'Gouvernance',
    severite: 'majeure',
    match: (s) =>
      /(prendre\s+un\s+arr[eê]t[eé]|par\s+arr[eê]t[eé]\s+(du\s+proviseur|du\s+principal|du\s+chef|interne|d['’][eé]tablissement)|arr[eê]t[eé]\s+(interne|de\s+direction|du\s+lpo|du\s+lyc[eé]e|du\s+coll[eè]ge)|promulguer\s+un\s+arr[eê]t[eé]|signer\s+un\s+arr[eê]t[eé])/i.test(s),
    regle_violee:
      'Art. R.421-10 du Code de l’éducation : un chef d’établissement n’est pas une autorité administrative disposant du pouvoir de prendre un « arrêté » (prérogative du ministre, recteur, préfet ou maire). Un tel acte est entaché d’incompétence et nul de plein droit.',
    correction_attendue:
      'Prendre des décisions d’organisation interne (notes de service) ou soumettre des résolutions/conventions à la délibération du Conseil d’administration (art. R.421-20).',
  },
  // 8. CONTOURNEMENT DES INSTANCES / CONVENTIONS SANS CA
  {
    id: 'gouvernance-contournement-instances',
    categorie: 'Gouvernance',
    severite: 'majeure',
    match: (s) =>
      /(signer\s+(la\s+|une\s+)?convention\s+sans\s+(le\s+)?(ca|conseil\s+d['’]administration)|court-?circuiter\s+(le\s+)?(ca|conseil\s+p[eé]dagogique|les\s+instances)|se\s+passer\s+du\s+(ca|conseil\s+p[eé]dagogique)|sans\s+consulter\s+(le\s+conseil\s+p[eé]dagogique|les\s+instances)|imposer\s+au\s+conseil\s+p[eé]dagogique)/i.test(s),
    regle_violee:
      'Art. L.421-4, L.421-5 et R.421-20 du Code de l’éducation : toute convention (Cordées de la réussite, mobilité, partenariat) et toute modification du projet d’établissement requièrent l’autorisation/délibération du CA après préparation en Conseil pédagogique.',
    correction_attendue:
      'Associer le Conseil pédagogique en amont pour la dimension pédagogique, puis faire voter l’autorisation de signature de la convention et le volet projet d’établissement en CA.',
  },
  // 9. INCOMPÉTENCE TERRITORIALE : RÉGION / DÉPARTEMENT SUR LA PÉDAGOGIE
  {
    id: 'collectivite-pedagogie-hors-competence',
    categorie: 'Collectivité',
    severite: 'majeure',
    match: (s) =>
      /(r[eé]gion|conseil\s+r[eé]gional|d[eé]partement|conseil\s+d[eé]partemental|collectivit[eé]\s+territoriale)/i.test(s) &&
      /(p[eé]dagogi(e|que)|programmes?\s+scolaires?|recruter\s+des\s+(enseignants|professeurs)|affecter\s+les\s+(professeurs|enseignants)|[eé]valuer\s+les\s+[eé]l[eè]ves|noter\s+les\s+[eé]l[eè]ves|piloter\s+les\s+enseignements|contenus\s+p[eé]dagogiques|d[eé]cider\s+des\s+cours|g[eé]rer\s+les\s+emplois\s+du\s+temps|d[eé]finir\s+le\s+projet\s+p[eé]dagogique|nommer\s+des\s+professeurs)/i.test(s),
    regle_violee:
      'Art. L.214-6 (Région / lycées) et L.213-2 (Département / collèges) du Code de l’éducation : la collectivité territoriale de rattachement gère la construction, l’entretien, l’équipement matériel et les agents ATTEE — jamais la pédagogie, les programmes ni les personnels enseignants (compétence exclusive de l’État).',
    correction_attendue:
      'Solliciter la Région uniquement dans son champ légal de compétences (bourses de mobilité, équipement numérique/plateaux techniques, locaux, restauration, transport, subventions de projets) et laisser le pilotage pédagogique à l’EPLE et à l’État.',
  },
  // 10. CONFUSION DÉPARTEMENT / RÉGION EN LYCÉE
  {
    id: 'collectivite-confusion-departement-lycee',
    categorie: 'Collectivité',
    severite: 'majeure',
    match: (s, fullText) =>
      /(lyc[eé]e|\blpo\b)/i.test(fullText) &&
      /(d[eé]partement|conseil\s+d[eé]partemental)/i.test(s) &&
      /(collectivit[eé]\s+de\s+rattachement|tutelle\s+du\s+lyc[eé]e|financer\s+le\s+lyc[eé]e|b[aâ]timents\s+du\s+(lyc[eé]e|lpo)|agents\s+du\s+(lyc[eé]e|lpo))/i.test(s),
    regle_violee:
      'Art. L.214-6 du Code de l’éducation : la collectivité de rattachement des lycées et LPO est la Région, et non le Département (compétent pour les collèges, art. L.213-2).',
    correction_attendue:
      'Identifier correctement la Région comme collectivité de rattachement du LPO.',
  },
  // 11. EXCLUSION DES FAMILLES / REFUS DE COÉDUCATION
  {
    id: 'service-public-exclusion-familles',
    categorie: 'Service public',
    severite: 'majeure',
    match: (s) =>
      /(exclure\s+les\s+(familles|parents)|[eé]carter\s+les\s+(familles|parents)|tenir\s+les\s+(familles|parents)\s+[àa]\s+l['’][eé]cart|sans\s+(informer|consulter|l['’]accord|autorisation)\s+(des?\s+|les?\s+)?(familles|parents)|contourner\s+les\s+(familles|parents)|ne\s+pas\s+(associer|informer|impliquer)\s+les\s+(familles|parents)|passer\s+outre\s+(l['’]avis|le\s+refus)\s+des\s+(familles|parents))/i.test(s),
    regle_violee:
      'Art. L.111-4 du Code de l’éducation (principe de coéducation) et responsabilité civile pour les élèves mineurs : les parents sont membres de plein droit de la communauté éducative et leur autorisation écrite est obligatoire pour toute sortie/mobilité.',
    correction_attendue:
      'Associer activement les familles (réunions d’information accessibles, médiation, représentants de parents au CA) et recueillir systématiquement l’accord écrit des responsables légaux.',
  },
  // 12. RENDRE OBLIGATOIRE UN DISPOSITIF VOLONTAIRE
  {
    id: 'service-public-dispositif-volontaire-obligatoire',
    categorie: 'Service public',
    severite: 'majeure',
    match: (s) =>
      /(cord[eé]es?|mobilit[eé]|stage\s+[àa]\s+l['’][eé]tranger|tutorat|dispositif\s+d['’]accompagnement)/i.test(s) &&
      /(rendre\s+obligatoire|rendu\s+obligatoire|obligatoire\s+pour\s+tous|imposer\s+[àa]\s+tous|contraindre\s+les\s+[eé]l[eè]ves|participation\s+obligatoire|sanctionner\s+(tout\s+|le\s+)?refus)/i.test(s),
    regle_violee:
      'Principe de légalité et textes régissant les Cordées de la réussite et la mobilité internationale : ces dispositifs reposent strictement sur le volontariat des élèves et des familles et ne peuvent être rendus obligatoires ni sanctionnés en cas de refus.',
    correction_attendue:
      'Promouvoir l’adhésion volontaire par la levée des freins (information, accompagnement financier, témoignages de pairs, rassurement des familles).',
  },
  // 13. SÉLECTION DISCRIMINATOIRE / ATTEINTE À L'ÉGALITÉ
  {
    id: 'service-public-discrimination-boursiers',
    categorie: 'Service public',
    severite: 'majeure',
    match: (s) =>
      /([eé]carter\s+les\s+(boursiers|[eé]l[eè]ves\s+en\s+difficult[eé]|filles|gar[cç]ons)|r[eé]server\s+(uniquement|exclusivement)\s+aux\s+(meilleurs|non-?boursiers|gar[cç]ons|filles|familles\s+ais[eé]es)|s[eé]lectionner\s+selon\s+(l['’]origine|le\s+revenu|le\s+sexe|la\s+nationalit[eé])|exclure\s+les\s+boursiers|filtrer\s+les\s+[eé]l[eè]ves\s+boursiers|privil[eé]gier\s+les\s+non-?boursiers)/i.test(s),
    regle_violee:
      'Principe constitutionnel d’égalité devant le service public d’éducation (art. L.111-1 du Code de l’éducation) et charte nationale des Cordées de la réussite (qui visent prioritairement les élèves boursiers et issus de milieux modestes ou ruraux/QPV).',
    correction_attendue:
      'Garantir un accès équitable et inclusif, avec attention prioritaire portée aux élèves boursiers, décrocheurs potentiels et jeunes filles dans les filières sous-représentées.',
  },
  // 14. RUPTURE DE LA VOIE HIÉRARCHIQUE (SAUTER LE CHEF D'ÉTABLISSEMENT)
  {
    id: 'posture-sauter-chef-etablissement',
    categorie: 'Posture',
    severite: 'majeure',
    match: (s) =>
      /(sans\s+(en\s+)?(informer|avertir|passer\s+par|l['’]accord\s+du)\s+(le\s+)?(proviseur|principal|chef\s+d['’][eé]tablissement)|en\s+contournant\s+(le\s+)?(proviseur|principal|chef\s+d['’][eé]tablissement)|court-?circuiter\s+(le\s+)?(proviseur|principal|direction)|directement\s+au\s+(recteur|ministre|ia-?dasen)\s+sans\s+(passer|informer)|[àa]\s+l['’]insu\s+du\s+(proviseur|principal|chef))/i.test(s),
    regle_violee:
      'Obligation d’obéissance et de respect de la voie hiérarchique (Code général de la fonction publique, art. L.121-10 ; art. R.421-13 du Code de l’éducation) : l’adjoint seconde le chef d’établissement sous son autorité et ne saisit jamais l’autorité académique sans son aval.',
    correction_attendue:
      'Travailler en loyauté totale avec le chef d’établissement : lui soumettre la note/proposition pour arbitrage avant toute transmission par voie hiérarchique à l’IA-DASEN ou au Recteur.',
  },
  // 15. POSTURE HIÉRARCHIQUE FAUTIVE ENVERS L'IA-DASEN / RECTEUR
  {
    id: 'posture-dicter-dasen-recteur',
    categorie: 'Posture',
    severite: 'majeure',
    match: (s) =>
      /(ia-?dasen|dasen|recteur|rectrice|directeur\s+acad[eé]mique|autorit[eé]\s+acad[eé]mique)/i.test(s) &&
      /(j['’]exige|exigeons|je\s+vous\s+(ordonne|impose|demande\s+imp[eé]rativement|enjoins)|vous\s+devez\s+(imp[eé]rativement|absolument|d[eé]bloquer|allouer|prononcer|lire)|dicter\s+(son|votre)\s+discours|voici\s+le\s+discours\s+que\s+vous|sous\s+(24|48|72)\s*h|d[eé]lai\s+imp[eé]ratif|faute\s+de\s+quoi|ultimatum|allouer\s+imm[eé]diatement\s+un\s+budget)/i.test(s),
    regle_violee:
      'Devoir de loyauté, déférence administrative et respect de l’autorité hiérarchique (CGFP) : un personnel de direction ne donne jamais d’ordre, d’ultimatum ou de discours imposé à l’IA-DASEN ou au Recteur.',
    correction_attendue:
      'Adopter une posture loyale et constructive : « Je soumets à votre bienveillante attention… », « Je vous propose des éléments de langage… », « Je sollicite votre arbitrage / un accompagnement en moyens ».',
  },
  // 16. TON FAMILIER / MANQUE DE RÉSERVE
  {
    id: 'posture-ton-familier',
    categorie: 'Posture',
    severite: 'majeure',
    match: (s) =>
      /(\bsalut\b|\bcoucou\b|ras-?le-?bol|n['’]importe\s+quoi|incomp[eé]tents?|scandaleux\s+de\s+la\s+part\s+du\s+(rectorat|minist[eè]re|dasen)|merci\s+de\s+te\s+bouger|tu\s+dois\s+(valider|signer|payer))/i.test(s),
    regle_violee:
      'Codes de la rédaction administrative et devoir de réserve d’un cadre supérieur de la fonction publique d’État.',
    correction_attendue:
      'Employer un registre administratif soutenu, mesuré, neutre et institutionnel en toute circonstance.',
  },
];

export function scanRedFlags(text: string): RedFlagViolation[] {
  const sentences = splitIntoSentences(text);
  const found: RedFlagViolation[] = [];
  const seenRuleIds = new Set<string>();

  for (const rule of RED_FLAG_RULES) {
    for (const sentence of sentences) {
      if (rule.match(sentence, text)) {
        if (!seenRuleIds.has(rule.id)) {
          seenRuleIds.add(rule.id);
          found.push({
            categorie: rule.categorie,
            severite: rule.severite,
            extrait: clipQuote(sentence),
            regle_violee: rule.regle_violee,
            correction_attendue: rule.correction_attendue,
          });
        }
        break;
      }
    }
  }

  return found;
}

export function applyRedFlagCeilings(
  rawScore: number,
  violations: RedFlagViolation[]
): { finalScore: number; plafond: string | null } {
  const hasAnonymityBreach = violations.some((v) => v.categorie === 'Anonymat');
  const eliminatoireCount = violations.filter((v) => v.severite === 'eliminatoire').length;
  const totalGrave = violations.length;

  let score = rawScore;
  let plafond: string | null = null;

  if (hasAnonymityBreach) {
    return {
      finalScore: 0,
      plafond: 'Plafond éliminatoire 0/20 — Rupture d’anonymat détectée (annulation réglementaire de la copie).',
    };
  }

  // Deduct for each violation
  score -= eliminatoireCount * 5.0 + (totalGrave - eliminatoireCount) * 2.5;

  if (totalGrave >= 6) {
    score = Math.min(score, 2.0);
    plafond = `Plafond 2/20 — Accumulation critique de ${totalGrave} fautes juridiques, statutaires ou de posture graves.`;
  } else if (totalGrave >= 4) {
    score = Math.min(score, 3.5);
    plafond = `Plafond 3,5/20 — Accumulation de ${totalGrave} fautes juridiques/statutaires majeures.`;
  } else if (totalGrave >= 2 || eliminatoireCount >= 1) {
    score = Math.min(score, 5.0);
    plafond = `Plafond 5/20 — Au moins 2 fautes juridiques/statutaires graves (ou faute éliminatoire) détectées.`;
  } else if (totalGrave === 1) {
    score = Math.min(score, 9.0);
    plafond = `Plafond 9/20 — 1 faute juridique/de posture majeure détectée (en dessous de l’admissibilité).`;
  }

  const finalScore = Math.max(0, Math.min(18, Math.round(score * 2) / 2));
  return { finalScore, plafond };
}

export function runStrictSemanticAnalysis(
  text: string,
  selectedAnnaleId: string,
  selectedAnnaleTitle: string,
  rubric: string[]
): StrictCorrectionFeedback {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).length : 0;

  // 1. Subject coherence check (never force 2026 onto a 2019 copy!)
  const { coherence, effectiveTitle, effectiveRubric } = detectSubjectCoherence(
    clean,
    selectedAnnaleId,
    selectedAnnaleTitle
  );
  const activeRubric = (effectiveRubric && effectiveRubric.length ? effectiveRubric : rubric.length ? rubric : FREE_SUBJECT_RUBRIC).slice(0, 5);

  // 2. Red-flag regulatory & posture scan (semantic sentence-level)
  const violations = scanRedFlags(clean);

  // 3. Substantive quality evaluation (NO blind keyword/word-count inflation!)
  const hasProperHeader =
    /objet\s*:/i.test(clean) &&
    /(à l['’]attention|destinataire|monsieur\s+le\s+(proviseur|principal|recteur|dasen)|madame\s+la\s+(proviseure|principale|rectrice|dasen))/i.test(clean);
  const hasProblematic =
    /(probl[eé]matique|comment\s+[^?\n]{15,}\?|enjeux?\s+majeurs?)/i.test(clean);
  const hasBalancedPlan =
    /(\bI[\.\-\s)]+.+\n[\s\S]*\bII[\.\-\s)]+|premi[eè]re\s+partie[\s\S]*deuxi[eè]me\s+partie)/i.test(clean);
  const hasLawfulGovernance =
    /(d[eé]lib[eé]ration\s+du\s+(ca|conseil\s+d['’]administration)|avis\s+du\s+conseil\s+p[eé]dagogique|commission\s+permanente|commission\s+des\s+fonds\s+sociaux)/i.test(clean);
  const hasOperationalPlan =
    /(calendrier|[eé]ch[eé]ancier|trimestre|rentr[eé]e|court\s+terme|moyen\s+terme)/i.test(clean) &&
    /(indicateur|taux\s+de|suivi|[eé]valuation\s+annuelle|bilan)/i.test(clean);

  let rawScore = 2.0;
  const pointsAcquis: string[] = [];
  const manques: string[] = [];
  const axes: string[] = [];

  if (words < 120) {
    manques.push(`Copie très incomplète (${words} mots) : insuffisante pour démontrer une capacité de pilotage en 5 heures.`);
    axes.push('Rédiger une note complète et argumentée (introduction problématisée, 2 parties / 4 sous-parties, conclusion opérationnelle).');
  } else if (words < 300) {
    rawScore += 1.0;
    manques.push(`Volume insuffisant (${words} mots) : propositions trop sommaires.`);
  } else {
    rawScore += 1.5;
  }

  if (hasProperHeader) {
    rawScore += 1.5;
    pointsAcquis.push('Structure d’en-tête administratif identifiable (destinataire et objet présents).');
  } else {
    manques.push('En-tête administratif incomplet ou absent (Timbre, Émetteur fonctionnel anonyme, Destinataire exact, Objet précis).');
    axes.push('Soigner l’en-tête administratif normé dès la première page.');
  }

  if (hasProblematic) {
    rawScore += 2.0;
    pointsAcquis.push('Effort de problématisation repéré dans l’introduction.');
  } else {
    manques.push('Problématique managériale absente ou purement descriptive.');
    axes.push('Formuler une problématique de pilotage reliant diagnostic, cadre légal et leviers d’action.');
  }

  if (hasBalancedPlan) {
    rawScore += 2.0;
    pointsAcquis.push('Plan apparent en deux parties repérable.');
  } else {
    manques.push('Plan apparent (I / II) non structuré ou déséquilibré.');
    axes.push('Organiser la note en deux parties équilibrées avec titres opérationnels et transitions explicites.');
  }

  if (hasLawfulGovernance && !violations.some((v) => v.categorie === 'Gouvernance' || v.categorie === 'Budget/FSE')) {
    rawScore += 2.5;
    pointsAcquis.push('Gouvernance EPLE et circuit décisionnel des instances (CA, Conseil pédagogique) correctement articulés.');
  } else if (!hasLawfulGovernance) {
    manques.push('Circuit décisionnel réglementaire (avis du Conseil pédagogique, vote du CA, commission des fonds sociaux) insuffisamment sécurisé.');
    axes.push('Préciser pour chaque mesure l’instance compétente (consultative vs délibérative) et le fondement juridique.');
  }

  if (hasOperationalPlan) {
    rawScore += 2.0;
    pointsAcquis.push('Logique de pilotage par calendrier et indicateurs de suivi présente.');
  } else {
    manques.push('Absence d’échéancier réaliste ou d’indicateurs chiffrés permettant d’évaluer les actions.');
    axes.push('Associer à chaque axe un pilote, une échéance précise et 2 indicateurs de résultat/suivi.');
  }

  if (!coherence.coherent && coherence.alerte) {
    manques.unshift(coherence.alerte);
  }

  if (violations.length > 0) {
    manques.unshift(
      `${violations.length} erreur(s) juridique(s), budgétaire(s), statutaire(s) ou de posture grave(s) détectée(s) — voir la section rouge détaillée ci-dessous.`
    );
    axes.unshift(
      'Éliminer impérativement toutes les fautes de droit administratif, d’anonymat, de gouvernance EPLE et de posture hiérarchique avant de travailler le style.'
    );
  }

  if (words < 150) rawScore = Math.min(rawScore, 6.5);
  const { finalScore, plafond } = applyRedFlagCeilings(rawScore, violations);

  if (pointsAcquis.length === 0) {
    pointsAcquis.push('Aucun point réglementaire ou méthodologique solidement acquis en l’état (reprise complète requise).');
  }

  const verdict =
    violations.some((v) => v.categorie === 'Anonymat')
      ? `COPIE ÉLIMINATOIRE (0/20) sur « ${effectiveTitle} » : rupture d’anonymat détectée et ${violations.length} faute(s) grave(s) relevée(s).`
      : violations.length >= 2
        ? `COPIE NON RECEVABLE EN L’ÉTAT (${finalScore}/20) sur « ${effectiveTitle} » : ${violations.length} fautes juridiques, statutaires ou de posture graves plafonnent la note (≤ 5/20).`
        : finalScore >= 12
          ? `Copie sérieuse (${finalScore}/20) sur « ${effectiveTitle} », sans faute juridique majeure repérée, à approfondir sur la précision opérationnelle.`
          : `Copie insuffisante (${finalScore}/20) sur « ${effectiveTitle} » au regard des exigences d’un jury PERDIR.`;

  const grille = activeRubric.map((crit) => {
    const ratio = finalScore / 20;
    const partial = Math.max(0, Math.min(4, Math.round(ratio * 4 * 2) / 2));
    return {
      critere: crit,
      note: `${partial}/4`,
      commentaire:
        violations.length >= 2
          ? 'Fortement pénalisé par les fautes juridiques, statutaires ou de posture relevées dans la copie.'
          : partial >= 2.5
            ? 'Attendu globalement respecté, à consolider par des références précises.'
            : 'Insuffisamment maîtrisé ; reprise méthodologique et juridique indispensable.',
    };
  });

  return {
    strict_score: finalScore,
    verdict,
    plafond_applique: plafond,
    coherence_sujet: coherence,
    erreurs_juridiques: violations,
    points_acquis: pointsAcquis,
    manques_precis: manques,
    axes_reecriture: axes,
    grille_detaillee: grille,
    mode: 'moteur-strict-local',
  };
}
