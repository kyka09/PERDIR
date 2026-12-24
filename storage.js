/* ==========================================================================
   PERDIR 2027 — UNIFIED PERSISTENT STATE (SHARED ACROSS ALL 6 PAGES)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'perdir_2027_portal_v2';

  const DEFAULT_STATE = {
    checkedTopics: [],
    masteredCards: [],
    sprintDone: [],
    oralChecklist: [],
    bestQuiz: 0,
    quizHistory: [],
    theme: 'dark',
    animationsEnabled: true,
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-flash',
    geminiPersona: 'president',
    chatHistory: [],
    splineSceneUrl: ''
  };

  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch (e) {
      return { ...DEFAULT_STATE };
    }
  }

  let state = load();

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme || 'dark');
  }
  applyTheme(state.theme);

  function notify() {
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) {}
    });
  }

  function update(patch) {
    state = typeof patch === 'function' ? { ...state, ...patch(state) } : { ...state, ...patch };
    applyTheme(state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    notify();
    return state;
  }

  function toggleInArray(key, value) {
    const arr = Array.isArray(state[key]) ? state[key] : [];
    const next = arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value];
    return update({ [key]: next });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getProgressMetrics() {
    const data = global.PERDIR_DATA;
    const totalTopics = data ? data.modules.reduce((acc, m) => acc + m.topics.length, 0) : 24;
    const totalCards = data ? data.flashcards.length : 24;
    const totalSprint = data ? data.sprintWeeks.reduce((acc, w) => acc + w.days.length, 0) : 21;
    const totalQuiz = data ? data.quiz.length : 20;

    const tDone = state.checkedTopics.length;
    const fcDone = state.masteredCards.length;
    const spDone = state.sprintDone.length;

    const pct = Math.round(
      ((tDone / Math.max(1, totalTopics)) * 0.42 +
        (fcDone / Math.max(1, totalCards)) * 0.28 +
        (spDone / Math.max(1, totalSprint)) * 0.20 +
        (state.bestQuiz / Math.max(1, totalQuiz)) * 0.10) *
        100
    );

    return {
      pct: Math.min(100, pct),
      tDone,
      totalTopics,
      fcDone,
      totalCards,
      spDone,
      totalSprint,
      bestQuiz: state.bestQuiz,
      totalQuiz
    };
  }

  function toast(message) {
    let el = document.getElementById('globalToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'globalToast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function exportProgressJson() {
    const safeCopy = { ...state, geminiApiKey: '' };
    const blob = new Blob([JSON.stringify(safeCopy, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'progression-perdir-2027.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('💾 Progression exportée (sans clé API)');
  }

  // Sync changes across tabs
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      applyTheme(state.theme);
      notify();
    }
  });

  global.PerdirStore = {
    get: () => state,
    update,
    toggleInArray,
    subscribe,
    getProgressMetrics,
    toast,
    exportProgressJson
  };
})(window);
