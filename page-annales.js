/* ==========================================================================
   PAGE 4 — ANNALES (2016–2026) & SOURCES OFFICIELLES (annales.html)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useMemo } = React;
  const { h, SpringReveal, TiltCard3D, AnimatedAccordion } = window.ReactMotion;

  function AnnalesPage() {
    const data = window.PERDIR_DATA;
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [openOutlines, setOpenOutlines] = useState({ 2026: true });
    const [googleSite, setGoogleSite] = useState('site:education.gouv.fr');
    const [googleQuery, setGoogleQuery] = useState('');

    const filteredAnnales = useMemo(() => {
      const q = query.trim().toLowerCase();
      return data.annales.filter((a) => {
        const matchTag = filter === 'all' || a.tags.includes(filter);
        const matchQ = !q || String(a.year).includes(q) || a.theme.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
        return matchTag && matchQ;
      });
    }, [filter, query]);

    const handleGoogleSearch = (e) => {
      e.preventDefault();
      const term = googleQuery.trim() || 'concours personnels de direction';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(`${googleSite} ${term}`)}`, '_blank', 'noopener');
    };

    return h(
      window.AppShell,
      { activePage: 'annales' },

      /* BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '2rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('span', { className: 'badge badge-gold' }, '📚 11 Sessions (2016–2026) • Plans types détaillés • 15 Sources'),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' } }, 'Annales PERDIR & ', h('span', { className: 'gradient-text' }, 'Sources Officielles')),
          h('p', { className: 'hero-desc', style: { marginBottom: '1.1rem' } }, 'Analysez 11 années de sujets, dépliez le plan type opérationnel en 2 parties pour chaque session, téléchargez les rapports de jury et lancez un coaching ciblé avec Google Gemini.'),
          h(
            'div',
            { className: 'cta-row' },
            h('a', { href: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947', target: '_blank', rel: 'noopener', className: 'btn btn-gold btn-sm' }, '🏛️ Archives officielles education.gouv.fr ↗'),
            h('a', { href: 'https://www.ih2ef.gouv.fr/le-film-annuel-des-personnels-de-direction', target: '_blank', rel: 'noopener', className: 'btn btn-ghost btn-sm' }, '🎬 Film annuel IH2EF ↗')
          )
        )
      ),

      /* ANNALES FILTER & GRID */
      h(
        SpringReveal,
        { delay: 60, className: 'page-section' },
        h(
          'div',
          { className: 'filter-bar' },
          h(
            'div',
            { className: 'pill-group' },
            [
              ['all', 'Toutes (2016–2026)'],
              ['reforme', 'Nouvelle formule 5h (2023–2026)'],
              ['pilotage', 'Pilotage & EPLE'],
              ['rh', 'RH & Management'],
              ['valeurs', 'Laïcité & Climat']
            ].map(([val, lbl]) =>
              h('button', { key: val, className: `filter-pill ${filter === val ? 'active' : ''}`, onClick: () => setFilter(val) }, lbl)
            )
          ),
          h('input', {
            type: 'search',
            className: 'text-input',
            style: { minWidth: 260 },
            placeholder: '🔍 Filtrer par année, rôle, thème...',
            value: query,
            onChange: (e) => setQuery(e.target.value)
          })
        ),
        h(
          'div',
          { className: 'grid-3' },
          filteredAnnales.map((a) => {
            const isOpen = Boolean(openOutlines[a.year]);
            const coachUrl = `coach-ia.html?prompt=${encodeURIComponent(`Aide-moi à travailler l'annale PERDIR ${a.year} (Posture : ${a.role} — Thème : "${a.theme}"). Propose une introduction administrative complète (timbre + objet + problématique + annonce de plan), un plan détaillé et les 3 pièges du jury.`)}`;
            return h(
              'article',
              { key: a.year, className: 'card card-hover', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' } },
              h(
                'div',
                null,
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' } },
                  h('span', { style: { fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent-gold)' } }, `Session ${a.year}`),
                  h('span', { className: `badge ${a.year >= 2023 ? 'badge-emerald' : 'badge-blue'}` }, a.voie)
                ),
                h('div', { style: { fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700, margin: '0.45rem 0 0.25rem' } }, `👤 Posture : ${a.role}`),
                h('h3', { style: { fontSize: '1rem', lineHeight: 1.32, marginBottom: '0.45rem' } }, a.theme),
                h('p', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' } }, a.summary),
                h(
                  'div',
                  { style: { fontSize: '0.79rem', padding: '0.5rem 0.68rem', borderRadius: 10, background: 'rgba(245,158,11,0.1)', borderLeft: '3px solid var(--accent-gold)', marginBottom: '0.65rem' } },
                  h('strong', null, `💡 ${a.juryTip}`)
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-ghost btn-sm',
                    style: { width: '100%', marginBottom: '0.4rem' },
                    onClick: () => setOpenOutlines((p) => ({ ...p, [a.year]: !p[a.year] }))
                  },
                  isOpen ? '▲ Masquer le plan type' : '▼ Voir le plan type en 2 parties'
                ),
                h(
                  AnimatedAccordion,
                  { isOpen },
                  h(
                    'ul',
                    { style: { paddingTop: '0.55rem', paddingLeft: '1.1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.3rem' } },
                    a.outline.map((line, i) => h('li', { key: i }, line))
                  )
                )
              ),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem', paddingTop: '0.7rem', borderTop: '1px solid var(--border-subtle)' } },
                h('a', { className: 'btn btn-ghost btn-sm', target: '_blank', rel: 'noopener', href: `https://www.google.com/search?q=${encodeURIComponent(a.searchPdf)}` }, '📄 PDF & Jury ↗'),
                h('a', { className: 'btn btn-primary btn-sm', href: coachUrl }, `✨ Coach IA ${a.year}`)
              )
            );
          })
        )
      ),

      /* MOTEUR DE RECHERCHE GOOGLE OFFICIEL + SOURCES */
      h(
        SpringReveal,
        { delay: 110, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Bibliothèque Complète'),
            h('h2', { className: 'section-title' }, '15 Sources Officielles, Syndicales & Bibliographie')
          )
        ),
        h(
          'div',
          { className: 'card', style: { marginBottom: '1.35rem' } },
          h('h3', { style: { fontSize: '1.04rem', marginBottom: '0.4rem' } }, '🔎 Recherche Google Instantanée dans les Sources Officielles'),
          h('p', { style: { fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' } }, 'Interrogez directement les textes officiels, PDF de rapports de jury, fiches IH2EF ou articles du Code de l’éducation.'),
          h(
            'form',
            { onSubmit: handleGoogleSearch, style: { display: 'flex', gap: '0.6rem', flexWrap: 'wrap' } },
            h(
              'select',
              { className: 'select-input', value: googleSite, onChange: (e) => setGoogleSite(e.target.value), style: { minWidth: 220 } },
              h('option', { value: 'site:education.gouv.fr' }, 'education.gouv.fr (Ministère / BOEN / Annales)'),
              h('option', { value: 'site:ih2ef.gouv.fr' }, 'ih2ef.gouv.fr (IH2EF & Film annuel)'),
              h('option', { value: 'site:legifrance.gouv.fr' }, 'legifrance.gouv.fr (Code de l’éducation / CGFP)'),
              h('option', { value: 'site:eduscol.education.fr' }, 'eduscol.education.fr (Vademecums & Pédagogie)'),
              h('option', { value: 'site:education.gouv.fr filetype:pdf' }, 'PDF officiels (Sujets & Rapports de jury)'),
              h('option', { value: 'site:snpden.net OR site:idfo.org' }, 'SNPDEN & ID-FO (Analyses métier)')
            ),
            h('input', {
              type: 'text',
              className: 'text-input',
              style: { flex: 1, minWidth: 220 },
              placeholder: 'Ex : rapport jury 2025, M9-6 budget EPLE, article R421-20...',
              value: googleQuery,
              onChange: (e) => setGoogleQuery(e.target.value)
            }),
            h('button', { type: 'submit', className: 'btn btn-primary btn-sm' }, 'Rechercher sur Google ↗')
          )
        ),
        h(
          'div',
          { className: 'grid-3' },
          data.sources.map((s) =>
            h(
              TiltCard3D,
              { key: s.title, className: 'card card-hover', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.7rem' }, maxTilt: 4 },
              h(
                'div',
                null,
                h('span', { className: `badge ${s.badge}`, style: { marginBottom: '0.6rem' } }, s.cat),
                h('h3', { style: { fontSize: '1rem', marginBottom: '0.4rem' } }, s.title),
                h('p', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)' } }, s.desc)
              ),
              h('a', { href: s.url, target: '_blank', rel: 'noopener', className: 'source-link' }, `${s.cta} ↗`)
            )
          )
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(AnnalesPage));
})();
