'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Download,
  HelpCircle,
  Play,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { QuizModal } from '@/components/QuizModal';
import { formatTime } from '@/components/MiniPlayer';
import type { CourseStatus } from '@/lib/types';

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    courses,
    progressMap,
    notes,
    audio,
    playCourseAudio,
    setCourseStatus,
    toggleFavorite,
    addTimestampedNote,
    deleteNote,
  } = useApp();

  const [ficheOpen, setFicheOpen] = useState(true);
  const [quizOpen, setQuizOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const course = courses.find((c) => c.id === params.id);
  if (!course) {
    return (
      <div className="card">
        <h1>Cours introuvable</h1>
        <Link href="/" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
          ← Retour au tableau de bord
        </Link>
      </div>
    );
  }

  const prog = progressMap[course.id];
  const status: CourseStatus = prog?.status || 'a_ecouter';
  const courseNotes = notes.filter((n) => n.course_id === course.id);
  const fiche = course.fiche_dev_construit;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const activeTrack = audio.courseId === course.id ? audio.track : prog?.last_audio_track || 1;
    const ts = audio.courseId === course.id ? audio.currentTime : prog?.last_timestamp_sec || 0;
    addTimestampedNote(course.id, activeTrack, ts, noteInput);
    setNoteInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
        <Link href="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> Retour aux cours
        </Link>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {(['a_ecouter', 'en_cours', 'maitrise'] as CourseStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${status === st ? 'btn-emerald' : 'btn-ghost'}`}
              onClick={() => setCourseStatus(course.id, st)}
            >
              {st === 'a_ecouter' ? '📌 À écouter' : st === 'en_cours' ? '🎧 En cours' : '✅ Maîtrisé'}
            </button>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleFavorite(course.id)}>
            <Star size={14} fill={prog?.is_favorite ? '#f59e0b' : 'none'} color={prog?.is_favorite ? '#f59e0b' : '#94a3b8'} /> Favori
          </button>
        </div>
      </div>

      {/* HEADER */}
      <section className="hero" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
          <span className="badge badge-indigo">{course.subject}</span>
          <span className="badge badge-cyan">{course.folder}</span>
          <span className="badge badge-emerald">Meilleur quiz : {prog?.best_quiz_score || 0} / 30</span>
        </div>
        <h1 style={{ fontSize: 'clamp(1.55rem, 3vw, 2.25rem)', marginBottom: '0.5rem' }}>{course.title}</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>{course.summary}</p>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <a href={course.source_doc_url} download className="btn btn-emerald btn-sm">
            <Download size={14} /> Télécharger le document original ({course.source_doc_name})
          </a>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => setQuizOpen(true)}>
            <HelpCircle size={14} /> Lancer le Quiz de 30 questions
          </button>
        </div>
      </section>

      {/* AUDIO 1 & AUDIO 2 */}
      <section className="grid-2">
        <div className="card">
          <span className="badge badge-blue">Audio 1 • Lecture intégrale structurée</span>
          <h2 style={{ fontSize: '1.08rem', margin: '0.55rem 0 0.35rem' }}>Lecture claire et posée du document</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '0.9rem' }}>
            Apprenez par l’écoute : lecture structurée avec pauses aux titres et paragraphes. Reprise automatique au dernier timestamp ({formatTime(prog?.last_audio_track === 1 ? prog.last_timestamp_sec : 0)}).
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => playCourseAudio(course.id, 1)}>
              <Play size={14} /> Écouter Audio 1
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => playCourseAudio(course.id, 1, 0)}>
              ↺ Depuis 00:00
            </button>
          </div>
        </div>

        <div className="card">
          <span className="badge badge-gold">Audio 2 • Analyse pédagogique & maîtrise</span>
          <h2 style={{ fontSize: '1.08rem', margin: '0.55rem 0 0.35rem' }}>Points clés, définitions & articulations logiques</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '0.9rem' }}>
            Problématique du cours, définitions simples avec exemples concrets et méthode d’argumentation pour l’écrit et l’oral.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-gold btn-sm" onClick={() => playCourseAudio(course.id, 2)}>
              <Sparkles size={14} /> Écouter Audio 2
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => playCourseAudio(course.id, 2, 0)}>
              ↺ Depuis 00:00
            </button>
          </div>
        </div>
      </section>

      {/* FICHE DÉVELOPPEMENT CONSTRUIT (PLIABLE) */}
      <section className="card">
        <button
          type="button"
          onClick={() => setFicheOpen((o) => !o)}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: 'var(--text)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <span className="badge badge-indigo">Fiche auto-générée</span>
            <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>📝 Fiche « Développement construit » (Type examen)</h2>
          </div>
          {ficheOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {ficheOpen && (
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.9rem' }}>
            <div style={{ padding: '0.8rem 1rem', borderRadius: 12, background: 'rgba(99,102,241,0.12)', borderLeft: '4px solid var(--indigo)' }}>
              <strong>Problématique type examen : </strong>
              {fiche.problematique}
            </div>

            <div>
              <strong style={{ color: 'var(--cyan)' }}>Introduction :</strong>
              <p style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>{fiche.introduction}</p>
            </div>

            {fiche.parties.map((part, i) => (
              <div key={i} style={{ padding: '0.85rem 1rem', borderRadius: 12, border: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: '0.98rem', marginBottom: '0.45rem', color: 'var(--gold)' }}>{part.titre}</h3>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {part.arguments.map((arg, j) => (
                    <li key={j}>{arg}</li>
                  ))}
                </ul>
                <p style={{ marginTop: '0.55rem', fontSize: '0.84rem', fontStyle: 'italic', color: 'var(--cyan)' }}>
                  ↳ Transition : {part.transition}
                </p>
              </div>
            ))}

            <div>
              <strong style={{ color: 'var(--emerald)' }}>Conclusion :</strong>
              <p style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>{fiche.conclusion}</p>
            </div>

            <div>
              <strong style={{ display: 'block', marginBottom: '0.4rem' }}>Notions indispensables :</strong>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {fiche.notions_indispensables.map((n) => (
                  <span key={n} className="badge badge-cyan">{n}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* NOTES HORODATÉES */}
      <section className="card">
        <h2 style={{ fontSize: '1.12rem', marginBottom: '0.4rem' }}>📌 Mes notes horodatées</h2>
        <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '0.85rem' }}>
          Enregistrez une note liée au moment précis de votre écoute ; cliquez ensuite sur le badge horaire pour revenir directement à ce passage.
        </p>

        <form onSubmit={handleAddNote} style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <input
            type="text"
            className="input"
            style={{ flex: 1, minWidth: 240 }}
            placeholder={`Ajouter une note à ${formatTime(audio.courseId === course.id ? audio.currentTime : prog?.last_timestamp_sec || 0)}...`}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <BookmarkPlus size={14} /> Enregistrer la note
          </button>
        </form>

        {courseNotes.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>Aucune note horodatée pour ce cours pour le moment.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {courseNotes.map((n) => (
              <div
                key={n.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => playCourseAudio(course.id, n.audio_track, n.timestamp_sec)}
                    title="Aller à ce passage"
                  >
                    ▶ Audio {n.audio_track} • {formatTime(n.timestamp_sec)}
                  </button>
                  <span style={{ fontSize: '0.88rem' }}>{n.content}</span>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => deleteNote(n.id)} title="Supprimer">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {quizOpen && <QuizModal course={course} onClose={() => setQuizOpen(false)} />}
    </div>
  );
}
