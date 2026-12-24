'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookmarkPlus,
  Download,
  FileText,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function MiniPlayer() {
  const {
    courses,
    audio,
    togglePlayPause,
    stopAudio,
    seekRelative,
    seekAbsolute,
    setAudioRate,
    toggleTranscript,
    addTimestampedNote,
    showToast,
  } = useApp();

  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');

  if (!audio.courseId) return null;
  const course = courses.find((c) => c.id === audio.courseId);
  if (!course) return null;

  const transcript = audio.track === 1 ? course.audio1_transcript : course.audio2_transcript;
  const mp3Url = audio.track === 1 ? course.audio1_url : course.audio2_url;

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addTimestampedNote(course.id, audio.track, audio.currentTime, noteText);
    setNoteText('');
    setNoteOpen(false);
  };

  const handleDownloadOffline = () => {
    if (mp3Url) {
      const a = document.createElement('a');
      a.href = mp3Url;
      a.download = `${course.id}-audio${audio.track}.mp3`;
      a.click();
      return;
    }
    const blob = new Blob([`${course.title} — Audio ${audio.track}\n\n${transcript.join('\n\n')}`], {
      type: 'text/plain;charset=utf-8',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${course.id}-audio${audio.track}-transcription.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('📄 Transcription téléchargée (lancez scripts/generate_content.py pour les MP3 Edge-TTS)');
  };

  return (
    <div className="mini-player" role="region" aria-label="Lecteur audio persistant">
      {audio.showTranscript && (
        <div
          style={{
            maxWidth: 1320,
            margin: '0 auto',
            padding: '0.85rem 1.25rem',
            borderBottom: '1px solid var(--border)',
            maxHeight: 210,
            overflowY: 'auto',
            fontSize: '0.84rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
            <strong style={{ color: 'var(--cyan)' }}>
              Transcription — Audio {audio.track} ({audio.track === 1 ? 'Lecture intégrale' : 'Analyse pédagogique'})
            </strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={toggleTranscript}>
              <X size={13} /> Fermer
            </button>
          </div>
          {transcript.map((p, i) => (
            <p
              key={i}
              style={{
                marginBottom: '0.4rem',
                color: i === audio.chunkIndex ? 'var(--text)' : 'var(--muted)',
                fontWeight: i === audio.chunkIndex ? 700 : 400,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      )}

      {noteOpen && (
        <form
          onSubmit={handleSaveNote}
          style={{
            maxWidth: 1320,
            margin: '0 auto',
            padding: '0.65rem 1.25rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            gap: '0.55rem',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <span className="badge badge-gold">📌 Note à {formatTime(audio.currentTime)}</span>
          <input
            type="text"
            className="input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Saisissez votre note horodatée..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-emerald btn-sm">Enregistrer</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNoteOpen(false)}>Annuler</button>
        </form>
      )}

      <div className="mini-inner">
        <div style={{ minWidth: 210, maxWidth: 340 }}>
          <Link href={`/cours/${course.id}`} style={{ fontWeight: 800, fontSize: '0.88rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {course.title}
          </Link>
          <div style={{ fontSize: '0.74rem', color: 'var(--cyan)', fontWeight: 700 }}>
            Audio {audio.track} : {audio.track === 1 ? 'Lecture intégrale' : 'Analyse & maîtrise'}
          </div>
        </div>

        {/* Transport & Scrubber */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: 1, minWidth: 260, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => seekRelative(-15)} title="Reculer de 15 s">
            <RotateCcw size={14} /> 15s
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={togglePlayPause} title="Lecture / Pause">
            {audio.playing && !audio.paused ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => seekRelative(15)} title="Avancer de 15 s">
            15s <RotateCw size={14} />
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={stopAudio} title="Arrêter">
            <Square size={13} />
          </button>

          <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--muted)' }}>
            {formatTime(audio.currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(audio.duration))}
            value={Math.floor(audio.currentTime)}
            onChange={(e) => seekAbsolute(Number(e.target.value))}
            aria-label="Position dans l’audio"
            style={{ flex: 1, minWidth: 90, accentColor: '#6366f1' }}
          />
          <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--muted)' }}>
            {formatTime(audio.duration)}
          </span>
        </div>

        {/* Speed, Note, Transcript, Offline Download */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <select
            className="select"
            style={{ padding: '0.32rem 0.5rem', fontSize: '0.76rem' }}
            value={audio.rate}
            onChange={(e) => setAudioRate(Number(e.target.value))}
            aria-label="Vitesse de lecture"
          >
            {[0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => setNoteOpen((v) => !v)} title="Ajouter une note à cet instant">
            <BookmarkPlus size={14} /> {formatTime(audio.currentTime)}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggleTranscript} title="Afficher la transcription">
            <FileText size={14} />
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleDownloadOffline} title="Télécharger MP3 / script hors ligne">
            <Download size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
