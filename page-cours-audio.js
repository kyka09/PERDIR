/* ==========================================================================
   PAGE 8 — STUDIO COURS AUDIO (28 SUJETS × 2 PISTES = 56 COURS AUDIO)
   Piste 1 : Lecture fidèle du document / cours
   Piste 2 : Analyse, développement écrit 5h & outils de présentation oral
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useEffect, useMemo } = React;
  const { h, SpringReveal } = window.ReactMotion;

  function AudioEqualizer({ active }) {
    return h(
      'div',
      { className: `audio-eq ${active ? 'playing' : ''}`, 'aria-hidden': 'true' },
      [0, 1, 2, 3, 4, 5].map((i) => h('span', { key: i, style: { animationDelay: `${i * 0.12}s` } }))
    );
  }

  function CoursAudioPage() {
    const items = window.NOAH_LIBRARY.allAudioItems;
    const [audioState, setAudioState] = useState(() => window.PerdirAudio.getState());
    const [selectedId, setSelectedId] = useState(items[0].id);
    const [selectedTrack, setSelectedTrack] = useState('lecture'); // 'lecture' | 'analyse'
    const [groupFilter, setGroupFilter] = useState('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
      const unsub = window.PerdirAudio.subscribe(setAudioState);
      return unsub;
    }, []);

    /* Support deep links from Fichiers Noah or Programme: ?item=...&track=lecture|analyse */
    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const pid = params.get('item');
      const ptrack = params.get('track');
      if (pid && items.some((x) => x.id === pid)) {
        setSelectedId(pid);
        if (ptrack === 'lecture' || ptrack === 'analyse') {
          setSelectedTrack(ptrack);
        }
      }
    }, [items]);

    /* Auto-advance playlist when track ends */
    useEffect(() => {
      window.PerdirAudio.onTrackComplete((doneItemId, doneTrack) => {
        if (doneTrack === 'lecture') {
          const item = items.find((x) => x.id === doneItemId);
          if (item) {
            setSelectedId(item.id);
            setSelectedTrack('analyse');
            window.PerdirAudio.playTrack(item.id, 'analyse', item.analyse, 0);
          }
        } else {
          const idx = items.findIndex((x) => x.id === doneItemId);
          if (idx >= 0 && idx < items.length - 1) {
            const next = items[idx + 1];
            setSelectedId(next.id);
            setSelectedTrack('lecture');
            window.PerdirAudio.playTrack(next.id, 'lecture', next.lecture, 0);
          }
        }
      });
    }, [items]);

    const currentItem = useMemo(
      () => items.find((x) => x.id === selectedId) || items[0],
      [items, selectedId]
    );

    const activeParagraphs = selectedTrack === 'analyse' ? currentItem.analyse : currentItem.lecture;
    const isThisPlaying = audioState.playing && audioState.itemId === currentItem.id && audioState.trackType === selectedTrack;
    const isThisPaused = isThisPlaying && audioState.paused;

    const launchAudio = (item, track, startIdx = 0) => {
      setSelectedId(item.id);
      setSelectedTrack(track);
      const chunks = track === 'analyse' ? item.analyse : item.lecture;
      window.PerdirAudio.playTrack(item.id, track, chunks, startIdx);
    };

    const filteredItems = useMemo(() => {
      const q = query.trim().toLowerCase();
      return items.filter((item) => {
        const matchGroup =
          groupFilter === 'all' ||
          (groupFilter === 'noah-dossiers' && (item.folder === 'explications-completes' || item.folder === 'pilotage')) ||
          (groupFilter === 'noah-recap' && item.folder === 'fiches-recap') ||
          (groupFilter === 'cours-perdir' && item.sourceGroup === 'site');
        const matchQ =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q));
        return matchGroup && matchQ;
      });
    }, [items, groupFilter, query]);

    const pctProgress = isThisPlaying && audioState.chunks.length
      ? Math.round(((audioState.chunkIndex + 1) / audioState.chunks.length) * 100)
      : 0;

    return h(
      window.AppShell,
      { activePage: 'audio' },

      /* HERO BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '1.85rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h(
            'div',
            { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
            h('span', { className: 'badge badge-cyan' }, '🎧 28 Sujets • 56 Cours Audio (2 pistes par document)'),
            h('span', { className: 'badge badge-emerald' }, '📱 Compatible Mobile, Tablette & PC'),
            h('span', { className: 'badge badge-gold' }, '🎙️ Piste 1 Lecture • 🧠 Piste 2 Analyse & Outils')
          ),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' } }, 'Studio ', h('span', { className: 'gradient-text' }, 'Cours Audio PERDIR')),
          h('p', { className: 'hero-desc', style: { marginBottom: 0 } }, 'Apprenez par l’écoute sur tous les Documents Noah (22 fichiers) et les 6 Blocs du programme PERDIR : pour chaque sujet, une piste de lecture fidèle du document et une piste dédiée à l’analyse, au développement écrit et aux outils de présentation.')
        )
      ),

      /* MAIN AUDIO PLAYER STUDIO */
      h(
        SpringReveal,
        { delay: 50, className: 'page-section' },
        h(
          'div',
          { className: 'card audio-studio-card' },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' } },
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: '0.9rem' } },
              h(AudioEqualizer, { active: isThisPlaying && !isThisPaused }),
              h(
                'div',
                null,
                h(
                  'div',
                  { style: { display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.25rem' } },
                  h('span', { className: selectedTrack === 'lecture' ? 'badge badge-blue' : 'badge badge-gold' }, selectedTrack === 'lecture' ? '🎙️ Piste 1 — Lecture du document' : '🧠 Piste 2 — Analyse, développement & outils'),
                  h('span', { className: `badge ${currentItem.badge}` }, currentItem.folderLabel)
                ),
                h('h2', { style: { fontSize: '1.15rem' } }, currentItem.title)
              )
            ),
            h(
              'div',
              { style: { display: 'flex', gap: '0.45rem', flexWrap: 'wrap' } },
              h('button', {
                type: 'button',
                className: `filter-pill ${selectedTrack === 'lecture' ? 'active' : ''}`,
                onClick: () => {
                  setSelectedTrack('lecture');
                  if (audioState.playing) launchAudio(currentItem, 'lecture', 0);
                }
              }, '🎙️ Piste 1 : Lecture'),
              h('button', {
                type: 'button',
                className: `filter-pill ${selectedTrack === 'analyse' ? 'active' : ''}`,
                onClick: () => {
                  setSelectedTrack('analyse');
                  if (audioState.playing) launchAudio(currentItem, 'analyse', 0);
                }
              }, '🧠 Piste 2 : Analyse & Outils')
            )
          ),

          /* PROGRESS BAR */
          h(
            'div',
            { style: { height: 7, borderRadius: 99, background: 'var(--border-subtle)', overflow: 'hidden', marginBottom: '1rem' } },
            h('div', { style: { height: '100%', width: `${pctProgress}%`, background: 'var(--grad-hero)', transition: 'width 0.35s ease' } })
          ),

          /* TRANSPORT CONTROLS */
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.1rem' } },
            h(
              'div',
              { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
              !isThisPlaying
                ? h('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => launchAudio(currentItem, selectedTrack, 0) }, '▶ Lancer l’écoute')
                : isThisPaused
                ? h('button', { type: 'button', className: 'btn btn-emerald btn-sm', onClick: () => window.PerdirAudio.resume() }, '▶ Reprendre')
                : h('button', { type: 'button', className: 'btn btn-gold btn-sm', onClick: () => window.PerdirAudio.pause() }, '⏸ Pause'),
              h('button', { type: 'button', className: 'btn btn-ghost btn-sm', onClick: () => window.PerdirAudio.stop() }, '⏹ Stop'),
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-ghost btn-sm',
                  onClick: () => window.PerdirAudio.downloadScript(currentItem.title, currentItem.lecture, currentItem.analyse)
                },
                '📄 Télécharger les 2 scripts (.txt)'
              ),
              currentItem.sourceGroup === 'noah' &&
                h('a', { href: currentItem.fileUrl, download: '', className: 'btn btn-emerald btn-sm' }, `⬇ Document (${currentItem.ext})`)
            ),
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' } },
              h(
                'select',
                {
                  className: 'select-input',
                  style: { fontSize: '0.78rem', padding: '0.38rem 0.65rem' },
                  value: audioState.rate,
                  onChange: (e) => window.PerdirAudio.setRate(Number(e.target.value)),
                  title: 'Vitesse de lecture'
                },
                [0.85, 0.95, 1.05, 1.2, 1.35, 1.5].map((r) => h('option', { key: r, value: r }, `Vitesse ${r}×`))
              ),
              audioState.voices.length > 0 &&
                h(
                  'select',
                  {
                    className: 'select-input',
                    style: { fontSize: '0.78rem', padding: '0.38rem 0.65rem', maxWidth: 210 },
                    value: audioState.voiceURI,
                    onChange: (e) => window.PerdirAudio.setVoice(e.target.value),
                    title: 'Voix française'
                  },
                  audioState.voices.map((v) => h('option', { key: v.voiceURI, value: v.voiceURI }, `${v.name} (${v.lang})`))
                ),
              h(
                'label',
                { style: { display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox',
                  checked: audioState.autoNext,
                  onChange: (e) => window.PerdirAudio.setAutoNext(e.target.checked),
                  style: { accentColor: 'var(--accent-emerald)' }
                }),
                'Enchaîner auto'
              )
            )
          ),

          /* INTERACTIVE KARAOKE TRANSCRIPT (CLICK ANY PARAGRAPH TO JUMP) */
          h(
            'div',
            { className: 'audio-transcript-box' },
            h(
              'div',
              { style: { fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: '0.55rem', textTransform: 'uppercase', letterSpacing: '0.07em' } },
              'Texte synchronisé (cliquez sur un passage pour démarrer la lecture ici) :'
            ),
            activeParagraphs.map((para, idx) => {
              const isCurrent = isThisPlaying && audioState.chunkIndex === idx;
              return h(
                'p',
                {
                  key: `${currentItem.id}-${selectedTrack}-${idx}`,
                  className: `transcript-para ${isCurrent ? 'active' : ''}`,
                  onClick: () => launchAudio(currentItem, selectedTrack, idx)
                },
                h('span', { className: 'para-idx' }, `${idx + 1}`),
                h('span', null, para)
              );
            })
          )
        )
      ),

      /* CATALOG OF ALL 28 AUDIO COURSES (22 DOCUMENTS NOAH + 6 BLOCS PERDIR) */
      h(
        SpringReveal,
        { delay: 90, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Bibliothèque Audio Complète'),
            h('h2', { className: 'section-title' }, `Tous les Cours Audio (${filteredItems.length} sujets • ${filteredItems.length * 2} pistes)`)
          )
        ),
        h(
          'div',
          { className: 'filter-bar' },
          h(
            'div',
            { className: 'pill-group' },
            [
              ['all', `Tout (${items.length})`],
              ['noah-dossiers', 'Documents Noah — Dossiers & Pilotage (12)'],
              ['noah-recap', 'Documents Noah — Fiches Récap (10)'],
              ['cours-perdir', 'Cours PERDIR du site (6 Blocs)']
            ].map(([val, lbl]) =>
              h('button', { key: val, className: `filter-pill ${groupFilter === val ? 'active' : ''}`, onClick: () => setGroupFilter(val) }, lbl)
            )
          ),
          h('input', {
            type: 'search',
            className: 'text-input',
            style: { minWidth: 260 },
            placeholder: '🔍 Chercher un cours audio...',
            value: query,
            onChange: (e) => setQuery(e.target.value)
          })
        ),

        h(
          'div',
          { className: 'grid-2' },
          filteredItems.map((item) => {
            const activeCard = item.id === currentItem.id;
            return h(
              'article',
              {
                key: item.id,
                className: 'card card-hover',
                style: {
                  borderColor: activeCard ? 'var(--accent-cyan)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }
              },
              h(
                'div',
                null,
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' } },
                  h('span', { className: `badge ${item.badge}` }, item.folderLabel),
                  h('span', { className: 'badge badge-emerald' }, '2 pistes audio')
                ),
                h('h3', { style: { fontSize: '1.02rem', lineHeight: 1.3, marginBottom: '0.35rem' } }, item.title),
                h('p', { style: { fontSize: '0.83rem', color: 'var(--text-secondary)' } }, item.subtitle)
              ),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)' } },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-primary btn-sm',
                    onClick: () => {
                      launchAudio(item, 'lecture', 0);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }
                  },
                  '🎙️ Piste 1 : Lecture'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-gold btn-sm',
                    onClick: () => {
                      launchAudio(item, 'analyse', 0);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }
                  },
                  '🧠 Piste 2 : Analyse & Outils'
                ),
                item.sourceGroup === 'noah'
                  ? h('a', { href: item.fileUrl, download: '', className: 'btn btn-ghost btn-sm' }, `⬇ ${item.ext}`)
                  : h('a', { href: item.fileUrl, className: 'btn btn-ghost btn-sm' }, '📘 Voir la fiche')
              )
            );
          })
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(CoursAudioPage));
})();
