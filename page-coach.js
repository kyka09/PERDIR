/* ==========================================================================
   PAGE 6 — COACH IA PERDIR (API GOOGLE GEMINI + DIAGNOSTIC LIVE) (coach-ia.html)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useEffect, useRef } = React;
  const { h, SpringReveal, usePerdirStore } = window.ReactMotion;

  const DEFAULT_MODELS = [
    { id: 'gemini-2.5-flash', displayName: 'gemini-2.5-flash (Recommandé — Rapide)' },
    { id: 'gemini-2.5-pro', displayName: 'gemini-2.5-pro (Analyse approfondie)' },
    { id: 'gemini-2.0-flash', displayName: 'gemini-2.0-flash (Classique)' }
  ];

  const QUICK_PROMPTS = [
    { label: '📝 Plan Note 5h (Sujet 2026)', text: 'Propose-moi un plan détaillé en 2 parties et 4 sous-parties pour une note de synthèse PERDIR sur le pilotage de l’orientation en collège rural (annale 2026), avec l’en-tête administratif.' },
    { label: '🎭 Oral Blanc Jury', text: 'Fais-moi passer un oral blanc PERDIR : pose-moi une mise en situation managériale difficile (laïcité, conflit d’équipe ou sécurité) et attends ma réponse avant de me noter.' },
    { label: '💶 Budget EPLE / M9-6 / RGP', text: 'Explique de façon claire et synthétique le budget d’un EPLE, l’instruction M9-6, Op@le, la séparation ordonnateur/comptable et la réforme RGP 2023.' },
    { label: '🛡️ pHARe & PPMS unifié', text: 'Quels sont les réflexes juridiques et managériaux immédiats d’un chef d’établissement en cas de cyberharcèlement scolaire (pHARe) ou d’alerte PPMS ?' },
    { label: '🏆 Corriger mon plan', text: 'Voici mon ébauche de plan pour une note de synthèse PERDIR — peux-tu la noter sur 20 selon la grille des rapports de jury et proposer des titres plus opérationnels ?' }
  ];

  function formatMarkdownHtml(text) {
    let safe = String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/^### (.+)$/gm, '<strong style="font-size:1.02rem;color:var(--accent-cyan);">$1</strong>');
    safe = safe.replace(/^## (.+)$/gm, '<strong style="font-size:1.08rem;color:var(--accent-gold);">$1</strong>');

    const lines = safe.split('\n');
    let html = '';
    let inList = false;
    lines.forEach((line) => {
      if (/^\s*[-*•]\s+/.test(line)) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${line.replace(/^\s*[-*•]\s+/, '')}</li>`;
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        if (line.trim()) html += `<p>${line}</p>`;
      }
    });
    if (inList) html += '</ul>';
    return html;
  }

  function CoachPage() {
    const store = usePerdirStore();
    const [apiKeyInput, setApiKeyInput] = useState(store.geminiApiKey || '');
    const [showKey, setShowKey] = useState(false);
    const [models, setModels] = useState(DEFAULT_MODELS);
    const [chatInput, setChatInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [diagRunning, setDiagRunning] = useState(false);
    const [diagReport, setDiagReport] = useState(null);
    const messagesEndRef = useRef(null);
    const autoSentRef = useRef(false);

    const messages = store.chatHistory && store.chatHistory.length
      ? store.chatHistory
      : [
          {
            role: 'model',
            tag: 'Prêt',
            text: `Bienvenue dans votre **Studio Coach IA PERDIR 2027** !\n\nChoisissez un **persona de jury** ci-dessous (Président de jury, Correcteur 5h, Oral blanc ou Juriste EPLE). Le chat fonctionne immédiatement en **Mode Local**, et passe en **API Google Gemini Live** dès que vous enregistrez votre clé Google AI Studio.`
          }
        ];

    useEffect(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, [messages.length, loading]);

    /* Support URL params (?persona=oral or ?prompt=...) coming from other pages */
    useEffect(() => {
      if (autoSentRef.current) return;
      const params = new URLSearchParams(window.location.search);
      const pPersona = params.get('persona');
      const pPrompt = params.get('prompt');
      if (pPersona && window.GeminiAPI.PERSONAS[pPersona]) {
        window.PerdirStore.update({ geminiPersona: pPersona });
      }
      if (pPrompt) {
        autoSentRef.current = true;
        handleSend(pPrompt);
      }
    }, []);

    const hasValidKey = window.GeminiAPI.validateKeyFormat(store.geminiApiKey).valid;

    const saveApiConfig = () => {
      window.PerdirStore.update({ geminiApiKey: apiKeyInput.trim() });
      window.PerdirStore.toast(apiKeyInput.trim() ? '🔑 Clé API Google Gemini enregistrée !' : 'Clé effacée — Mode Local actif');
    };

    const handleRunDiagnostics = async () => {
      setDiagRunning(true);
      const keyToTest = apiKeyInput.trim();
      window.PerdirStore.update({ geminiApiKey: keyToTest });
      const report = await window.GeminiAPI.runDiagnostics(keyToTest, store.geminiModel);
      setDiagReport(report);
      if (report.models && report.models.length) {
        setModels(report.models);
      }
      setDiagRunning(false);
      if (report.ok) {
        if (window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
        window.PerdirStore.toast('✅ API Google Gemini vérifiée et opérationnelle !');
      } else {
        window.PerdirStore.toast('ℹ️ Diagnostic terminé — consultez le détail ci-dessous');
      }
    };

    const handleDiscoverModels = async () => {
      const keyToTest = apiKeyInput.trim();
      if (!keyToTest) {
        window.PerdirStore.toast('⚠️ Saisissez votre clé API pour découvrir vos modèles');
        return;
      }
      try {
        setDiagRunning(true);
        const res = await window.GeminiAPI.listAvailableModels(keyToTest);
        if (res.models.length) {
          setModels(res.models);
          window.PerdirStore.toast(`✅ ${res.models.length} modèles Gemini découverts (${res.latencyMs} ms)`);
        }
      } catch (err) {
        window.PerdirStore.toast(`❌ ${err.message}`);
      } finally {
        setDiagRunning(false);
      }
    };

    const handleSend = async (rawText) => {
      const text = (rawText != null ? rawText : chatInput).trim();
      if (!text || loading) return;
      setChatInput('');

      const baseHistory = store.chatHistory || [];
      const withUser = [...baseHistory, { role: 'user', text }];
      window.PerdirStore.update({ chatHistory: withUser });
      setLoading(true);

      const currentState = window.PerdirStore.get();
      const keyCheck = window.GeminiAPI.validateKeyFormat(currentState.geminiApiKey);

      if (keyCheck.valid) {
        try {
          const res = await window.GeminiAPI.generateContent({
            apiKey: currentState.geminiApiKey,
            model: currentState.geminiModel,
            personaId: currentState.geminiPersona,
            history: withUser
          });
          window.PerdirStore.update({
            chatHistory: [
              ...withUser,
              {
                role: 'model',
                text: res.text,
                tag: `Google ${res.model} • ${res.latencyMs} ms`
              }
            ]
          });
        } catch (err) {
          const fallback = `⚠️ **Erreur API Google Gemini** : ${err.message}\n\n*Réponse automatique en mode local en attendant :*\n\n` + window.GeminiAPI.generateLocalFallbackReply(text, currentState.geminiPersona);
          window.PerdirStore.update({
            chatHistory: [...withUser, { role: 'model', text: fallback, tag: 'Fallback Local' }]
          });
        }
      } else {
        await new Promise((r) => setTimeout(r, 420));
        const reply = window.GeminiAPI.generateLocalFallbackReply(text, currentState.geminiPersona);
        window.PerdirStore.update({
          chatHistory: [...withUser, { role: 'model', text: reply, tag: 'Mode Local' }]
        });
      }
      setLoading(false);
    };

    const clearChat = () => {
      window.PerdirStore.update({ chatHistory: [] });
      window.PerdirStore.toast('🗑️ Historique du chat effacé');
    };

    const exportChat = () => {
      const lines = (store.chatHistory || []).map((m) => `### ${m.role === 'user' ? 'CANDIDAT' : 'COACH PERDIR'}\n${m.text}\n`).join('\n---\n\n');
      const blob = new Blob([lines || 'Aucun échange enregistré.'], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'coaching-perdir-2027.md';
      a.click();
      URL.revokeObjectURL(a.href);
      window.PerdirStore.toast('💾 Échanges exportés en Markdown (.md)');
    };

    return h(
      window.AppShell,
      { activePage: 'coach' },

      /* BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '1.85rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('span', { className: hasValidKey ? 'badge badge-emerald' : 'badge badge-gold' }, hasValidKey ? `🟢 Connecté • API Google ${store.geminiModel}` : '⚡ Mode Local actif • Prêt pour API Google Gemini'),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.8rem, 3.4vw, 2.65rem)' } }, 'Coach IA PERDIR — ', h('span', { className: 'gradient-text' }, 'Google Gemini API')),
          h('p', { className: 'hero-desc', style: { marginBottom: 0 } }, 'Studio IA spécialisé avec 4 personas de jury, diagnostic complet en 4 étapes de l’API Google Gemini (connectivité, CORS, liste des modèles et test live generateContent) et historique persistant.')
        )
      ),

      /* MAIN LAYOUT : CONFIG/DIAGNOSTICS + CHAT STUDIO */
      h(
        SpringReveal,
        { delay: 60, className: 'page-section' },
        h(
          'div',
          { className: 'grid-asymmetric', style: { alignItems: 'start' } },

          /* LEFT: CHAT STUDIO */
          h(
            'div',
            { className: 'gemini-shell' },
            /* Topbar */
            h(
              'div',
              { style: { padding: '1rem 1.3rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', background: 'linear-gradient(90deg, rgba(59,130,246,0.16), rgba(99,102,241,0.16))' } },
              h(
                'div',
                null,
                h('div', { style: { fontWeight: 800, fontSize: '0.98rem' } }, `✨ ${window.GeminiAPI.PERSONAS[store.geminiPersona]?.label || 'Président de Jury'}`),
                h('div', { style: { fontSize: '0.76rem', color: 'var(--text-secondary)' } }, window.GeminiAPI.PERSONAS[store.geminiPersona]?.badge)
              ),
              h(
                'div',
                { style: { display: 'flex', gap: '0.45rem' } },
                h('button', { className: 'btn btn-ghost btn-sm', onClick: clearChat }, '🗑️ Effacer'),
                h('button', { className: 'btn btn-ghost btn-sm', onClick: exportChat }, '💾 Exporter .md')
              )
            ),

            /* Persona Selector Bar */
            h(
              'div',
              { style: { padding: '0.7rem 1.3rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' } },
              Object.values(window.GeminiAPI.PERSONAS).map((p) =>
                h(
                  'button',
                  {
                    key: p.id,
                    className: `filter-pill ${store.geminiPersona === p.id ? 'active' : ''}`,
                    onClick: () => {
                      window.PerdirStore.update({ geminiPersona: p.id });
                      window.PerdirStore.toast(`🎭 Persona actif : ${p.label}`);
                    }
                  },
                  p.label
                )
              )
            ),

            /* Messages */
            h(
              'div',
              { className: 'chat-messages' },
              messages.map((m, idx) =>
                h(
                  'div',
                  { key: idx, className: `msg ${m.role === 'user' ? 'msg-user' : 'msg-ai'}` },
                  h('div', { className: 'msg-meta' }, m.role === 'user' ? '👤 Vous' : `✨ Coach PERDIR${m.tag ? ` • ${m.tag}` : ''}`),
                  m.role === 'user'
                    ? h('div', null, m.text)
                    : h('div', { dangerouslySetInnerHTML: { __html: formatMarkdownHtml(m.text) } })
                )
              ),
              loading &&
                h(
                  'div',
                  { className: 'msg msg-ai' },
                  h('div', { className: 'msg-meta' }, '✨ Coach PERDIR rédige sa réponse...'),
                  h('div', { className: 'typing-dots' }, h('span'), h('span'), h('span'))
                ),
              h('div', { ref: messagesEndRef })
            ),

            /* Quick Prompts */
            h(
              'div',
              { style: { padding: '0.65rem 1.3rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-subtle)', background: 'rgba(6,10,19,0.22)' } },
              QUICK_PROMPTS.map((qp) =>
                h(
                  'button',
                  { key: qp.label, type: 'button', className: 'filter-pill', style: { fontSize: '0.76rem', padding: '0.35rem 0.72rem' }, onClick: () => handleSend(qp.text) },
                  qp.label
                )
              )
            ),

            /* Composer */
            h(
              'form',
              {
                onSubmit: (e) => { e.preventDefault(); handleSend(); },
                style: { padding: '0.85rem 1.3rem', display: 'flex', gap: '0.6rem', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-card-solid)' }
              },
              h('textarea', {
                className: 'text-input',
                rows: 2,
                style: { flex: 1, resize: 'vertical' },
                placeholder: 'Posez une question juridique, collez votre plan de note de synthèse ou démarrez un oral blanc... (Entrée pour envoyer)',
                value: chatInput,
                onChange: (e) => setChatInput(e.target.value),
                onKeyDown: (e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }
              }),
              h('button', { type: 'submit', className: 'btn btn-primary', disabled: loading }, loading ? '...' : 'Envoyer ➤')
            )
          ),

          /* RIGHT: GOOGLE API CONFIG & LIVE DIAGNOSTIC SUITE */
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '1.15rem' } },
            h(
              'div',
              { className: 'card' },
              h('h2', { style: { fontSize: '1.08rem', marginBottom: '0.5rem' } }, '🔑 Configuration API Google Gemini'),
              h('p', { style: { fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' } }, 'Votre clé reste stockée uniquement dans votre navigateur (localStorage) et communique directement avec ', h('code', null, 'generativelanguage.googleapis.com/v1beta'), '.'),

              h('label', { style: { display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' } }, 'Clé API Google AI Studio'),
              h(
                'div',
                { style: { display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' } },
                h('input', {
                  type: showKey ? 'text' : 'password',
                  className: 'text-input',
                  style: { flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' },
                  placeholder: 'AIzaSy...',
                  value: apiKeyInput,
                  onChange: (e) => setApiKeyInput(e.target.value)
                }),
                h('button', { type: 'button', className: 'btn btn-ghost btn-sm', onClick: () => setShowKey((s) => !s) }, showKey ? '🙈' : '👁️')
              ),

              h('label', { style: { display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' } }, 'Modèle Gemini'),
              h(
                'select',
                {
                  className: 'select-input',
                  style: { width: '100%', marginBottom: '0.9rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' },
                  value: store.geminiModel,
                  onChange: (e) => window.PerdirStore.update({ geminiModel: e.target.value })
                },
                models.map((m) => h('option', { key: m.id, value: m.id }, m.displayName || m.id))
              ),

              h(
                'div',
                { style: { display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.75rem' } },
                h('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: saveApiConfig }, '💾 Enregistrer'),
                h('button', { type: 'button', className: 'btn btn-emerald btn-sm', disabled: diagRunning, onClick: handleRunDiagnostics }, diagRunning ? '⏳ Test...' : '🩺 Tester & Diagnostiquer l’API'),
                h('button', { type: 'button', className: 'btn btn-ghost btn-sm', disabled: diagRunning, onClick: handleDiscoverModels }, '🔎 Découvrir les modèles')
              ),
              h('a', { href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener', className: 'source-link', style: { fontSize: '0.8rem' } }, 'Obtenir une clé gratuite sur Google AI Studio ↗')
            ),

            /* DIAGNOSTIC RESULTS PANEL */
            h(
              'div',
              { className: 'card' },
              h('h3', { style: { fontSize: '1rem', marginBottom: '0.5rem' } }, '🩺 Rapport de Test API Google'),
              !diagReport
                ? h('p', { style: { fontSize: '0.82rem', color: 'var(--text-secondary)' } }, 'Cliquez sur « Tester & Diagnostiquer l’API » pour vérifier en temps réel : 1) le format de clé, 2) la joignabilité HTTPS & CORS de Google, 3) la liste des modèles et 4) un appel réel generateContent.')
                : h(
                    'div',
                    { className: 'diag-log' },
                    diagReport.steps.map((s, idx) =>
                      h(
                        'div',
                        { key: idx, style: { marginBottom: '0.6rem', borderBottom: '1px solid rgba(148,163,184,0.16)', paddingBottom: '0.45rem' } },
                        h('div', { style: { fontWeight: 700, color: s.ok ? '#34d399' : '#fb7185' } }, `${s.ok ? '✅' : '❌'} ${s.name}`),
                        h('div', { style: { opacity: 0.9, marginTop: '0.15rem' } }, s.detail)
                      )
                    )
                  )
            )
          )
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(CoachPage));
})();
