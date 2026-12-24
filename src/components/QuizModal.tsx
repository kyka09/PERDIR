'use client';

import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';
import type { CourseItem } from '@/lib/types';
import { useApp } from '@/context/AppContext';

interface Props {
  course: CourseItem;
  onClose: () => void;
}

export function QuizModal({ course, onClose }: Props) {
  const { recordQuizResult } = useApp();
  const questions = course.quiz_questions;
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[idx];
  const letters = ['A', 'B', 'C', 'D'];

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.correct) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      recordQuizResult(course.id, score);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-label={`Quiz 30 questions : ${course.title}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem' }}>
          <div>
            <span className="badge badge-indigo">Quiz Express • 30 Questions</span>
            <h2 style={{ fontSize: '1.12rem', marginTop: '0.35rem' }}>{course.title}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={15} /> Fermer
          </button>
        </div>

        <div className="progress-track" style={{ marginBottom: '1.15rem' }}>
          <div className="progress-fill" style={{ width: `${((idx + (finished ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>

        {finished ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <Award size={52} color={score >= 24 ? '#10b981' : '#f59e0b'} style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.45rem', marginBottom: '0.4rem' }}>
              Score final : {score} / {questions.length} ({Math.round((score / questions.length) * 100)} %)
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
              {score >= 24
                ? 'Bravo ! Seuil de maîtrise (80 %) atteint : ce cours passe automatiquement en statut « Maîtrisé ».'
                : 'Seuil de maîtrise fixé à 24/30 (80 %). Réécoutez l’Audio 2 (Analyse pédagogique) et retentez le quiz !'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={handleRestart}>
                <RotateCcw size={15} /> Recommencer les 30 questions
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Retour au cours
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.82rem' }}>
              <strong style={{ color: 'var(--cyan)' }}>Question {idx + 1} / {questions.length}</strong>
              <span className="badge badge-emerald">Score actuel : {score}</span>
            </div>

            <p style={{ fontWeight: 700, fontSize: '1.02rem', marginBottom: '1rem' }}>{current.q}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {current.options.map((opt, i) => {
                const isCorrect = selected !== null && i === current.correct;
                const isWrong = selected === i && i !== current.correct;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handleChoose(i)}
                    className="btn btn-ghost"
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      padding: '0.8rem 1rem',
                      borderRadius: 12,
                      borderColor: isCorrect ? 'var(--emerald)' : isWrong ? 'var(--rose)' : undefined,
                      background: isCorrect
                        ? 'rgba(16,185,129,0.16)'
                        : isWrong
                        ? 'rgba(244,63,94,0.16)'
                        : undefined,
                    }}
                  >
                    <span className="badge badge-blue">{letters[i]}</span>
                    <span style={{ flex: 1 }}>{opt}</span>
                    {isCorrect && <CheckCircle2 size={17} color="#10b981" />}
                    {isWrong && <XCircle size={17} color="#f43f5e" />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                style={{
                  marginTop: '0.95rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 12,
                  background: 'rgba(59,130,246,0.12)',
                  borderLeft: '4px solid var(--blue)',
                  fontSize: '0.86rem',
                }}
              >
                <strong>{selected === current.correct ? '✅ Bonne réponse : ' : '❌ Correction : '}</strong>
                {current.explanation}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.15rem' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleRestart}>
                <RotateCcw size={14} /> Réinitialiser
              </button>
              {selected !== null && (
                <button type="button" className="btn btn-primary btn-sm" onClick={handleNext}>
                  {idx === questions.length - 1 ? 'Voir le bilan final →' : 'Question suivante →'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
