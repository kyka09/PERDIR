/* ==========================================================================
   PAGE 2 — ÉPREUVES 2027, CHRONOMÈTRE 5H00 & ORAL RAEP (epreuves.html)
   ========================================================================== */
(function () {
  'use strict';

  const React = window.React;
  const { useState, useEffect } = React;
  const { h, SpringReveal, TiltCard3D, AnimatedRing, usePerdirStore } = window.ReactMotion;

  const PHASES = [
    { name: 'Phase 1 : Décryptage commande & survol dossier (20 min)', limit: 0.07 },
    { name: 'Phase 2 : Lecture analytique & matrice juridique (70 min)', limit: 0.30 },
    { name: 'Phase 3 : Plan détaillé en 2 parties / 4 sous-parties (30 min)', limit: 0.40 },
    { name: 'Phase 4 : Rédaction administrative & propositions (2h30)', limit: 0.90 },
    { name: 'Phase 5 : Relecture, orthographe & explicitation des sigles (30 min)', limit: 1.01 }
  ];

  function EpreuvesPage() {
    const store = usePerdirStore();
    const [totalSec, setTotalSec] = useState(300 * 60);
    const [remaining, setRemaining] = useState(300 * 60);
    const [running, setRunning] = useState(false);

    useEffect(() => {
      if (!running) return;
      const id = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setRunning(false);
            if (window.PerdirCanvas) window.PerdirCanvas.launchConfetti();
            window.PerdirStore.toast('🏁 Temps écoulé — Posez le stylo !');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(id);
    }, [running]);

    const setMode = (minutes) => {
      setRunning(false);
      setTotalSec(minutes * 60);
      setRemaining(minutes * 60);
    };

    const elapsedRatio = 1 - remaining / totalSec;
    const activePhaseIdx = Math.max(0, PHASES.findIndex((p) => elapsedRatio < p.limit));
    const hh = String(Math.floor(remaining / 3600)).padStart(2, '0');
    const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');

    const oralList = window.PERDIR_DATA.oralChecklist;
    const oralDoneCount = oralList.filter((o) => store.oralChecklist.includes(o.id)).length;

    return h(
      window.AppShell,
      { activePage: 'epreuves' },

      /* HEADER */
      h(
        SpringReveal,
        null,
        h(
          'section',
          { className: 'hero-banner', style: { padding: '2rem 2.2rem' } },
          h('div', { className: 'hero-orb' }),
          h('span', { className: 'badge badge-gold' }, '📅 Session 2027 • 13 & 14 janvier • Dossier RAEP : 1er mars 2027'),
          h('h1', { className: 'hero-title', style: { fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' } }, 'Épreuves, ', h('span', { className: 'gradient-text' }, 'Méthode 5h00 & Oral RAEP')),
          h('p', { className: 'hero-desc', style: { marginBottom: 0 } }, 'Tout le cadre officiel des concours interne et 3e voie, votre chronomètre de simulation chronophasé, la grille d’évaluation des jurys et le plan de préparation à l’oral d’admission.')
        )
      ),

      /* CALENDRIER 3 COLONNES */
      h(
        SpringReveal,
        { delay: 60, className: 'page-section' },
        h(
          'div',
          { className: 'grid-3' },
          h(
            TiltCard3D,
            null,
            h('span', { className: 'badge badge-blue' }, 'Concours Interne'),
            h('h3', { style: { margin: '0.7rem 0 0.45rem' } }, 'Mercredi 13 janvier 2027 (9h–14h)'),
            h('p', { style: { fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' } }, 'Note de synthèse de 5 heures (coef. 1) à partir d’un dossier juridique et institutionnel (10 à 20 pièces). Posture complète de chef d’établissement avec diagnostic et plan d’actions.'),
            h('span', { className: 'badge badge-emerald' }, '1 épreuve écrite d’admissibilité')
          ),
          h(
            TiltCard3D,
            null,
            h('span', { className: 'badge badge-indigo' }, 'Troisième Concours'),
            h('h3', { style: { margin: '0.7rem 0 0.45rem' } }, '13 & 14 janvier 2027'),
            h('p', { style: { fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' } }, 'Mercredi 13 janv. (9h–13h) : Évaluation des connaissances (4h). Jeudi 14 janv. (9h–13h) : Note de synthèse (4h) sur dossier professionnel.'),
            h('span', { className: 'badge badge-gold' }, '2 épreuves écrites d’admissibilité')
          ),
          h(
            TiltCard3D,
            null,
            h('span', { className: 'badge badge-rose' }, 'Admission • Oral & RAEP'),
            h('h3', { style: { margin: '0.7rem 0 0.45rem' } }, 'Dépôt Cyclades : 1er mars 2027'),
            h('p', { style: { fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' } }, 'Dépôt du dossier de présentation (CV, lettre de motivation, parcours) sur Cyclades (« Mes justificatifs ») au plus tard le 1er mars 2027 pour les admissibles.'),
            h('span', { className: 'badge badge-cyan' }, 'Entretien avec le jury national')
          )
        )
      ),

      /* SIMULATEUR CHRONOMÈTRE + MÉTHODE */
      h(
        SpringReveal,
        { delay: 110, className: 'page-section' },
        h(
          'div',
          { className: 'grid-2' },
          h(
            'div',
            { className: 'card' },
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' } },
              h('h2', { style: { fontSize: '1.15rem' } }, '⏱️ Simulateur Chronomètre Note de Synthèse'),
              h(
                'div',
                { style: { display: 'flex', gap: '0.4rem' } },
                h('button', { className: `filter-pill ${totalSec === 18000 ? 'active' : ''}`, onClick: () => setMode(300) }, 'Interne (5h00)'),
                h('button', { className: `filter-pill ${totalSec === 14400 ? 'active' : ''}`, onClick: () => setMode(240) }, '3e Concours (4h00)')
              )
            ),
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', margin: '1rem 0' } },
              h(AnimatedRing, { percent: Math.round(elapsedRatio * 100), size: 96, strokeWidth: 7, label: `${Math.round(elapsedRatio * 100)}%` }),
              h(
                'div',
                null,
                h('div', { style: { fontFamily: 'var(--font-mono)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, background: 'var(--grad-hero)', WebkitBackgroundClip: 'text', color: 'transparent' } }, `${hh}:${mm}:${ss}`),
                h('div', { style: { fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent-cyan)' } }, remaining === 0 ? '🏁 Simulation terminée !' : PHASES[activePhaseIdx].name)
              )
            ),
            h(
              'div',
              { className: 'phase-track' },
              PHASES.map((p, idx) =>
                h('div', {
                  key: p.name,
                  title: p.name,
                  className: `phase-seg ${idx < activePhaseIdx ? 'done' : idx === activePhaseIdx ? 'active' : ''}`
                })
              )
            ),
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'center', gap: '0.55rem', flexWrap: 'wrap', marginTop: '1.1rem' } },
              h('button', { className: 'btn btn-primary btn-sm', onClick: () => { setRunning(true); window.PerdirStore.toast('⏱️ Épreuve lancée !'); } }, running ? '● En cours...' : '▶ Démarrer'),
              h('button', { className: 'btn btn-ghost btn-sm', onClick: () => setRunning(false) }, '⏸ Pause'),
              h('button', { className: 'btn btn-ghost btn-sm', onClick: () => { setRunning(false); setRemaining(totalSec); } }, '↺ Réinitialiser'),
              h('button', { className: 'btn btn-ghost btn-sm', onClick: () => setRemaining((r) => Math.max(0, r - 900)) }, '⏩ +15 min (test)')
            )
          ),

          /* MÉTHODOLOGIE */
          h(
            'div',
            { className: 'card' },
            h('h2', { style: { fontSize: '1.15rem', marginBottom: '0.85rem' } }, '🧭 Grille des attendus des Rapports de Jury'),
            h(
              'ul',
              { style: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.87rem' } },
              h('li', null, h('strong', null, '1. Triptyque de commande : '), 'Identifier immédiatement Qui j’incarne (Principal/Proviseur), À qui j’écris (DASEN, Recteur, CA) et Quel livrable opérationnel est exigé.'),
              h('li', null, h('strong', null, '2. En-tête administratif irréprochable : '), 'Timbre de l’EPLE, lieu/date, destinataire sous couvert si nécessaire, Objet précis et synthétique.'),
              h('li', null, h('strong', null, '3. Plan apparent 2 parties / 4 sous-parties : '), 'Titres courts, dynamiques et orientés pilotage (jamais de titres vagues type « Constats » ou « Solutions » seuls).'),
              h('li', null, h('strong', null, '4. Zéro hors-sol & croisement des pièces : '), 'Citer les textes juridiques, chiffres et circulaires du dossier de façon croisée sans jamais résumer Doc 1, Doc 2…'),
              h('li', null, h('strong', null, '5. Rigueur de forme : '), 'Syntaxe sobre, phrases courtes, TOUS les sigles explicités à la 1re occurrence, propositions chiffrées et calendées.')
            )
          )
        )
      ),

      /* PRÉPARATION ORAL & DOSSIER RAEP */
      h(
        SpringReveal,
        { delay: 140, className: 'page-section' },
        h(
          'div',
          { className: 'section-header' },
          h(
            'div',
            null,
            h('div', { className: 'section-kicker' }, 'Cap sur l’Admission'),
            h('h2', { className: 'section-title' }, 'Préparation du Dossier RAEP (1er mars 2027) & Oral'),
            h('p', { className: 'section-subtitle' }, 'Anticipez dès maintenant votre dossier de présentation Cyclades et votre posture d’entretien devant le jury.')
          ),
          h('span', { className: 'badge badge-emerald' }, `${oralDoneCount} / ${oralList.length} étapes prêtes`)
        ),
        h(
          'div',
          { className: 'card' },
          oralList.map((item) => {
            const done = store.oralChecklist.includes(item.id);
            return h(
              'label',
              { key: item.id, className: `topic-item ${done ? 'checked' : ''}` },
              h('input', {
                type: 'checkbox',
                checked: done,
                onChange: () => window.PerdirStore.toggleInArray('oralChecklist', item.id)
              }),
              h(
                'div',
                null,
                h('div', { style: { fontWeight: 800, fontSize: '0.94rem' } }, item.title),
                h('div', { style: { fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.18rem' } }, item.detail)
              )
            );
          }),
          h(
            'div',
            { style: { marginTop: '1rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' } },
            h('a', { href: 'coach-ia.html?persona=oral', className: 'btn btn-primary btn-sm' }, '🎭 Lancer un Oral Blanc avec le Coach IA Gemini'),
            h('a', { href: 'https://exacyc.orion.education.fr/cyccandidat/portal/accueil', target: '_blank', rel: 'noopener', className: 'btn btn-ghost btn-sm' }, '🏛️ Ouvrir mon espace Cyclades ↗')
          )
        )
      )
    );
  }

  window.ReactDOM.createRoot(document.getElementById('root')).render(h(EpreuvesPage));
})();
