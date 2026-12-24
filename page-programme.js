/* ==========================================================================
   PAGE 3 — PROGRAMME (6 BLOCS), GLOSSAIRE 36 SIGLES & CAS CORRIGÉS (programme.html)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useMemo } = React;
  const { h, SpringReveal, TiltCard3D, AnimatedAccordion, usePerdirStore } = window.ReactMotion;

  function ProgrammePage() {
    const store = usePerdirStore();
    const [activeTab, setActiveTab] = useState('programme');
    const [openMods, setOpenMods] = useState({ mod1: true, mod2: true });
    const [glossQuery, setGlossQuery] = useState('');
    const [glossCat, setGlossCat] = useState('Tous');
    const [openCases, setOpenCases] = useState({ cs1: true });

    const data = window.PERDIR_DATA;
    const glossCats = useMemo(() => ['Tous', ...Array.from(new Set(data.glossary.map((g) => g.cat)))], []);

    const filteredGlossary = useMemo(() => {
      const q = glossQuery.trim().toLowerCase();
      return data.glossary.filter((g) => {
        const matchCat = glossCat === 'Tous' || g.cat === glossCat;
        const matchQ = !q || g.sigle.toLowerCase().includes(q) || g.full.toLowerCase().includes(q) || g.def.toLowerCase().includes(q);
        return matchCat && matchQ;
      });
    }, [glossQuery, glossCat]);

    const toggleAllMods = () => {
      const allOpen = data.modules.every((m) => openMods[m.id]);
      const next = {};
      data.modules.forEach((m) => { next[m.id] = !allOpen; });
      setOpenMods(next);
    };

    return h(
      window.AppShell,
      { activePage: 'programme' },

      /* BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '2rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('span', { className: 'badge badge-indigo' }, '📘 6 Blocs • 24 Thèmes • 36 Sigles • 6 Études de cas corrigées'),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' } }, 'Programme, ', h('span', { className: 'gradient-text' }, 'Glossaire & Cas Pratiques')),
          h('p', { className: 'hero-desc', style: { marginBottom: '1.1rem' } }, 'Validez chaque bloc réglementaire (sauvegardé automatiquement), révisez les 36 sigles incontournables et entraînez-vous sur 6 mises en situation réalistes corrigées.'),
          h(
            'div',
            { className: 'pill-group' },
            h('button', { className: `filter-pill ${activeTab === 'programme' ? 'active' : ''}`, onClick: () => setActiveTab('programme') }, '📋 Programme complet (24 thèmes)'),
            h('button', { className: `filter-pill ${activeTab === 'glossaire' ? 'active' : ''}`, onClick: () => setActiveTab('glossaire') }, '🔤 Glossaire EPLE (36 sigles)'),
            h('button', { className: `filter-pill ${activeTab === 'cas' ? 'active' : ''}`, onClick: () => setActiveTab('cas') }, '⚖️ Études de cas corrigées (6)')
          )
        )
      ),

      /* TAB 1 : PROGRAMME 6 BLOCS */
      activeTab === 'programme' &&
        h(
          SpringReveal,
          { className: 'page-section' },
          h(
            'div',
            { className: 'section-header' },
            h(
              'div',
              null,
              h('div', { className: 'section-kicker' }, 'Socle de Connaissances'),
              h('h2', { className: 'section-title' }, '6 Blocs Réglementaires & Managériaux')
            ),
            h('button', { className: 'btn btn-ghost btn-sm', onClick: toggleAllMods }, '📂 Tout déplier / replier')
          ),
          h(
            'div',
            { className: 'grid-2' },
            data.modules.map((mod) => {
              const isOpen = Boolean(openMods[mod.id]);
              const done = mod.topics.filter((t) => store.checkedTopics.includes(t.id)).length;
              return h(
                'div',
                { key: mod.id, className: 'card module-card' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'module-header',
                    onClick: () => setOpenMods((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                  },
                  h(
                    'div',
                    null,
                    h('span', { className: `badge ${mod.badgeClass}`, style: { marginBottom: '0.42rem' } }, `${mod.badge} • ${done}/${mod.topics.length}`),
                    h('h3', { style: { fontSize: '1.06rem' } }, mod.title)
                  ),
                  h('span', { className: `chevron ${isOpen ? 'open' : ''}` }, '▼')
                ),
                h(
                  AnimatedAccordion,
                  { isOpen },
                  h(
                    'div',
                    { style: { padding: '1.15rem 1.35rem 1.35rem' } },
                    h(
                      'div',
                      { style: { display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.85rem' } },
                      h('a', { href: `cours-audio.html?item=course-bloc${mod.id.replace('mod', '')}&track=lecture`, className: 'btn btn-primary btn-sm' }, '🎙️ Écouter le cours (Lecture)'),
                      h('a', { href: `cours-audio.html?item=course-bloc${mod.id.replace('mod', '')}&track=analyse`, className: 'btn btn-gold btn-sm' }, '🧠 Audio Analyse & Outils')
                    ),
                    mod.topics.map((t) => {
                      const checked = store.checkedTopics.includes(t.id);
                      return h(
                        'label',
                        { key: t.id, className: `topic-item ${checked ? 'checked' : ''}` },
                        h('input', {
                          type: 'checkbox',
                          checked,
                          onChange: () => window.PerdirStore.toggleInArray('checkedTopics', t.id)
                        }),
                        h(
                          'div',
                          null,
                          h('div', { style: { fontWeight: 800, fontSize: '0.92rem' } }, t.title),
                          h('div', { style: { fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: '0.18rem' } }, t.detail),
                          h('div', { style: { fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-cyan)', marginTop: '0.32rem' } }, `📌 ${t.ref}`)
                        )
                      );
                    })
                  )
                )
              );
            })
          )
        ),

      /* TAB 2 : GLOSSAIRE 36 SIGLES */
      activeTab === 'glossaire' &&
        h(
          SpringReveal,
          { className: 'page-section' },
          h(
            'div',
            { className: 'filter-bar' },
            h(
              'div',
              { className: 'pill-group' },
              glossCats.map((cat) =>
                h('button', { key: cat, className: `filter-pill ${glossCat === cat ? 'active' : ''}`, onClick: () => setGlossCat(cat) }, cat)
              )
            ),
            h('input', {
              type: 'search',
              className: 'text-input',
              style: { minWidth: 260 },
              placeholder: '🔍 Rechercher un sigle (ex : M9-6, pHARe, ATTEE)...',
              value: glossQuery,
              onChange: (e) => setGlossQuery(e.target.value)
            })
          ),
          h(
            'div',
            { className: 'grid-3' },
            filteredGlossary.map((g) =>
              h(
                TiltCard3D,
                { key: g.sigle, className: 'card card-hover glossary-card', maxTilt: 4 },
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                  h('span', { className: 'glossary-sigle' }, g.sigle),
                  h('span', { className: 'badge badge-blue' }, g.cat)
                ),
                h('div', { style: { fontWeight: 700, fontSize: '0.9rem' } }, g.full),
                h('p', { style: { fontSize: '0.83rem', color: 'var(--text-secondary)' } }, g.def)
              )
            )
          )
        ),

      /* TAB 3 : ÉTUDES DE CAS CORRIGÉES */
      activeTab === 'cas' &&
        h(
          SpringReveal,
          { className: 'page-section' },
          h(
            'div',
            { className: 'grid-2' },
            data.caseStudies.map((cs) => {
              const revealed = Boolean(openCases[cs.id]);
              return h(
                'div',
                { key: cs.id, className: 'card', style: { display: 'flex', flexDirection: 'column', gap: '0.75rem' } },
                h('span', { className: `badge ${cs.badge}`, style: { alignSelf: 'flex-start' } }, cs.cat),
                h('h3', { style: { fontSize: '1.06rem' } }, cs.title),
                h('p', { style: { fontSize: '0.87rem', color: 'var(--text-secondary)', fontStyle: 'italic' } }, `« ${cs.situation} »`),
                h(
                  'div',
                  { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
                  h(
                    'button',
                    {
                      className: 'btn btn-primary btn-sm',
                      onClick: () => setOpenCases((p) => ({ ...p, [cs.id]: !p[cs.id] }))
                    },
                    revealed ? '🙈 Masquer le corrigé' : '👁️ Voir les réflexes juridiques & managériaux'
                  ),
                  h(
                    'a',
                    {
                      href: `coach-ia.html?prompt=${encodeURIComponent(`Débriefe et approfondis le cas pratique PERDIR suivant : "${cs.title}" (${cs.situation}). Quelles questions pièges supplémentaires le jury pourrait-il me poser ?`)}`,
                      className: 'btn btn-ghost btn-sm'
                    },
                    '✨ Approfondir avec Gemini'
                  )
                ),
                h(
                  AnimatedAccordion,
                  { isOpen: revealed },
                  h(
                    'ul',
                    { style: { paddingTop: '0.85rem', paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.85rem' } },
                    cs.reflexes.map((r, i) => h('li', { key: i }, r))
                  )
                )
              );
            })
          )
        )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(ProgrammePage));
})();
