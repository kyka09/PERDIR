/* ==========================================================================
   PAGE 1 — ACCUEIL & TABLEAU DE BORD (index.html)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { h, SpringReveal, TiltCard3D, AnimatedRing, FlipDigit, usePerdirStore, useExamCountdown, useSpringNumber } = window.ReactMotion;

  function HomePage() {
    const store = usePerdirStore();
    const cd = useExamCountdown();
    const metrics = window.PerdirStore.getProgressMetrics();
    const animatedSprint = useSpringNumber(Math.round((metrics.spDone / metrics.totalSprint) * 100));

    const QUICK_CARDS = [
      {
        href: 'fichiers-noah.html',
        badge: '22 Fichiers • Téléchargement direct',
        badgeClass: 'badge-gold',
        title: '📁 Fichiers Noah (Documents Noah)',
        desc: 'Tous les dossiers complets (10 PDF), fiches récapitulatives express (10 PDF) et cours de pilotage/instances (2 DOCX) organisés, lisibles et téléchargeables partout.'
      },
      {
        href: 'cours-audio.html',
        badge: '28 Sujets • 56 Pistes Audio',
        badgeClass: 'badge-cyan',
        title: '🎧 Cours Audio (Lecture + Analyse)',
        desc: 'Pour chaque document Noah et chaque bloc PERDIR : une piste Lecture fidèle du cours + une piste Analyse, développement écrit et outils de présentation orale.'
      },
      {
        href: 'epreuves.html',
        badge: 'Méthodologie & 5h00',
        badgeClass: 'badge-blue',
        title: '⏱️ Épreuves, Simulateur 5h & Oral RAEP',
        desc: 'Chronomètre interactif 5h/4h découpé en 5 phases, méthode complète de la Note de synthèse et préparation de l’oral (dépôt Cyclades 1er mars 2027).'
      },
      {
        href: 'programme.html',
        badge: '6 Blocs • 24 Thèmes • 36 Sigles',
        badgeClass: 'badge-indigo',
        title: '📘 Programme, Glossaire & Études de Cas',
        desc: 'Fiches juridiques EPLE / M9-6 / CGFP / Laïcité, glossaire filtrable des 36 sigles indispensables et 6 mises en situation réalistes corrigées.'
      },
      {
        href: 'annales.html',
        badge: 'Sessions 2016–2026 • 15 Sources',
        badgeClass: 'badge-gold',
        title: '📚 Annales (2016–2026) & Sources',
        desc: '11 sessions d’annales avec plans types détaillés en 2 parties, rapports de jury, IH2EF, Légifrance, Éduscol et recherche Google ciblée.'
      },
      {
        href: 'entrainement.html',
        badge: '24 Flashcards 3D • QCM 20 Q.',
        badgeClass: 'badge-emerald',
        title: '🧠 Studio d’Entraînement React',
        desc: 'Cartes 3D interactives avec suivi d’acquisition, QCM chronométré de 20 questions avec confettis et simulateur de prise de décision 3 min.'
      },
      {
        href: 'coach-ia.html',
        badge: 'API Google Gemini v1beta',
        badgeClass: 'badge-cyan',
        title: '✨ Coach IA Jury PERDIR (Gemini)',
        desc: '4 personas (Président de jury, Correcteur 5h, Oral blanc, Juriste EPLE), test & diagnostic live de l’API Google Gemini et mode local inclus.'
      }
    ];

    return h(
      window.AppShell,
      { activePage: 'home' },

      /* HERO BANNER */
      h(
        SpringReveal,
        { delay: 0 },
        h(
          'section',
          { className: 'hero-banner' },
          h('div', { className: 'hero-orb' }),
          h('div', { className: 'hero-orb-2' }),
          h(
            'div',
            { className: 'grid-asymmetric', style: { position: 'relative', zIndex: 2, alignItems: 'center' } },
            h(
              'div',
              null,
              h(
                'div',
                { style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' } },
                h('span', { className: 'badge badge-gold' }, '📅 Admissibilité : Mercredi 13 janvier 2027 • 09h00'),
                h('span', { className: 'badge badge-blue' }, '⚛️ Animations React 18'),
                h('span', { className: 'badge badge-cyan' }, '⚡ API Google Gemini vérifiée')
              ),
              h('h1', { className: 'hero-title' }, 'Réussir le concours ', h('span', { className: 'gradient-text' }, 'PERDIR 2027')),
              h(
                'p',
                { className: 'hero-desc' },
                'Plateforme multi-pages complète pour préparer le concours de ',
                h('strong', null, 'Personnel de Direction (Principal / Proviseur / Adjoint)'),
                ' : 6 blocs réglementaires, 11 années d’annales (2016–2026) avec plans types, 36 sigles EPLE, 6 études de cas corrigées, 24 flashcards 3D, QCM 20 questions, simulateur 5h et Coach IA Google Gemini.'
              ),
              h(
                'div',
                { className: 'cta-row' },
                h('a', { href: 'fichiers-noah.html', className: 'btn btn-gold' }, '📁 Fichiers Noah (22 docs)'),
                h('a', { href: 'cours-audio.html', className: 'btn btn-primary' }, '🎧 Cours Audio (56 pistes)'),
                h('a', { href: 'coach-ia.html', className: 'btn btn-ghost' }, '✨ Coach IA Gemini')
              )
            ),

            /* RIGHT COUNTDOWN + GLOBAL PROGRESS */
            h(
              'div',
              { className: 'countdown-panel' },
              h(
                'div',
                { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' } },
                h('span', { style: { fontWeight: 800, fontSize: '0.92rem' } }, '⏱️ Compte à rebours — Admissibilité'),
                h('span', { className: 'badge badge-emerald' }, cd.expired ? 'Jour J !' : '13 janv. 2027 • 09h00')
              ),
              h(
                'div',
                { className: 'countdown-boxes' },
                h(FlipDigit, { value: cd.days, label: 'Jours' }),
                h(FlipDigit, { value: cd.hours, label: 'Heures' }),
                h(FlipDigit, { value: cd.mins, label: 'Min' }),
                h(FlipDigit, { value: cd.secs, label: 'Sec' })
              ),
              h(
                'div',
                { style: { display: 'flex', alignItems: 'center', gap: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' } },
                h(AnimatedRing, { percent: metrics.pct, size: 74, strokeWidth: 6 }),
                h(
                  'div',
                  { style: { flex: 1, fontSize: '0.84rem' } },
                  h('div', { style: { fontWeight: 800, marginBottom: '0.25rem' } }, 'Progression globale synchronisée'),
                  h(
                    'div',
                    { style: { color: 'var(--text-secondary)', lineHeight: 1.5 } },
                    `${metrics.tDone}/${metrics.totalTopics} thèmes • ${metrics.fcDone}/${metrics.totalCards} flashcards`,
                    h('br'),
                    `Sprint : ${metrics.spDone}/${metrics.totalSprint} j • Meilleur QCM : `,
                    h('strong', { style: { color: 'var(--accent-emerald)' } }, `${metrics.bestQuiz}/${metrics.totalQuiz}`)
                  )
                )
              )
            )
          )
        )
      ),

      /* STUDIO 3D SPLINE DESIGN */
      h(
        SpringReveal,
        { delay: 60, className: 'page-section' },
        h(window.Spline3DStudio)
      ),

      /* NAVIGATION PAR MODULES (5 PAGES DÉDIÉES) */
      h(
        SpringReveal,
        { delay: 80, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Architecture Multi-Pages'),
            h('h2', { className: 'section-title' }, 'Explorez vos 5 espaces dédiés'),
            h('p', { className: 'section-subtitle' }, 'Chaque module dispose de sa propre page dédiée, avec une sauvegarde automatique et partagée de votre avancement.')
          )
        ),
        h(
          'div',
          { className: 'grid-3' },
          QUICK_CARDS.map((c, idx) =>
            h(
              SpringReveal,
              { key: c.href, delay: idx * 70 },
              h(
                'a',
                { href: c.href, style: { textDecoration: 'none', display: 'block', height: '100%' } },
                h(
                  TiltCard3D,
                  { className: 'card card-hover', style: { height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.8rem' } },
                  h(
                    'div',
                    null,
                    h('span', { className: `badge ${c.badgeClass}` }, c.badge),
                    h('h3', { style: { fontSize: '1.1rem', margin: '0.7rem 0 0.45rem' } }, c.title),
                    h('p', { style: { fontSize: '0.86rem', color: 'var(--text-secondary)' } }, c.desc)
                  ),
                  h('div', { className: 'source-link' }, 'Ouvrir cette page →')
                )
              )
            )
          )
        )
      ),

      /* SPRINT 21 JOURS */
      h(
        SpringReveal,
        { delay: 120, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Rétroplanning Intensif'),
            h('h2', { className: 'section-title' }, 'Sprint 21 Jours — Jusqu’au 13 janvier 2027'),
            h('p', { className: 'section-subtitle' }, 'Cochez chaque journée accomplie : 3 semaines structurées avec 3 notes de synthèse blanches en temps réel.')
          ),
          h('span', { className: 'badge badge-emerald' }, `${metrics.spDone} / ${metrics.totalSprint} jours (${Math.round(animatedSprint)}%)`)
        ),
        h(
          'div',
          { style: { height: 9, borderRadius: 99, background: 'var(--border-subtle)', overflow: 'hidden', marginBottom: '1.35rem' } },
          h('div', {
            style: {
              height: '100%',
              width: `${animatedSprint}%`,
              background: 'var(--grad-hero)',
              transition: 'width 0.35s ease'
            }
          })
        ),
        h(
          'div',
          { className: 'grid-3' },
          window.PERDIR_DATA.sprintWeeks.map((w, i) =>
            h(
              SpringReveal,
              { key: w.week, delay: i * 90 },
              h(
                'div',
                { className: 'card', style: { height: '100%' } },
                h('span', { className: `badge ${w.badge}`, style: { marginBottom: '0.5rem' } }, w.week),
                h('h3', { style: { fontSize: '1rem', marginBottom: '0.85rem' } }, w.goal),
                w.days.map((d) => {
                  const done = store.sprintDone.includes(d.id);
                  return h(
                    'label',
                    { key: d.id, className: `sprint-day ${done ? 'done' : ''}` },
                    h('input', {
                      type: 'checkbox',
                      checked: done,
                      onChange: () => {
                        window.PerdirStore.toggleInArray('sprintDone', d.id);
                        if (!done && window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
                      }
                    }),
                    h('span', null, d.txt)
                  );
                })
              )
            )
          )
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(HomePage));
})();
