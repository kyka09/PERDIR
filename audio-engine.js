/* ==========================================================================
   PERDIR 2027 — CROSS-DEVICE FRENCH AUDIO ENGINE (Web Speech API)
   Chunked playback prevents Chrome 15s cutoff; works on iOS, Android, Desktop
   ========================================================================== */
(function (global) {
  'use strict';

  const synth = global.speechSynthesis || null;
  let voices = [];
  let state = {
    supported: Boolean(synth),
    playing: false,
    paused: false,
    itemId: null,
    trackType: 'lecture', // 'lecture' | 'analyse'
    chunkIndex: 0,
    chunks: [],
    rate: 1.05,
    voiceURI: '',
    autoNext: true
  };

  const listeners = new Set();

  function emit() {
    const snap = { ...state, voices: [...voices] };
    listeners.forEach((fn) => {
      try { fn(snap); } catch (e) {}
    });
  }

  function refreshVoices() {
    if (!synth) return;
    const all = synth.getVoices() || [];
    const fr = all.filter((v) => /^fr/i.test(v.lang));
    voices = fr.length ? fr : all;
    if (!state.voiceURI && voices.length) {
      const preferred =
        voices.find((v) => /natural|online|google|am[eé]lie|thomas|denise|henri|hortense/i.test(v.name) && /^fr/i.test(v.lang)) ||
        voices[0];
      state.voiceURI = preferred ? preferred.voiceURI : '';
    }
    emit();
  }

  if (synth) {
    refreshVoices();
    if (typeof synth.onvoiceschanged !== 'undefined') {
      synth.onvoiceschanged = refreshVoices;
    }
  }

  let onTrackCompleteCallback = null;

  function speakChunk(index) {
    if (!synth) return;
    if (index < 0 || index >= state.chunks.length) {
      state.playing = false;
      state.paused = false;
      state.chunkIndex = 0;
      emit();
      if (state.autoNext && typeof onTrackCompleteCallback === 'function') {
        onTrackCompleteCallback(state.itemId, state.trackType);
      }
      return;
    }

    synth.cancel();
    state.chunkIndex = index;
    state.playing = true;
    state.paused = false;
    emit();

    const text = state.chunks[index];
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = state.rate;
    utter.pitch = 1.0;

    if (state.voiceURI && voices.length) {
      const found = voices.find((v) => v.voiceURI === state.voiceURI);
      if (found) utter.voice = found;
    }

    utter.onend = () => {
      if (!state.playing || state.paused) return;
      if (state.chunkIndex === index) {
        speakChunk(index + 1);
      }
    };

    utter.onerror = (ev) => {
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      state.playing = false;
      state.paused = false;
      emit();
    };

    synth.speak(utter);
  }

  function playTrack(itemId, trackType, paragraphs, startIdx = 0) {
    if (!synth) {
      if (global.PerdirStore) global.PerdirStore.toast('⚠️ Synthèse vocale non supportée sur ce navigateur.');
      return;
    }
    state.itemId = itemId;
    state.trackType = trackType;
    state.chunks = (paragraphs || []).filter((p) => String(p || '').trim().length > 0);
    if (!state.chunks.length) return;
    speakChunk(Math.max(0, Math.min(startIdx, state.chunks.length - 1)));
  }

  function pause() {
    if (!synth || !state.playing) return;
    synth.pause();
    state.paused = true;
    emit();
  }

  function resume() {
    if (!synth || !state.playing) return;
    if (state.paused) {
      synth.resume();
      state.paused = false;
      emit();
      // Fallback for browsers where pause/resume stalls
      setTimeout(() => {
        if (state.playing && !state.paused && !synth.speaking) {
          speakChunk(state.chunkIndex);
        }
      }, 260);
    }
  }

  function stop() {
    if (synth) synth.cancel();
    state.playing = false;
    state.paused = false;
    state.chunkIndex = 0;
    emit();
  }

  function jumpTo(idx) {
    if (!state.chunks.length) return;
    speakChunk(Math.max(0, Math.min(idx, state.chunks.length - 1)));
  }

  function setRate(rate) {
    state.rate = Number(rate) || 1.0;
    emit();
    if (state.playing && !state.paused) {
      speakChunk(state.chunkIndex);
    }
  }

  function setVoice(voiceURI) {
    state.voiceURI = voiceURI;
    emit();
    if (state.playing && !state.paused) {
      speakChunk(state.chunkIndex);
    }
  }

  function setAutoNext(val) {
    state.autoNext = Boolean(val);
    emit();
  }

  function onTrackComplete(fn) {
    onTrackCompleteCallback = fn;
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn({ ...state, voices: [...voices] });
    return () => listeners.delete(fn);
  }

  function downloadScript(title, lectureChunks, analyseChunks) {
    const content = [
      `COURS AUDIO PERDIR 2027 — ${title}`,
      '====================================================================',
      '',
      '--- PISTE 1 : LECTURE DU DOCUMENT / DU COURS ---',
      '',
      ...(lectureChunks || []).map((p, i) => `${i + 1}. ${p}\n`),
      '',
      '--- PISTE 2 : ANALYSE, DÉVELOPPEMENT & OUTILS DE PRÉSENTATION ---',
      '',
      ...(analyseChunks || []).map((p, i) => `${i + 1}. ${p}\n`)
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cours-audio-${title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 50)}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    if (global.PerdirStore) global.PerdirStore.toast('💾 Scripts Lecture + Analyse téléchargés (.txt)');
  }

  window.addEventListener('beforeunload', () => {
    if (synth) synth.cancel();
  });

  global.PerdirAudio = {
    getState: () => ({ ...state, voices: [...voices] }),
    subscribe,
    playTrack,
    pause,
    resume,
    stop,
    jumpTo,
    setRate,
    setVoice,
    setAutoNext,
    onTrackComplete,
    downloadScript
  };
})(window);
