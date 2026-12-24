/* ==========================================================================
   PAGE 7 — FICHIERS NOAH / DOCUMENTS NOAH (fichiers-noah.html)
   All 22 documents exported from "Je t'aime", organized, previewable & downloadable
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useMemo, useEffect } = React;
  const { h, SpringReveal, TiltCard3D } = window.ReactMotion;

  function FichiersNoahPage() {
    const docs = window.NOAH_LIBRARY.documents;
    const [folderFilter, setFolderFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [previewDoc, setPreviewDoc] = useState(null);

    useEffect(() => {
      if (!previewDoc) return;
      const onKey = (e) => {
        if (e.key === 'Escape') setPreviewDoc(null);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [previewDoc]);

    const counts = useMemo(() => ({
      all: docs.length,
      pilotage: docs.filter((d) => d.folder === 'pilotage').length,
      'explications-completes': docs.filter((d) => d.folder === 'explications-completes').length,
      'fiches-recap': docs.filter((d) => d.folder === 'fiches-recap').length
    }), [docs]);

    const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();
      return docs.filter((d) => {
        const matchFolder = folderFilter === 'all' || d.folder === folderFilter;
        const matchQ =
          !q ||
          d.title.toLowerCase().includes(q) ||
          d.subtitle.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q));
        return matchFolder && matchQ;
      });
    }, [docs, folderFilter, query]);

    return h(
      window.AppShell,
      { activePage: 'noah' },

      /* HERO BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '2rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('div', { className: 'hero-orb-2' }),
          h(
            'div',
            { style: { position: 'relative', zIndex: 2 } },
            h(
              'div',
              { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
              h('span', { className: 'badge badge-gold' }, '📁 22 Documents organisés • 2,55 Mo'),
              h('span', { className: 'badge badge-emerald' }, '⬇ 100 % Téléchargeables sur tout appareil'),
              h('span', { className: 'badge badge-cyan' }, '🎧 2 Cours Audio par document (Lecture + Analyse)')
            ),
            h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.9rem, 3.8vw, 2.85rem)' } }, 'Documents ', h('span', { className: 'gradient-text' }, 'Noah')),
            h(
              'p',
              { className: 'hero-desc', style: { marginBottom: '1.2rem' } },
              'Tous les dossiers complets, fiches récapitulatives et cours de pilotage exportés et mis en page proprement. Téléchargez chaque document individuellement ou en archive complète, prévisualisez les PDF directement en ligne et lancez les deux cours audio associés (Lecture fidèle + Analyse & Outils de présentation).'
            ),
            h(
              'div',
              { className: 'cta-row' },
              h('a', { href: 'fichiers-noah/documents-noah-complet.zip', download: 'documents-noah-complet.zip', className: 'btn btn-gold' }, '📦 Tout télécharger en 1 clic (.zip — 2,4 Mo)'),
              h('a', { href: 'cours-audio.html', className: 'btn btn-primary' }, '🎧 Ouvrir le Studio Cours Audio (56 pistes)')
            )
          )
        )
      ),

      /* STATS STRIP */
      h(
        SpringReveal,
        { delay: 50, className: 'page-section' },
        h(
          'div',
          { className: 'grid-3' },
          h(
            TiltCard3D,
            { onClick: () => setFolderFilter('pilotage'), style: { cursor: 'pointer' } },
            h('span', { className: 'badge badge-cyan' }, 'Dossier 1 • 2 fichiers DOCX'),
            h('h3', { style: { margin: '0.6rem 0 0.35rem' } }, '📊 Pilotage & Instances EPLE'),
            h('p', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)' } }, 'Cours complet sur les indicateurs (IPS, IVAL, IVAC, InserJeunes, ARCHIPEL) et tableau récapitulatif de toutes les instances.')
          ),
          h(
            TiltCard3D,
            { onClick: () => setFolderFilter('explications-completes'), style: { cursor: 'pointer' } },
            h('span', { className: 'badge badge-indigo' }, 'Dossier 2 • 10 dossiers PDF'),
            h('h3', { style: { margin: '0.6rem 0 0.35rem' } }, '📚 Explications Complètes (18–28 p.)'),
            h('p', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)' } }, '10 dossiers approfondis du chef d’établissement à jour au 23 décembre 2026 : Climat, Évaluation, CEE, Crise, 6e, RH, Collèges en progrès, pHARe, Santé mentale, Égalité.')
          ),
          h(
            TiltCard3D,
            { onClick: () => setFolderFilter('fiches-recap'), style: { cursor: 'pointer' } },
            h('span', { className: 'badge badge-gold' }, 'Dossier 3 • 10 fiches PDF'),
            h('h3', { style: { margin: '0.6rem 0 0.35rem' } }, '⚡ Fiches Récapitulatives Express (2 p.)'),
            h('p', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)' } }, '10 fiches synthétiques ultra-denses prêtes pour les dernières révisions : chiffres clés, instances, territoires, phrases clés et pièges d’oral.')
          )
        )
      ),

      /* FILTER BAR & DOCUMENTS NOAH GRID */
      h(
        SpringReveal,
        { delay: 90, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Bibliothèque Téléchargeable'),
            h('h2', { className: 'section-title' }, `Documents Noah (${filtered.length} affichés)`)
          )
        ),
        h(
          'div',
          { className: 'filter-bar' },
          h(
            'div',
            { className: 'pill-group' },
            [
              ['all', `Tous (${counts.all})`],
              ['pilotage', `Pilotage & Instances (${counts.pilotage})`],
              ['explications-completes', `Explications Complètes (${counts['explications-completes']})`],
              ['fiches-recap', `Fiches Récap (${counts['fiches-recap']})`]
            ].map(([val, lbl]) =>
              h('button', { key: val, className: `filter-pill ${folderFilter === val ? 'active' : ''}`, onClick: () => setFolderFilter(val) }, lbl)
            )
          ),
          h('input', {
            type: 'search',
            className: 'text-input',
            style: { minWidth: 270 },
            placeholder: '🔍 Filtrer par thème (climat, pHARe, 6e, crise, IPS)...',
            value: query,
            onChange: (e) => setQuery(e.target.value)
          })
        ),

        h(
          'div',
          { className: 'grid-2' },
          filtered.map((doc) =>
            h(
              'article',
              { key: doc.id, className: 'card card-hover', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' } },
              h(
                'div',
                null,
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' } },
                  h('span', { className: `badge ${doc.badge}` }, doc.folderLabel),
                  h('span', { className: 'badge badge-blue', style: { fontFamily: 'var(--font-mono)' } }, `${doc.ext} • ${doc.sizeKB} Ko`)
                ),
                h('h3', { style: { fontSize: '1.06rem', lineHeight: 1.3, marginBottom: '0.4rem' } }, doc.title),
                h('p', { style: { fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' } }, doc.subtitle),
                h(
                  'div',
                  { style: { fontSize: '0.79rem', padding: '0.5rem 0.7rem', borderRadius: 10, background: 'rgba(6,182,212,0.1)', borderLeft: '3px solid var(--accent-cyan)', marginBottom: '0.6rem' } },
                  h('strong', null, '📌 Repères : '),
                  doc.keyStats
                ),
                h(
                  'div',
                  { style: { display: 'flex', gap: '0.35rem', flexWrap: 'wrap' } },
                  doc.tags.map((t) => h('span', { key: t, className: 'badge badge-indigo', style: { fontSize: '0.7rem' } }, t))
                )
              ),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' } },
                h('a', { href: doc.fileUrl, download: '', className: 'btn btn-emerald btn-sm' }, `⬇ Télécharger (${doc.ext})`),
                doc.ext === 'PDF' &&
                  h('button', { type: 'button', className: 'btn btn-ghost btn-sm', onClick: () => setPreviewDoc(doc) }, '👁️ Lire PDF'),
                h('a', { href: `cours-audio.html?item=${encodeURIComponent(doc.id)}&track=lecture`, className: 'btn btn-primary btn-sm' }, '🎙️ Audio Lecture'),
                h('a', { href: `cours-audio.html?item=${encodeURIComponent(doc.id)}&track=analyse`, className: 'btn btn-gold btn-sm' }, '🧠 Audio Analyse & Outils')
              )
            )
          )
        )
      ),

      /* INLINE PDF PREVIEW MODAL (PORTAL ABOVE NAVBAR) */
      previewDoc &&
        window.ReactDOM.createPortal(
          h(
            'div',
            {
              className: 'pdf-modal-backdrop',
              onClick: (e) => { if (e.target === e.currentTarget) setPreviewDoc(null); }
            },
            h(
              'div',
              { className: 'pdf-modal-box' },
              h(
                'div',
                { className: 'pdf-modal-header' },
                h('strong', { style: { fontSize: '0.96rem' } }, `📄 ${previewDoc.title}`),
                h(
                  'div',
                  { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
                  h('a', { href: previewDoc.fileUrl, download: '', className: 'btn btn-emerald btn-sm' }, '⬇ Télécharger'),
                  h('a', { href: previewDoc.fileUrl, target: '_blank', rel: 'noopener', className: 'btn btn-ghost btn-sm' }, '↗ Nouvel onglet'),
                  h('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => setPreviewDoc(null) }, '✕ Fermer')
                )
              ),
              h('iframe', {
                src: previewDoc.fileUrl,
                title: previewDoc.title,
                style: { width: '100%', flex: 1, border: 'none', background: '#fff' }
              })
            )
          ),
          document.body
        )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(FichiersNoahPage));
})();
