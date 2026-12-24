/* ==========================================================================
   PAGE 5 — STUDIO D’ENTRAÎNEMENT REACT (FLASHCARDS 3D + QCM 20 + DÉFI 3 MIN)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useEffect } = React;
  const { h, SpringReveal, AnimatedRing, usePerdirStore } = window.ReactMotion;

  function EntrainementPage() {
    const store = usePerdirStore();
    const data = window.PERDIR_DATA;

    /* Flashcards 3D State */
    const [order, setOrder] = useState(() => data.flashcards.map((_, i) => i));
    const [fcPos, setFcPos] = useState(0);
    const [flipped, setFlipped] = useState(false);

    /* QCM State */
    const [qIdx, setQIdx] = useState(0);
    const [qScore, setQScore] = useState(0);
    const [qChoice, setQChoice] = useState(null);
    const [qFinished, setQFinished] = useState(false);

    /* Défi Mise en situation 3 min */
    const [caseIdx, setCaseIdx] = useState(0);
    const [challengeSec, setChallengeSec] = useState(180);
    const [challengeRun, setChallengeRun] = useState(false);
    const [showCaseKey, setShowCaseKey] = useState(false);

    useEffect(() => {
      if (!challengeRun) return;
      const id = setInterval(() => {
        setChallengeSec((s) => {
          if (s <= 1) {
            setChallengeRun(false);
            setShowCaseKey(true);
            window.PerdirStore.toast('⏱️ 3 minutes écoulées — Comparez avec le corrigé !');
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return () => clearInterval(id);
    }, [challengeRun]);

    const currentCardId = order[fcPos];
    const currentCard = data.flashcards[currentCardId];
    const isMastered = store.masteredCards.includes(currentCardId);

    const nextCard = () => { setFlipped(false); setFcPos((p) => (p + 1) % order.length); };
    const prevCard = () => { setFlipped(false); setFcPos((p) => (p - 1 + order.length) % order.length); };
    const shuffleCards = () => {
      setFlipped(false);
      setOrder((prev) => [...prev].sort(() => Math.random() - 0.5));
      setFcPos(0);
      window.PerdirStore.toast('🔀 24 Flashcards mélangées');
    };

    const toggleMaster = () => {
      window.PerdirStore.toggleInArray('masteredCards', currentCardId);
      if (!isMastered && window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
    };

    /* QCM handlers */
    const currentQ = data.quiz[qIdx];
    const selectOption = (optIdx) => {
      if (qChoice !== null) return;
      setQChoice(optIdx);
      if (optIdx === currentQ.correct) {
        const nextScore = qScore + 1;
        setQScore(nextScore);
        if (window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
        if (nextScore > store.bestQuiz) {
          window.PerdirStore.update({ bestQuiz: nextScore });
        }
      }
    };

    const nextQuestion = () => {
      if (qIdx < data.quiz.length - 1) {
        setQIdx((i) => i + 1);
        setQChoice(null);
      } else {
        setQFinished(true);
        if (window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
      }
    };

    const restartQuiz = () => {
      setQIdx(0);
      setQScore(0);
      setQChoice(null);
      setQFinished(false);
    };

    const activeCase = data.caseStudies[caseIdx];

    return h(
      window.AppShell,
      { activePage: 'entrainement' },

      /* BANNER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '2rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('span', { className: 'badge badge-emerald' }, '🧠 Mémorisation Active React • 24 Flashcards 3D • 20 Questions QCM'),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' } }, 'Studio d’', h('span', { className: 'gradient-text' }, 'Entraînement Intensif')),
          h('p', { className: 'hero-desc', style: { marginBottom: 0 } }, 'Ancrez les réflexes juridiques et managériaux grâce aux cartes 3D interactives, au QCM complet corrigé et au défi décisionnel de 3 minutes.')
        )
      ),

      /* ROW 1 : FLASHCARDS 3D + QCM 20 */
      h(
        SpringReveal,
        { delay: 60, className: 'page-section' },
        h(
          'div',
          { className: 'grid-2', style: { alignItems: 'start' } },

          /* FLASHCARDS 3D */
          h(
            'div',
            { className: 'card' },
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' } },
              h('h2', { style: { fontSize: '1.12rem' } }, '🃏 Flashcards 3D Interactives'),
              h('span', { className: 'badge badge-indigo' }, `Carte ${fcPos + 1} / ${order.length} • ${store.masteredCards.length} acquises`)
            ),
            h(
              'div',
              { className: 'flashcard-stage' },
              h(
                'div',
                {
                  className: `flashcard-3d ${flipped ? 'flipped' : ''}`,
                  role: 'button',
                  tabIndex: 0,
                  onClick: () => setFlipped((f) => !f),
                  onKeyDown: (e) => { if (e.code === 'Space') { e.preventDefault(); setFlipped((f) => !f); } }
                },
                h(
                  'div',
                  { className: 'fc-face fc-front' },
                  h(
                    'div',
                    { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                    h('span', { className: 'badge badge-gold' }, currentCard.cat),
                    h('span', { style: { fontSize: '0.76rem', color: 'var(--text-secondary)' } }, 'Cliquer pour retourner ↻')
                  ),
                  h('div', { style: { fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)', fontWeight: 700, lineHeight: 1.3 } }, currentCard.q),
                  h('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, `💡 Indice : ${currentCard.hint}`)
                ),
                h(
                  'div',
                  { className: 'fc-face fc-back' },
                  h(
                    'div',
                    { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                    h('span', { className: 'badge badge-emerald' }, 'Réponse & Cadre officiel'),
                    h('span', { style: { fontSize: '0.76rem', color: 'var(--text-secondary)' } }, '↻ Recto')
                  ),
                  h('div', { style: { fontSize: '0.94rem', lineHeight: 1.6 } }, currentCard.a),
                  h('div', { style: { fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--accent-cyan)' } }, `📚 ${currentCard.ref}`)
                )
              )
            ),
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.2rem' } },
              h('button', { className: 'btn btn-ghost btn-sm', onClick: prevCard }, '← Préc.'),
              h('button', { className: 'btn btn-primary btn-sm', onClick: () => setFlipped((f) => !f) }, '↻ Retourner'),
              h('button', { className: isMastered ? 'btn btn-emerald btn-sm' : 'btn btn-gold btn-sm', onClick: toggleMaster }, isMastered ? '✅ Acquise' : '✓ Marquer acquise'),
              h('button', { className: 'btn btn-ghost btn-sm', onClick: nextCard }, 'Suiv. →'),
              h('button', { className: 'btn btn-ghost btn-sm', onClick: shuffleCards, title: 'Mélanger' }, '🔀')
            )
          ),

          /* QCM 20 QUESTIONS */
          h(
            'div',
            { className: 'card' },
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' } },
              h('h2', { style: { fontSize: '1.12rem' } }, '🎯 QCM Complet PERDIR (20 questions)'),
              h('span', { className: 'badge badge-emerald' }, `Score : ${qScore} / ${qFinished ? data.quiz.length : qIdx + (qChoice !== null ? 1 : 0)} (Record : ${store.bestQuiz}/20)`)
            ),
            h(
              'div',
              { style: { height: 7, borderRadius: 99, background: 'var(--border-subtle)', overflow: 'hidden', marginBottom: '1rem' } },
              h('div', { style: { height: '100%', width: `${((qIdx + 1) / data.quiz.length) * 100}%`, background: 'var(--grad-hero)', transition: 'width 0.35s ease' } })
            ),

            qFinished
              ? h(
                  'div',
                  { style: { textAlign: 'center', padding: '1.5rem 0.5rem' } },
                  h('div', { style: { display: 'flex', justifyContent: 'center', marginBottom: '1rem' } }, h(AnimatedRing, { percent: Math.round((qScore / data.quiz.length) * 100), size: 110, strokeWidth: 8, label: `${qScore}/20` })),
                  h('h3', { style: { marginBottom: '0.45rem' } }, qScore >= 16 ? '🏆 Niveau Admissibilité Excellente !' : qScore >= 12 ? '👍 Bon socle — Continuez à affûter !' : '📘 À consolider avec les fiches Programme'),
                  h('p', { style: { fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.1rem' } }, `Vous avez obtenu ${qScore} bonnes réponses sur ${data.quiz.length}.`),
                  h('button', { className: 'btn btn-primary btn-sm', onClick: restartQuiz }, '↺ Rejouer le QCM complet')
                )
              : h(
                  'div',
                  null,
                  h(
                    'div',
                    { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' } },
                    h('span', { style: { fontSize: '0.78rem', fontWeight: 800, color: 'var(--accent-cyan)' } }, `Question ${qIdx + 1} / ${data.quiz.length}`),
                    h('span', { className: 'badge badge-blue' }, currentQ.cat)
                  ),
                  h('div', { style: { fontWeight: 800, fontSize: '1rem', marginBottom: '0.95rem' } }, currentQ.q),
                  currentQ.opts.map((opt, i) => {
                    let cls = 'quiz-option';
                    if (qChoice !== null) {
                      if (i === currentQ.correct) cls += ' correct';
                      else if (i === qChoice) cls += ' wrong';
                    }
                    return h(
                      'button',
                      { key: i, className: cls, disabled: qChoice !== null, onClick: () => selectOption(i) },
                      h('span', { className: 'badge badge-blue' }, ['A', 'B', 'C', 'D'][i]),
                      h('span', null, opt)
                    );
                  }),
                  qChoice !== null &&
                    h(
                      'div',
                      { style: { marginTop: '0.85rem', padding: '0.9rem 1rem', borderRadius: 12, background: 'rgba(59,130,246,0.12)', borderLeft: '4px solid var(--accent-blue)', fontSize: '0.86rem' } },
                      h('strong', null, qChoice === currentQ.correct ? '✅ Exact ! ' : '❌ À retenir : '),
                      currentQ.exp
                    ),
                  h(
                    'div',
                    { style: { display: 'flex', justifyContent: 'space-between', marginTop: '1rem' } },
                    h('button', { className: 'btn btn-ghost btn-sm', onClick: restartQuiz }, '↺ Recommencer'),
                    qChoice !== null &&
                      h('button', { className: 'btn btn-primary btn-sm', onClick: nextQuestion }, qIdx === data.quiz.length - 1 ? '🏆 Voir mon score final' : 'Question suivante →')
                  )
                )
          )
        )
      ),

      /* DÉFI DÉCISIONNEL 3 MINUTES (MISE EN SITUATION CHRONOMÉTRÉE) */
      h(
        SpringReveal,
        { delay: 110, className: 'page-section' },
        h(
          'div',
          { className: 'card' },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' } },
            h(
              'div',
              null,
              h('span', { className: 'badge badge-rose', style: { marginBottom: '0.35rem' } }, '⚡ Défi Oral — Réflexes de Chef d’établissement'),
              h('h2', { style: { fontSize: '1.18rem' } }, `Simulateur de Crise (3 minutes) — ${activeCase.title}`)
            ),
            h(
              'div',
              { style: { fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 800, color: challengeSec <= 30 ? 'var(--accent-rose)' : 'var(--accent-gold)' } },
              `${String(Math.floor(challengeSec / 60)).padStart(2, '0')}:${String(challengeSec % 60).padStart(2, '0')}`
            )
          ),
          h('p', { style: { fontSize: '0.94rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '1rem' } }, `« ${activeCase.situation} »`),
          h(
            'div',
            { style: { display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.9rem' } },
            h('button', { className: 'btn btn-primary btn-sm', onClick: () => setChallengeRun((r) => !r) }, challengeRun ? '⏸ Pause chrono' : '▶ Lancer 3 min de réflexion'),
            h('button', { className: 'btn btn-gold btn-sm', onClick: () => setShowCaseKey((s) => !s) }, showCaseKey ? '🙈 Masquer le corrigé' : '👁️ Afficher la grille de décision'),
            h(
              'button',
              {
                className: 'btn btn-ghost btn-sm',
                onClick: () => {
                  setCaseIdx((i) => (i + 1) % data.caseStudies.length);
                  setChallengeSec(180);
                  setChallengeRun(false);
                  setShowCaseKey(false);
                }
              },
              '🔀 Scénario suivant'
            )
          ),
          showCaseKey &&
            h(
              'div',
              { style: { padding: '1rem 1.15rem', borderRadius: 12, background: 'rgba(16,185,129,0.09)', border: '1px solid rgba(16,185,129,0.35)' } },
              h('strong', { style: { display: 'block', marginBottom: '0.45rem', color: 'var(--accent-emerald)' } }, '✅ Grille de décision attendue par le jury :'),
              h(
                'ul',
                { style: { paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.86rem' } },
                activeCase.reflexes.map((r, i) => h('li', { key: i }, r))
              )
            )
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(EntrainementPage));
})();
