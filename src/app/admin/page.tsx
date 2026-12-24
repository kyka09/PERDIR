'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, BookOpen, Eye, EyeOff, PlusCircle, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { AnnaleItem, CourseItem } from '@/lib/types';

export default function AdminPage() {
  const {
    user,
    allUsers,
    courses,
    annales,
    logs,
    progressMap,
    submissions,
    adminUpdateUserStatus,
    adminDeleteUser,
    adminToggleCoursePublished,
    adminAddCourse,
    adminDeleteCourse,
    adminAddAnnale,
    adminDeleteAnnale,
  } = useApp();

  const [tab, setTab] = useState<'stats' | 'users' | 'content' | 'logs'>('stats');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSubject, setNewCourseSubject] = useState('Pilotage EPLE');
  const [newAnnaleTitle, setNewAnnaleTitle] = useState('');
  const [newAnnaleYear, setNewAnnaleYear] = useState(2027);

  const stats = useMemo(() => {
    const activeUsers = allUsers.filter((u) => u.status === 'active').length;
    const progressEntries = Object.values(progressMap);
    const listenedCount = progressEntries.filter((p) => p.status !== 'a_ecouter').length;
    const listenRate = courses.length ? Math.round((listenedCount / courses.length) * 100) : 0;
    const quizScores = progressEntries.filter((p) => p.quiz_attempts > 0).map((p) => p.best_quiz_score);
    const avgQuiz = quizScores.length
      ? (quizScores.reduce((a, b) => a + b, 0) / quizScores.length).toFixed(1)
      : '0.0';
    return { totalUsers: allUsers.length, activeUsers, listenRate, avgQuiz, totalSubmissions: submissions.length };
  }, [allUsers, progressMap, courses.length, submissions.length]);

  // Strict protection: only role === 'admin'
  if (!user || user.role !== 'admin') {
    return (
      <div className="card" style={{ maxWidth: 580, margin: '2rem auto', textAlign: 'center', padding: '2rem' }}>
        <ShieldAlert size={48} color="#f43f5e" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Accès refusé — Espace Administrateur protégé</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
          Cette page est strictement réservée aux comptes ayant <code>role = admin</code> (login <code>admin</code> authentifié via <code>ADMIN_INITIAL_PASSWORD</code> côté serveur / Supabase).
        </p>
        <Link href="/auth" className="btn btn-primary">
          Se connecter en administrateur
        </Link>
      </div>
    );
  }

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    const id = `custom-${Date.now()}`;
    const template = courses[0];
    const created: CourseItem = {
      ...template,
      id,
      title: newCourseTitle.trim(),
      subject: newCourseSubject.trim() || 'Pilotage EPLE',
      folder: 'Ajouté depuis /admin',
      summary: `Cours créé par l’administrateur : ${newCourseTitle.trim()}.`,
      source_doc_name: `${id}.txt`,
      source_doc_url: '#',
      audio1_transcript: [`Lecture du cours : ${newCourseTitle.trim()}.`],
      audio2_transcript: [`Analyse pédagogique du cours : ${newCourseTitle.trim()}.`],
      is_published: true,
    };
    adminAddCourse(created);
    setNewCourseTitle('');
  };

  const handleAddAnnale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnaleTitle.trim()) return;
    const created: AnnaleItem = {
      id: `annale-${Date.now()}`,
      year: Number(newAnnaleYear) || 2027,
      title: newAnnaleTitle.trim(),
      exam_type: 'Concours interne (5h)',
      theme: 'Ajout Admin',
      role_context: 'Sujet ajouté via l’interface d’administration.',
      subject_url: 'https://www.education.gouv.fr/les-concours-de-recrutement-de-personnels-de-direction-9947',
      official_correction: 'Attendus officiels à compléter par l’administrateur.',
      rubric: ['Posture', 'Cadre juridique', 'Plan apparent', 'Opérationnalité', 'Qualité rédactionnelle'],
      is_published: true,
    };
    adminAddAnnale(created);
    setNewAnnaleTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <section className="hero" style={{ marginBottom: 0 }}>
        <span className="badge badge-rose">🔐 Espace Administrateur — Connecté : {user.login}</span>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', margin: '0.55rem 0 0.35rem' }}>
          Administration, Utilisateurs, Contenus & Logs
        </h1>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
          {[
            ['stats', '📊 Statistiques globales'],
            ['users', `👥 Utilisateurs (${allUsers.length})`],
            ['content', `📚 Contenus (${courses.length} cours, ${annales.length} annales)`],
            ['logs', `🧾 Journal d’activité (${logs.length})`],
          ].map(([id, label]) => (
            <button key={id} type="button" className={`btn btn-sm ${tab === id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab(id as typeof tab)}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {tab === 'stats' && (
        <section className="grid-4">
          <div className="card">
            <Users size={20} color="#60a5fa" />
            <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: '0.35rem' }}>{stats.totalUsers}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Inscrits ({stats.activeUsers} actifs)</div>
          </div>
          <div className="card">
            <BookOpen size={20} color="#34d399" />
            <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: '0.35rem' }}>{stats.listenRate} %</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Taux d’écoute des cours</div>
          </div>
          <div className="card">
            <Activity size={20} color="#fbbf24" />
            <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: '0.35rem' }}>{stats.avgQuiz} / 30</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Score moyen aux quiz 30Q</div>
          </div>
          <div className="card">
            <PlusCircle size={20} color="#22d3ee" />
            <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: '0.35rem' }}>{stats.totalSubmissions}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Copies d’annales corrigées</div>
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="card" style={{ overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>Gestion des utilisateurs</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Login</th>
                <th>E-mail</th>
                <th>Rôle</th>
                <th>Inscription</th>
                <th>Dernière connexion</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.login}</strong></td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-rose' : 'badge-blue'}`}>{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString('fr-FR')}</td>
                  <td>{new Date(u.last_login_at).toLocaleDateString('fr-FR')}</td>
                  <td><span className={`badge ${u.status === 'active' ? 'badge-emerald' : 'badge-rose'}`}>{u.status}</span></td>
                  <td style={{ display: 'flex', gap: '0.35rem' }}>
                    {u.role !== 'admin' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => adminUpdateUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')}
                        >
                          {u.status === 'active' ? 'Suspendre' : 'Réactiver'}
                        </button>
                        <button type="button" className="btn btn-rose btn-sm" onClick={() => adminDeleteUser(u.id)}>
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'content' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Cours ({courses.length})</h2>
            <form onSubmit={handleAddCourse} style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <input type="text" className="input" style={{ flex: 1 }} placeholder="Titre du nouveau cours..." value={newCourseTitle} onChange={(e) => setNewCourseTitle(e.target.value)} />
              <input type="text" className="input" style={{ width: 150 }} placeholder="Matière" value={newCourseSubject} onChange={(e) => setNewCourseSubject(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm">+ Ajouter</button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: 420, overflowY: 'auto' }}>
              {courses.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.7rem', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.84rem', opacity: c.is_published ? 1 : 0.5 }}>
                    <strong>{c.title}</strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{c.subject}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => adminToggleCoursePublished(c.id)} title="Afficher / Masquer">
                      {c.is_published ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                    <button type="button" className="btn btn-rose btn-sm" onClick={() => adminDeleteCourse(c.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Annales ({annales.length})</h2>
            <form onSubmit={handleAddAnnale} style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <input type="text" className="input" style={{ flex: 1 }} placeholder="Titre de la nouvelle annale..." value={newAnnaleTitle} onChange={(e) => setNewAnnaleTitle(e.target.value)} />
              <input type="number" className="input" style={{ width: 92 }} value={newAnnaleYear} onChange={(e) => setNewAnnaleYear(Number(e.target.value))} />
              <button type="submit" className="btn btn-gold btn-sm">+ Ajouter</button>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {annales.map((a) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 0.7rem', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.84rem' }}>
                    <strong>[{a.year}] {a.title}</strong>
                  </div>
                  <button type="button" className="btn btn-rose btn-sm" onClick={() => adminDeleteAnnale(a.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'logs' && (
        <section className="card" style={{ overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>Journal d’activité</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Date / Heure</th>
                <th>Acteur</th>
                <th>Action</th>
                <th>Détail</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{new Date(l.created_at).toLocaleString('fr-FR')}</td>
                  <td><code>{l.actor_login}</code></td>
                  <td><span className="badge badge-cyan">{l.action}</span></td>
                  <td style={{ color: 'var(--muted)' }}>{l.detail || l.target_id || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
