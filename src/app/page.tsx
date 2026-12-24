'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Download, Headphones, Play, Sparkles, Star } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { CourseStatus } from '@/lib/types';

const STATUS_META: Record<CourseStatus, { label: string; cls: string }> = {
  a_ecouter: { label: 'À écouter', cls: 'badge-blue' },
  en_cours: { label: 'En cours', cls: 'badge-gold' },
  maitrise: { label: 'Maîtrisé', cls: 'badge-emerald' },
};

export default function DashboardPage() {
  const { courses, progressMap, playCourseAudio, toggleFavorite } = useApp();
  const [subject, setSubject] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState<'all' | CourseStatus | 'fav'>('all');
  const [query, setQuery] = useState('');

  const publishedCourses = useMemo(() => courses.filter((c) => c.is_published), [courses]);

  const subjects = useMemo(
    () => ['Tous', ...Array.from(new Set(publishedCourses.map((c) => c.subject)))],
    [publishedCourses]
  );

  const stats = useMemo(() => {
    let maitrises = 0;
    let enCours = 0;
    let favoris = 0;
    publishedCourses.forEach((c) => {
      const p = progressMap[c.id];
      if (p?.status === 'maitrise') maitrises++;
      else if (p?.status === 'en_cours') enCours++;
      if (p?.is_favorite) favoris++;
    });
    const pct = publishedCourses.length ? Math.round((maitrises / publishedCourses.length) * 100) : 0;
    return { total: publishedCourses.length, maitrises, enCours, aEcouter: publishedCourses.length - maitrises - enCours, favoris, pct };
  }, [publishedCourses, progressMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedCourses.filter((c) => {
      const p = progressMap[c.id];
      const st: CourseStatus = p?.status || 'a_ecouter';
      const matchSub = subject === 'Tous' || c.subject === subject;
      const matchSt =
        statusFilter === 'all' ||
        (statusFilter === 'fav' ? Boolean(p?.is_favorite) : st === statusFilter);
      const matchQ = !q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q);
      return matchSub && matchSt && matchQ;
    });
  }, [publishedCourses, progressMap, subject, statusFilter, query]);

  return (
    <div>
      {/* HERO & GLOBAL PROGRESS */}
      <section className="hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 740 }}>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.7rem' }}>
              <span className="badge badge-gold">📅 Concours PERDIR — 13 janvier 2027</span>
              <span className="badge badge-cyan">🎧 {stats.total} cours clé USB → Audio 1 + Audio 2 + Fiche + Quiz 30 Q</span>
              <span className="badge badge-emerald">📱 Application PWA installable</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.65rem)', lineHeight: 1.12, marginBottom: '0.65rem' }}>
              Tableau de bord — Cours Audio, Fiches & Révision
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.96rem', marginBottom: '1.1rem' }}>
              Écoutez vos cours avec le mini-player persistant, prenez des notes horodatées, validez chaque thème par son quiz de 30 questions et entraînez-vous sur les annales avec correction stricte.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link href="/annales" className="btn btn-gold">📝 Annales & Correction stricte</Link>
              <Link href="/auth" className="btn btn-ghost">☁️ Compte & Rappels J+1/J+3/J+7</Link>
            </div>
          </div>

          <div className="card" style={{ minWidth: 270, flex: '0 1 320px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontSize: '0.86rem' }}>
              <strong>Progression globale</strong>
              <strong style={{ color: 'var(--emerald)' }}>{stats.pct} %</strong>
            </div>
            <div className="progress-track" style={{ marginBottom: '0.9rem' }}>
              <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
            </div>
            <div className="grid-2" style={{ gap: '0.55rem', fontSize: '0.8rem' }}>
              <div>✅ Maîtrisés : <strong>{stats.maitrises}</strong></div>
              <div>🎧 En cours : <strong>{stats.enCours}</strong></div>
              <div>📌 À écouter : <strong>{stats.aEcouter}</strong></div>
              <div>⭐ Favoris : <strong>{stats.favoris}</strong></div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTERS */}
      <section style={{ marginBottom: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              ['all', `Tous (${stats.total})`],
              ['a_ecouter', `À écouter (${stats.aEcouter})`],
              ['en_cours', `En cours (${stats.enCours})`],
              ['maitrise', `Maîtrisés (${stats.maitrises})`],
              ['fav', `⭐ Favoris (${stats.favoris})`],
            ].map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className={`btn btn-sm ${statusFilter === val ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setStatusFilter(val as 'all' | CourseStatus | 'fav')}
              >
                {lbl}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="input"
            style={{ minWidth: 260 }}
            placeholder="🔍 Rechercher un cours (climat, pHARe, IPS, 6e)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`btn btn-sm ${subject === sub ? 'btn-gold' : 'btn-ghost'}`}
              onClick={() => setSubject(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      </section>

      {/* COURSES GRID */}
      <section className="grid-3">
        {filtered.map((course) => {
          const prog = progressMap[course.id];
          const st: CourseStatus = prog?.status || 'a_ecouter';
          const meta = STATUS_META[st];
          return (
            <article key={course.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-indigo">{course.subject}</span>
                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <span className={`badge ${meta.cls}`}>{meta.label}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '0.28rem 0.45rem' }}
                      onClick={() => toggleFavorite(course.id)}
                      title="Ajouter / retirer des favoris"
                    >
                      <Star size={14} fill={prog?.is_favorite ? '#f59e0b' : 'none'} color={prog?.is_favorite ? '#f59e0b' : '#94a3b8'} />
                    </button>
                  </div>
                </div>

                <Link href={`/cours/${course.id}`}>
                  <h2 style={{ fontSize: '1.03rem', lineHeight: 1.32, marginBottom: '0.4rem' }}>{course.title}</h2>
                </Link>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '0.55rem' }}>{course.summary}</p>
                <div style={{ fontSize: '0.76rem', color: 'var(--cyan)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span>📁 {course.folder}</span>
                  <span>🎯 Meilleur quiz : {prog?.best_quiz_score || 0}/30</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.7rem', borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => playCourseAudio(course.id, 1)}>
                  <Play size={13} /> Audio 1
                </button>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => playCourseAudio(course.id, 2)}>
                  <Sparkles size={13} /> Audio 2
                </button>
                <Link href={`/cours/${course.id}`} className="btn btn-ghost btn-sm">
                  <BookOpen size={13} /> Fiche & Quiz 30Q
                </Link>
                <a href={course.source_doc_url} download className="btn btn-ghost btn-sm" title={`Télécharger ${course.source_doc_name}`}>
                  <Download size={13} />
                </a>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
