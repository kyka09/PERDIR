'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  PlusCircle,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { idbGetCache, idbSetCache } from '@/lib/offlineDb';
import { enqueueMutation } from '@/lib/syncManager';
import type { AnnaleItem, CourseItem, UserProfile } from '@/lib/types';

interface AuditEntry {
  id: string;
  actor_login: string;
  action: string;
  target_type: string;
  target_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export default function AdminPage() {
  const {
    user,
    allUsers,
    courses,
    annales,
    submissions,
    isOnline,
    pendingSyncCount,
    siteSettings,
    getAccessToken,
    syncNow,
    refreshSiteSettings,
    adminToggleCoursePublished,
    adminAddCourse,
    adminDeleteCourse,
    adminAddAnnale,
    adminDeleteAnnale,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'stats' | 'users' | 'content' | 'audit'>('stats');
  const [serverUsers, setServerUsers] = useState<UserProfile[]>(allUsers);
  const [serverSubmissionsCount, setServerSubmissionsCount] = useState<number>(submissions.length);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  // Filters for users
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [confirmDeleteStep2, setConfirmDeleteStep2] = useState(false);

  // Content & site settings
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSubject, setNewCourseSubject] = useState('Pilotage EPLE');
  const [newAnnaleTitle, setNewAnnaleTitle] = useState('');
  const [newAnnaleYear, setNewAnnaleYear] = useState(2027);
  const [regOpenDraft, setRegOpenDraft] = useState(siteSettings.registrations_open);
  const [bannerDraft, setBannerDraft] = useState(siteSettings.maintenance_banner);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setRegOpenDraft(siteSettings.registrations_open);
    setBannerDraft(siteSettings.maintenance_banner);
  }, [siteSettings.registrations_open, siteSettings.maintenance_banner]);

  const loadAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoadingAdmin(true);
    try {
      const token = await getAccessToken();
      if (!token || !isOnline) {
        const cachedUsers = await idbGetCache<UserProfile[]>('admin_users');
        if (cachedUsers) setServerUsers(cachedUsers);
        return;
      }

      const [uRes, aRes] = await Promise.all([
        fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
        fetch('/api/admin/audit', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        if (Array.isArray(uData.users)) {
          setServerUsers(uData.users);
          void idbSetCache('admin_users', uData.users);
        }
        if (typeof uData.stats?.totalSubmissions === 'number') {
          setServerSubmissionsCount(uData.stats.totalSubmissions);
        }
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        if (Array.isArray(aData.logs)) setAuditLogs(aData.logs);
      }
    } catch {
      const cachedUsers = await idbGetCache<UserProfile[]>('admin_users');
      if (cachedUsers) setServerUsers(cachedUsers);
    } finally {
      setLoadingAdmin(false);
    }
  }, [user, getAccessToken, isOnline]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return serverUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (q && !u.login.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [serverUsers, searchQuery, roleFilter, statusFilter]);

  const activeAdminCount = useMemo(
    () => serverUsers.filter((u) => u.role === 'admin' && u.status === 'active').length,
    [serverUsers]
  );

  // Strict UI guard (backed by server-side 403 RBAC on every /api/admin/* route)
  if (!user || user.role !== 'admin') {
    return (
      <div className="card" style={{ maxWidth: 580, margin: '2rem auto', textAlign: 'center', padding: '2rem' }}>
        <ShieldAlert size={48} color="#f43f5e" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>Accès refusé — Espace Administrateur (RBAC)</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
          Cette section ainsi que toutes les routes serveur <code>/api/admin/*</code> sont strictement réservées aux comptes disposant du rôle <code>admin</code> actif (403 Forbidden sinon).
        </p>
        <Link href="/auth" className="btn btn-primary">
          Se connecter en administrateur
        </Link>
      </div>
    );
  }

  const runUserPatch = async (payload: Record<string, unknown>, successMsg: string) => {
    if (!isOnline) {
      await enqueueMutation('admin_user_patch', payload);
      showToast('📥 Action admin mise en file hors-ligne (sync auto au retour du réseau).');
      return;
    }
    const token = await getAccessToken();
    if (!token) {
      showToast('⚠️ Connectez-vous avec votre compte Supabase admin pour exécuter les actions serveur.');
      return;
    }
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(`❌ ${data.error || 'Action refusée par le serveur.'}`);
      return;
    }
    showToast(`✅ ${data.message || successMsg}`);
    void loadAdminData();
  };

  const runUserDelete = async (userId: string) => {
    setConfirmDeleteUserId(null);
    setConfirmDeleteStep2(false);
    if (!isOnline) {
      await enqueueMutation('admin_user_delete', { userId });
      showToast('📥 Suppression mise en file hors-ligne.');
      return;
    }
    const token = await getAccessToken();
    if (!token) {
      showToast('⚠️ Jeton admin Supabase requis.');
      return;
    }
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ userId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(`❌ ${data.error || 'Suppression refusée.'}`);
      return;
    }
    showToast('✅ Utilisateur supprimé et journalisé dans admin_audit_logs.');
    void loadAdminData();
  };

  const saveGlobalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      registrations_open: regOpenDraft,
      maintenance_banner: bannerDraft.trim(),
      updated_at: new Date().toISOString(),
    };
    if (!isOnline) {
      await enqueueMutation('admin_site_settings', payload);
      showToast('📥 Réglages globaux mis en file hors-ligne.');
      return;
    }
    const token = await getAccessToken();
    if (!token) {
      showToast('⚠️ Jeton admin Supabase requis.');
      return;
    }
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(`❌ ${data.error || 'Impossible de sauvegarder les réglages.'}`);
      return;
    }
    await refreshSiteSettings();
    showToast('✅ Réglages globaux enregistrés et journalisés.');
    void loadAdminData();
  };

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span className="badge badge-rose">🔐 Administration RBAC — {user.login}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={syncing || !isOnline}
            onClick={async () => {
              setSyncing(true);
              await syncNow();
              await loadAdminData();
              setSyncing(false);
            }}
          >
            <RefreshCw size={14} />{' '}
            {syncing ? 'Synchronisation…' : `Synchroniser maintenant (${pendingSyncCount} en attente)`}
          </button>
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', margin: '0.55rem 0 0.35rem' }}>
          Administration, Utilisateurs, Contenus & Audit
        </h1>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
          {[
            ['stats', '📊 Tableau de bord'],
            ['users', `👥 Utilisateurs (${serverUsers.length})`],
            ['content', `📚 Contenus & Site (${courses.length} cours, ${annales.length} annales)`],
            ['audit', `🧾 Journal d’audit (${auditLogs.length})`],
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
            <div style={{ color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 700 }}>UTILISATEURS INSCRITS</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>{serverUsers.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--emerald)' }}>
              {activeAdminCount} admin(s) actif(s)
            </div>
          </div>
          <div className="card">
            <div style={{ color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 700 }}>COPIES CORRIGÉES</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>
              {Math.max(serverSubmissionsCount, submissions.length)}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Moteur strict PERDIR</div>
          </div>
          <div className="card">
            <div style={{ color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 700 }}>SYNC EN ATTENTE</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem', color: pendingSyncCount > 0 ? 'var(--gold)' : 'var(--emerald)' }}>
              {pendingSyncCount}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{isOnline ? 'En ligne' : 'Hors ligne'}</div>
          </div>
          <div className="card">
            <div style={{ color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 700 }}>INSCRIPTIONS</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '0.45rem' }}>
              {siteSettings.registrations_open ? '✅ Ouvertes' : '🔒 Fermées'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              {siteSettings.maintenance_banner ? 'Bannière active' : 'Aucune bannière'}
            </div>
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Users size={18} /> Gestion des utilisateurs (RBAC serveur)
            </h2>
            {loadingAdmin && <span className="badge badge-indigo">Actualisation…</span>}
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                type="text"
                className="input"
                style={{ width: '100%', paddingLeft: '2.1rem' }}
                placeholder="Rechercher par nom/login ou e-mail…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select className="select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}>
              <option value="all">Tous les rôles</option>
              <option value="admin">Admins</option>
              <option value="user">Utilisateurs</option>
            </select>
            <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
              <option value="all">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="suspended">Suspendus</option>
            </select>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Login</th>
                  <th>E-mail</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Actions sécurisées</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isLastAdmin = u.role === 'admin' && u.status === 'active' && activeAdminCount <= 1;
                  const isSelf = u.id === user.id;
                  return (
                    <tr key={u.id}>
                      <td><strong>{u.login}</strong>{isSelf ? ' (vous)' : ''}</td>
                      <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-rose' : 'badge-blue'}`}>{u.role}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.status === 'active' ? 'badge-emerald' : 'badge-gold'}`}>{u.status}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={u.role === 'admin' && isLastAdmin}
                            title={isLastAdmin ? 'Dernier administrateur actif protégé' : 'Changer le rôle'}
                            onClick={() =>
                              void runUserPatch(
                                { userId: u.id, action: 'set_role', role: u.role === 'admin' ? 'user' : 'admin' },
                                `Rôle mis à jour pour ${u.login}`
                              )
                            }
                          >
                            <ShieldCheck size={13} /> {u.role === 'admin' ? 'Rétrograder user' : 'Promouvoir admin'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={u.status === 'active' && isLastAdmin}
                            onClick={() =>
                              void runUserPatch(
                                { userId: u.id, action: 'set_status', status: u.status === 'active' ? 'suspended' : 'active' },
                                `Statut mis à jour pour ${u.login}`
                              )
                            }
                          >
                            {u.status === 'active' ? 'Suspendre' : 'Activer'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              void runUserPatch(
                                { userId: u.id, action: 'reset_password' },
                                `Réinitialisation envoyée à ${u.email}`
                              )
                            }
                            title="Envoyer un lien de réinitialisation de mot de passe"
                          >
                            <KeyRound size={13} /> MDP
                          </button>

                          {confirmDeleteUserId !== u.id ? (
                            <button
                              type="button"
                              className="btn btn-rose btn-sm"
                              disabled={isSelf || isLastAdmin}
                              onClick={() => {
                                setConfirmDeleteUserId(u.id);
                                setConfirmDeleteStep2(false);
                              }}
                              title={isSelf || isLastAdmin ? 'Protection dernier admin / auto-suppression' : 'Supprimer'}
                            >
                              <Trash2 size={13} />
                            </button>
                          ) : !confirmDeleteStep2 ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-gold btn-sm"
                                onClick={() => setConfirmDeleteStep2(true)}
                              >
                                Confirmer (1/2)
                              </button>
                              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmDeleteUserId(null)}>
                                Annuler
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-rose btn-sm"
                                onClick={() => void runUserDelete(u.id)}
                              >
                                Supprimer définitivement (2/2)
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  setConfirmDeleteUserId(null);
                                  setConfirmDeleteStep2(false);
                                }}
                              >
                                Annuler
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'content' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Réglages globaux du site */}
          <section className="card">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Settings size={17} /> Réglages globaux du site (synchronisés en base)
            </h2>
            <form onSubmit={saveGlobalSettings} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={regOpenDraft}
                  onChange={(e) => setRegOpenDraft(e.target.checked)}
                  style={{ accentColor: '#10b981', width: 18, height: 18 }}
                />
                <strong>Ouverture des nouvelles inscriptions sur /auth</strong>
              </label>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Bannière de maintenance / information globale (laisser vide pour masquer)
                </label>
                <input
                  type="text"
                  className="input"
                  style={{ width: '100%' }}
                  placeholder="Ex. Maintenance programmée dimanche à 22h — vos brouillons restent sauvegardés."
                  value={bannerDraft}
                  onChange={(e) => setBannerDraft(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                Enregistrer les réglages globaux
              </button>
            </form>
          </section>

          <div className="grid-2">
            <section className="card">
              <h2 style={{ fontSize: '1.08rem', marginBottom: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <BookOpen size={17} /> Cours & Fiches ({courses.length})
              </h2>
              <form onSubmit={handleAddCourse} style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="Titre du nouveau cours..."
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                />
                <input
                  type="text"
                  className="input"
                  style={{ width: 140 }}
                  placeholder="Thème"
                  value={newCourseSubject}
                  onChange={(e) => setNewCourseSubject(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <PlusCircle size={14} /> Ajouter
                </button>
              </form>
              <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {courses.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 10, border: '1px solid var(--border)', fontSize: '0.82rem' }}>
                    <span><strong>{c.title}</strong></span>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => adminToggleCoursePublished(c.id)}>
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
              <h2 style={{ fontSize: '1.08rem', marginBottom: '0.7rem' }}>📚 Sessions de concours & Annales ({annales.length})</h2>
              <form onSubmit={handleAddAnnale} style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                <input
                  type="number"
                  className="input"
                  style={{ width: 90 }}
                  value={newAnnaleYear}
                  onChange={(e) => setNewAnnaleYear(Number(e.target.value))}
                />
                <input
                  type="text"
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="Titre de la session d’annale..."
                  value={newAnnaleTitle}
                  onChange={(e) => setNewAnnaleTitle(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <PlusCircle size={14} /> Ajouter
                </button>
              </form>
              <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {annales.map((a) => (
                  <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 10, border: '1px solid var(--border)', fontSize: '0.82rem' }}>
                    <span><strong>[{a.year}]</strong> {a.title}</span>
                    <button type="button" className="btn btn-rose btn-sm" onClick={() => adminDeleteAnnale(a.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <section className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Activity size={18} /> Journal d’audit serveur (<code>admin_audit_logs</code>)
          </h2>
          {auditLogs.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
              Aucune action sensible journalisée pour le moment. Toute promotion, suspension, suppression, réinitialisation ou modification des réglages globaux apparaît ici.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Horodatage</th>
                    <th>Auteur</th>
                    <th>Action</th>
                    <th>Cible</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td style={{ color: 'var(--muted)' }}>{new Date(l.created_at).toLocaleString('fr-FR')}</td>
                      <td><strong>{l.actor_login}</strong></td>
                      <td><code>{l.action}</code></td>
                      <td style={{ color: 'var(--muted)' }}>{l.target_type}{l.target_id ? ` (${l.target_id})` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
