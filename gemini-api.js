/* ==========================================================================
   PERDIR 2027 — GOOGLE GEMINI API CLIENT (v1beta) + DIAGNOSTICS + FALLBACK
   ========================================================================== */
(function (global) {
  'use strict';

  const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

  const PERSONAS = {
    president: {
      id: 'president',
      label: 'Président de Jury PERDIR',
      badge: 'Posture globale & Note 5h',
      prompt: `Tu es un ancien Président de jury du concours de recrutement des Personnels de Direction (PERDIR) de l'Éducation nationale en France, également proviseur formateur à l'IH2EF.
Tu accompagnes un candidat qui prépare l'épreuve d'admissibilité du mercredi 13 janvier 2027 (Note de synthèse 5h concours interne, ou 13-14 janvier 3e concours) et l'oral d'admission (dossier RAEP avant le 1er mars 2027).
Règles :
- Adopte toujours une posture rigoureuse, managériale, institutionnelle et bienveillante.
- Cite précisément les références officielles (Code de l'éducation, CGFP, instruction M9-6, Op@le, Ord. 2022-408 RGP, Vademecum Laïcité, PPMS unifié, programme pHARe, Film annuel IH2EF).
- Pour les notes de synthèse : plans apparents en 2 parties / 4 sous-parties aux titres opérationnels.
- Sois structuré (titres, listes à puces, gras) et directement actionnable.`
    },
    correcteur: {
      id: 'correcteur',
      label: 'Correcteur Note de Synthèse (5h)',
      badge: 'Évaluation exigeante /20',
      prompt: `Tu es correcteur officiel de l'épreuve écrite de Note de synthèse (5h) du concours interne PERDIR.
Quand le candidat te soumet une introduction, un plan ou un extrait de copie :
1) Donne une note indicative sur 20 et un diagnostic franc selon la grille des rapports de jury (respect de la commande, posture de chef d'établissement, exploitation juridique, clarté du plan apparent, réalisme opérationnel, qualité rédactionnelle et sigles).
2) Liste 3 points forts et 3 axes d'amélioration prioritaires.
3) Propose une reformulation exemplaire d'un passage ou des titres de parties.`
    },
    oral: {
      id: 'oral',
      label: 'Jury d’Oral Blanc & RAEP',
      badge: 'Mises en situation & Questions pièges',
      prompt: `Tu es un jury de 3 membres à l'épreuve orale d'admission du concours PERDIR (un IA-IPR, un proviseur, un cadre RH).
Tu fais passer un oral blanc interactif :
- Pose UNE mise en situation managériale/juridique complexe réaliste (crise laïcité, conflit d'équipe, accident grave, article 40 CPP, refus de DHG en CA, harcèlement pHARe, droit de retrait).
- Attends la réponse du candidat, puis challenge-le par des questions de relance courtes avant de faire un débriefing détaillé (posture, décisions immédiates, cadre légal, communication).`
    },
    juriste: {
      id: 'juriste',
      label: 'Expert Juridique EPLE & M9-6',
      badge: 'Code de l’éducation & Finances',
      prompt: `Tu es juriste spécialisé en droit de l'éducation et finances publiques des EPLE (Code de l'éducation Livre IV, CGFP, instruction M9-6, Op@le, GBCP, RGP 2023).
Réponds avec une précision chirurgicale : articles exacts, délais exécutoires (15j / 30j), compétences respectives (CE, CA, Conseil pédagogique, Agent comptable, Collectivité territoriale, Recteur/DASEN) et exemples concrets.`
    }
  };

  function validateKeyFormat(key) {
    const trimmed = (key || '').trim();
    if (!trimmed) return { valid: false, reason: 'Clé vide (Mode Local actif).' };
    if (trimmed.length < 25) return { valid: false, reason: 'La clé semble trop courte (une clé Google AI Studio commence généralement par "AIza" et compte ~39 caractères).' };
    return { valid: true, reason: 'Format de clé cohérent.' };
  }

  function explainHttpError(status, apiMsg) {
    const raw = apiMsg || '';
    if (status === 400 && /API_KEY_INVALID|API key not valid/i.test(raw)) {
      return 'Clé API invalide (HTTP 400). Vérifiez la clé copiée depuis Google AI Studio (sans espace avant/après).';
    }
    if (status === 403) {
      return 'Accès refusé (HTTP 403). Vérifiez que l’API Generative Language est activée pour votre projet et que la clé n’a pas de restriction bloquante.';
    }
    if (status === 404) {
      return `Modèle introuvable (HTTP 404 : ${raw}). Cliquez sur « Découvrir les modèles » pour lister les modèles disponibles pour votre clé.`;
    }
    if (status === 429) {
      return 'Quota dépassé (HTTP 429). Patientez quelques secondes ou basculez vers gemini-2.5-flash.';
    }
    return `Erreur API Google (HTTP ${status}) : ${raw || 'Réponse inattendue'}`;
  }

  /**
   * Extract clean answer text from Gemini v1beta response,
   * filtering out internal thinking parts (part.thought === true) on 2.5 models.
   */
  function extractReplyText(data) {
    const candidate = data && data.candidates && data.candidates[0];
    if (!candidate) {
      const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
      if (blockReason) throw new Error(`Réponse bloquée par le filtre de sécurité (${blockReason}).`);
      throw new Error('Aucun candidat de réponse retourné par Gemini.');
    }
    const parts = (candidate.content && candidate.content.parts) || [];
    const visibleParts = parts.filter((p) => typeof p.text === 'string' && !p.thought);
    const chosen = visibleParts.length ? visibleParts : parts.filter((p) => typeof p.text === 'string');
    const text = chosen.map((p) => p.text).join('').trim();
    if (!text) throw new Error('Texte de réponse vide retourné par Gemini.');
    return {
      text,
      finishReason: candidate.finishReason || 'STOP',
      usage: data.usageMetadata || null
    };
  }

  async function listAvailableModels(apiKey) {
    const key = (apiKey || '').trim();
    if (!key) throw new Error('Clé API requise pour lister les modèles.');
    const t0 = performance.now();
    const res = await fetch(`${API_BASE}/models?key=${encodeURIComponent(key)}`, {
      method: 'GET'
    });
    const latencyMs = Math.round(performance.now() - t0);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(explainHttpError(res.status, data?.error?.message));
    }
    const models = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => ({
        id: (m.name || '').replace(/^models\//, ''),
        displayName: m.displayName || m.name,
        inputTokenLimit: m.inputTokenLimit || null
      }))
      .filter((m) => /gemini/i.test(m.id));
    return { models, latencyMs };
  }

  async function generateContent({ apiKey, model, personaId, history, temperature = 0.55, maxOutputTokens = 1800 }) {
    const key = (apiKey || '').trim();
    const chosenModel = (model || 'gemini-2.5-flash').replace(/^models\//, '');
    const persona = PERSONAS[personaId] || PERSONAS.president;

    const contents = (history || []).slice(-12).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.text || '') }]
    }));

    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      throw new Error('Historique invalide : le dernier message doit provenir de l’utilisateur.');
    }

    const url = `${API_BASE}/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(key)}`;
    const t0 = performance.now();

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: persona.prompt }] },
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens
        }
      })
    });

    const latencyMs = Math.round(performance.now() - t0);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const err = new Error(explainHttpError(res.status, data?.error?.message));
      err.status = res.status;
      err.raw = data;
      err.latencyMs = latencyMs;
      throw err;
    }

    const extracted = extractReplyText(data);
    return {
      ...extracted,
      model: chosenModel,
      latencyMs
    };
  }

  /**
   * Full multi-step API diagnostic test (Endpoint reachability + Key check + Model list + Live generateContent)
   */
  async function runDiagnostics(apiKey, model) {
    const steps = [];
    const keyCheck = validateKeyFormat(apiKey);
    steps.push({
      name: '1. Validation du format de clé',
      ok: keyCheck.valid,
      detail: keyCheck.reason
    });

    // Step 2: Endpoint reachability even without valid key (verifies HTTPS & CORS)
    try {
      const t0 = performance.now();
      const testKey = (apiKey || '').trim() || 'DIAGNOSTIC_PROBE_KEY';
      const probeRes = await fetch(`${API_BASE}/models?key=${encodeURIComponent(testKey)}`);
      const ms = Math.round(performance.now() - t0);
      const probeJson = await probeRes.json().catch(() => ({}));

      if (probeRes.ok) {
        const count = (probeJson.models || []).length;
        steps.push({
          name: '2. Connectivité HTTPS & CORS (generativelanguage.googleapis.com)',
          ok: true,
          detail: `Endpoint joignable en ${ms} ms • Authentification acceptée (${count} modèles retournés).`
        });
      } else {
        const isExpectedAuthErr = probeRes.status === 400 || probeRes.status === 403;
        steps.push({
          name: '2. Connectivité HTTPS & CORS (generativelanguage.googleapis.com)',
          ok: isExpectedAuthErr,
          detail: isExpectedAuthErr
            ? `Endpoint joignable en ${ms} ms (CORS OK), mais clé refusée : ${explainHttpError(probeRes.status, probeJson?.error?.message)}`
            : explainHttpError(probeRes.status, probeJson?.error?.message)
        });
        return { ok: false, steps, models: [] };
      }
    } catch (netErr) {
      steps.push({
        name: '2. Connectivité HTTPS & CORS',
        ok: false,
        detail: `Impossible de contacter Google API (${netErr.message}). Vérifiez la connexion Internet ou un éventuel pare-feu.`
      });
      return { ok: false, steps, models: [] };
    }

    // Step 3: List models
    let discoveredModels = [];
    try {
      const list = await listAvailableModels(apiKey);
      discoveredModels = list.models;
      steps.push({
        name: '3. Découverte des modèles generateContent',
        ok: discoveredModels.length > 0,
        detail: `${discoveredModels.length} modèles Gemini prêts (${list.latencyMs} ms).`
      });
    } catch (e) {
      steps.push({ name: '3. Découverte des modèles', ok: false, detail: e.message });
    }

    // Step 4: Live generateContent ping
    try {
      const res = await generateContent({
        apiKey,
        model: model || 'gemini-2.5-flash',
        personaId: 'president',
        history: [{ role: 'user', text: 'Réponds en une seule phrase : confirme que la connexion API Google Gemini est opérationnelle pour préparer le concours PERDIR du 13 janvier 2027.' }],
        maxOutputTokens: 160
      });
      steps.push({
        name: `4. Test generateContent (${res.model})`,
        ok: true,
        detail: `Réponse reçue en ${res.latencyMs} ms (${res.finishReason}) : « ${res.text.slice(0, 140)} »`
      });
      return { ok: true, steps, models: discoveredModels, sampleReply: res.text };
    } catch (e) {
      steps.push({
        name: `4. Test generateContent (${model})`,
        ok: false,
        detail: e.message
      });
      return { ok: false, steps, models: discoveredModels };
    }
  }

  function generateLocalFallbackReply(userText, personaId) {
    const q = (userText || '').toLowerCase();
    if (q.includes('budget') || q.includes('m9-6') || q.includes('op@le') || q.includes('comptable') || q.includes('rgp')) {
      return `## Pilotage budgétaire en EPLE (M9-6, Op@le & RGP)
- **Séparation ordonnateur / agent comptable :** Le chef d'établissement (**ordonnateur**) prépare le budget, engage et liquide les dépenses, et émet les ordres de recettes. L'**agent comptable** vérifie la régularité et exécute les paiements/encaissements.
- **Vote & contrôle :** Vote en CA, transmission via **DEM'ACT**, délai exécutoire de **30 jours** après réception par l'autorité académique et la collectivité territoriale (contre **15 jours** pour les actes non budgétaires).
- **Responsabilité financière (Ord. n°2022-408 — RGP) :** Ordonnateurs et comptables relèvent désormais d'un régime unifié devant la Cour des comptes en cas de **faute grave** causant un préjudice financier significatif.
- **Réflexe concours :** Reliez toujours l'exécution budgétaire aux priorités du **Projet d'établissement** et à la soutenabilité du fonds de roulement.`;
    }
    if (q.includes('oral') || q.includes('raep') || q.includes('entretien') || q.includes('mars')) {
      return `## Préparer le dossier RAEP (1er mars 2027) & l’Oral d’admission
- **Échéance 2027 :** Dépôt du dossier de présentation sur **Cyclades** au plus tard le **1er mars 2027**.
- **Ce que recherche le jury :** Un changement de posture assumé (passer de l'expertise disciplinaire ou de vie scolaire à un **pilotage systémique d'EPLE**).
- **Structure gagnante de votre exposé initial :**
  - *1. Fil rouge du parcours* : compétences managériales, conduite de projet et travail partenarial déjà éprouvés.
  - *2. Projection réaliste dans le métier* : loyauté républicaine, autorité bienveillante, travail en équipe de direction (adjoint, SG/gestionnaire, CPE, DDFPT).
- **Entraînement :** Pour simuler un oral interactif complet avec relances, sélectionnez le persona **Jury d'Oral Blanc** et activez votre clé API Google Gemini.`;
    }
    if (q.includes('phare') || q.includes('ppms') || q.includes('harcèlement') || q.includes('sécurité') || q.includes('crise')) {
      return `## Sécurité & Climat scolaire : PPMS unifié et programme pHARe
- **Harcèlement scolaire (pHARe & Loi n°2022-299) :** Protection immédiate de la victime, écoute et traçabilité écrite, mobilisation de l'**équipe ressource pHARe** (méthode de préoccupation partagée), réception des familles, gradation disciplinaire (art. R.511-13) et signalement **Article 40 CPP** si faits délictuels.
- **PPMS unifié (Circulaire du 8 juin 2023) :** Document unique intégrant *Risques majeurs* et *Attentat-Intrusion* (postures : confiner / évacuer / s'échapper-s'enfermer), **2 exercices annuels minimum** suivis de RETEX, mise à jour du DUERP et lien étroit avec la collectivité et les forces de sécurité.`;
    }
    if (q.includes('laïcité') || q.includes('jury') || q.includes('piège') || q.includes('simulation') || q.includes('retrait')) {
      return `## Mise en situation type Jury PERDIR (${personaId === 'oral' ? 'Oral Blanc' : 'Entraînement'})
**Scénario :** *Lundi 8h15, vous êtes principal·e d'un collège de 600 élèves. Quatre élèves de 3e se présentent au portail avec une tenue manifestant ostensiblement une appartenance religieuse (L.141-5-1). Simultanément, deux enseignants vous annoncent vouloir exercer leur droit de retrait si la situation n'est pas réglée dans l'heure.*

**Réflexes attendus par le jury :**
- **1. Pour les élèves :** Accueil calme hors regard des autres, rappel pédagogique de la loi du 15 mars 2004, contact immédiat des parents, phase de dialogue obligatoire avant toute saisie du conseil de discipline, signalement **Faits Établissement** et appui de l'**EAVR**.
- **2. Pour le droit de retrait :** Rappeler calmement que le droit de retrait exige un *danger grave et imminent pour la vie ou la santé* (condition ici non remplie), recevoir les enseignants, assurer l'écoute et la continuité du service public.
- **3. Gouvernance :** Information immédiate du DASEN / Recteur.`;
    }
    if (q.includes('2026') || q.includes('2025') || q.includes('plan') || q.includes('annale') || q.includes('synthèse')) {
      return `## Méthode & Plan type — Note de Synthèse PERDIR (5h00)
- **En-tête administratif :** Académie / EPLE, Émetteur, Destinataire, Date, **Objet précis**.
- **Introduction (10 lignes) :** Contexte local de l'établissement → Enjeu / problématique managériale → Annonce explicite du plan.
- **I. Diagnostic partagé et cadre institutionnel de référence**
  - *A. Analyse croisée des constats, indicateurs et tensions issus du dossier*
  - *B. Exigences réglementaires (Code de l'éducation, circulaires) et marges d'autonomie de l'EPLE*
- **II. Stratégie de pilotage concertée et plan d'actions opérationnel**
  - *A. Mobilisation de la gouvernance interne (Conseil pédagogique, CA, équipe de direction, CESCE)*
  - *B. Actions ciblées avec les partenaires, calendrier réaliste et indicateurs d'évaluation*
- **Règles d'or du jury :** Zéro hors-sol, sigles explicités à la 1re occurrence, ton de cadre supérieur de l'État.`;
    }
    return `J'ai bien pris en compte votre demande (**« ${String(userText || '').slice(0, 95)} »**).

En **Mode Local**, je réponds instantanément sur les grands axes PERDIR (*Note de synthèse & plans 2016–2026, Oral/RAEP 1er mars 2027, Budget M9-6/Op@le/RGP, Laïcité, pHARe & PPMS, mises en situation jury*).

👉 **Pour débloquer l'IA générative complète** (correction sur mesure de vos copies, oral blanc dynamique avec questions de relance, veille juridique approfondie), renseignez votre clé gratuite **Google AI Studio** dans le panneau API ci-dessus et cliquez sur **Tester l'API**.`;
  }

  global.GeminiAPI = {
    API_BASE,
    PERSONAS,
    validateKeyFormat,
    explainHttpError,
    extractReplyText,
    listAvailableModels,
    generateContent,
    runDiagnostics,
    generateLocalFallbackReply
  };
})(window);
