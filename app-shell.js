/* ==========================================================================
   PERDIR 2027 — SHARED REACT APP SHELL (MULTI-PAGE NAV, PROGRESS & FOOTER)
   ========================================================================== */
(function (global) {
  'use strict';

  const React = global.React;
  const { useEffect, useState } = React;
  const { h, usePerdirStore, useExamCountdown } = global.ReactMotion;

  const NAV_ITEMS = [
    { id: 'home', href: 'index.html', label: 'Accueil', icon: '🏠' },
    { id: 'noah', href: 'fichiers-noah.html', label: 'Fichiers Noah', icon: '📁' },
    { id: 'audio', href: 'cours-audio.html', label: 'Cours Audio', icon: '🎧' },
    { id: 'epreuves', href: 'epreuves.html', label: 'Épreuves & 5h', icon: '⏱️' },
    { id: 'programme', href: 'programme.html', label: 'Programme & Cas', icon: '📘' },
    { id: 'annales', href: 'annales.html', label: 'Annales & Sources', icon: '📚' },
    { id: 'entrainement', href: 'entrainement.html', label: 'Flashcards & QCM', icon: '🧠' },
    { id: 'coach', href: 'coach-ia.html', label: 'Coach IA', icon: '✨' }
  ];

  function AppShell({ activePage, children }) {
    const store = usePerdirStore();
    const cd = useExamCountdown();
    const [scrollPct, setScrollPct] = useState(0);

    useEffect(() => {
      if (global.PerdirCanvas) global.PerdirCanvas.init();
      const onScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
        setScrollPct(Math.min(100, Math.max(0, (doc.scrollTop / max) * 100)));
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toggleTheme = () => {
      const next = store.theme === 'dark' ? 'light' : 'dark';
      global.PerdirStore.update({ theme: next });
      global.PerdirStore.toast(next === 'dark' ? '🌙 Thème sombre activé' : '☀️ Thème clair activé');
    };

    const toggleAnim = () => {
      const next = !store.animationsEnabled;
      global.PerdirStore.update({ animationsEnabled: next });
      global.PerdirStore.toast(next ? '✨ Animations React & Canvas activées' : '⏸ Animations mises en pause');
    };

    return h(
      React.Fragment,
      null,
      h('div', { className: 'tricolore-bar' }),
      h('div', { className: 'scroll-progress', style: { width: `${scrollPct}%` } }),

      /* Sticky Navbar */
      h(
        'header',
        { className: 'navbar' },
        h(
          'div',
          { className: 'nav-inner' },
          h(
            'a',
            { href: 'index.html', className: 'brand' },
            h('div', { className: 'brand-emblem' }, '🎓'),
            h(
              'div',
              null,
              'PERDIR 2027',
              h('span', { className: 'brand-sub' }, 'Personnel de Direction')
            )
          ),
          h(
            'nav',
            { className: 'nav-links', 'aria-label': 'Navigation principale' },
            NAV_ITEMS.map((item) =>
              h(
                'a',
                {
                  key: item.id,
                  href: item.href,
                  className: `nav-link ${activePage === item.id ? 'active' : ''}`
                },
                h('span', null, item.icon),
                h('span', null, item.label)
              )
            )
          ),
          h(
            'div',
            { className: 'nav-actions' },
            h(
              'span',
              { className: 'nav-mini-cd', title: 'Temps restant avant le 13 janvier 2027 à 09h00' },
              cd.expired ? 'Jour J !' : `J-${Number(cd.days)} • ${cd.hours}h${cd.mins}`
            ),
            h(
              'button',
              {
                className: 'icon-btn',
                onClick: toggleAnim,
                title: store.animationsEnabled ? 'Mettre en pause les animations' : 'Réactiver les animations'
              },
              store.animationsEnabled ? '✨' : '⏸'
            ),
            h(
              'button',
              {
                className: 'icon-btn',
                onClick: toggleTheme,
                title: 'Basculer thème clair / sombre'
              },
              store.theme === 'dark' ? '☀️' : '🌙'
            )
          )
        )
      ),

      /* Main Page Content */
      h('main', { className: 'page-main' }, children),

      /* Footer */
      h(
        'footer',
        { className: 'site-footer' },
        h(
          'div',
          { className: 'footer-inner' },
          h(
            'div',
            null,
            h('strong', null, 'Portail PERDIR 2027'),
            ' • Admissibilité ',
            h('strong', null, '13 janvier 2027'),
            ' • Architecture multi-pages React 18 + API Google Gemini'
          ),
          h(
            'div',
            { className: 'footer-links' },
            NAV_ITEMS.map((item) => h('a', { key: item.id, href: item.href }, item.label)),
            h(
              'button',
              {
                className: 'btn btn-ghost btn-sm',
                onClick: () => global.PerdirStore.exportProgressJson()
              },
              '💾 Sauvegarder ma progression'
            )
          )
        )
      )
    );
  }

  global.AppShell = AppShell;
})(window);
