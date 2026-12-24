'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Cloud,
  Globe,
  LayoutGrid,
  Lock,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  UserCircle2,
  ArrowLeftRight,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getUIStrings } from '@/lib/i18n';
import { APP_VERSION, isNativeAndroid } from '@/lib/storageAdapter';
import type { AppLanguage, AppTheme } from '@/lib/types';

export default function ParametresPage() {
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const {
    user,
    rememberMe,
    isOnline,
    pendingSyncCount,
    preferences,
    syncStatus,
    supabaseEnabled,
    progressMap,
    notes,
    submissions,
    updatePreferences,
    toggleReminders,
    syncNow,
    signOut,
  } = useApp();
  const [syncingNow, setSyncingNow] = useState(false);

  const t = getUIStrings(preferences.language);

  if (!user) {
    return (
      <div className="card" style={{ maxWidth: 560, margin: '2.5rem auto', textAlign: 'center', padding: '2rem' }}>
        <Lock size={44} color="#6366f1" style={{ margin: '0 auto 0.85rem' }} />
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>{t.settingsRestrictedTitle}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.3rem' }}>{t.settingsRestrictedDesc}</p>
        <Link href="/auth" className="btn btn-primary">
          {t.settingsLoginCta}
        </Link>
      </div>
    );
  }

  const masteredCount = Object.values(progressMap).filter((p) => p.status === 'maitrise').length;
  const startedCount = Object.values(progressMap).filter((p) => p.status !== 'a_ecouter').length;

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const toggleTabOrder = () => {
    const nextOrder =
      preferences.tabOrder[0] === 'courses'
        ? (['annales', 'courses'] as const)
        : (['courses', 'annales'] as const);
    updatePreferences({ tabOrder: [...nextOrder] });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="hero" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge badge-emerald">
            <Cloud size={14} />{' '}
            {supabaseEnabled
              ? syncStatus === 'saving'
                ? t.cloudSaving
                : t.cloudSynced
              : t.cloudLocal}
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t.autoSaveNote}</span>
        </div>
        <h1 style={{ fontSize: 'clamp(1.55rem, 3vw, 2.2rem)', margin: '0.65rem 0 0.35rem' }}>{t.settingsTitle}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{t.settingsSubtitle}</p>
      </section>

      <div className="grid-2">
        {/* 1. Paramètres utilisateur */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserCircle2 size={20} color="#6366f1" />
            <h2 style={{ fontSize: '1.15rem' }}>{t.sectionAccount}</h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '0.65rem',
              padding: '0.85rem',
              borderRadius: 12,
              border: '1px solid var(--border)',
              background: 'var(--elevated)',
              fontSize: '0.86rem',
            }}
          >
            <div>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Nom d’utilisateur</div>
              <div style={{ fontWeight: 700 }}>{user.login}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Rôle</div>
              <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{user.role}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Adresse e-mail</div>
              <div style={{ fontWeight: 700 }}>{user.email}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Progression synchronisée</div>
              <div style={{ fontWeight: 700 }}>
                {startedCount} commencés • {masteredCount} maîtrisés
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Notes & Annales</div>
              <div style={{ fontWeight: 700 }}>
                {notes.length} notes • {submissions.length} copies
              </div>
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.8rem',
              borderRadius: 12,
              border: '1px solid var(--border)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={user.reminders_enabled}
              onChange={(e) => toggleReminders(e.target.checked)}
              style={{ accentColor: '#10b981', width: 18, height: 18 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Bell size={15} /> Rappels e-mail de répétition espacée (J+1, J+3, J+7)
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                Sauvegardé automatiquement sur votre compte Supabase.
              </div>
            </div>
          </label>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginTop: 'auto', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={syncingNow || !isOnline}
              onClick={async () => {
                setSyncingNow(true);
                await syncNow();
                setSyncingNow(false);
              }}
            >
              <RefreshCw size={14} />{' '}
              {syncingNow
                ? 'Synchronisation…'
                : pendingSyncCount > 0
                  ? `Synchroniser maintenant (${pendingSyncCount})`
                  : 'Synchroniser maintenant'}
            </button>
            {user.role === 'admin' && (
              <Link href="/admin" className="btn btn-gold">
                <ShieldCheck size={15} /> {t.openAdminBtn}
              </Link>
            )}
            {!confirmLogout ? (
              <button type="button" className="btn btn-rose" onClick={() => setConfirmLogout(true)}>
                <LogOut size={15} /> {t.signOutBtn}
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', width: '100%' }}>
                {pendingSyncCount > 0 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 600 }}>
                    ⚠️ Attention : {pendingSyncCount} élément(s) local(aux) en attente de synchronisation seront supprimés à la déconnexion.
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-rose" onClick={() => void handleSignOut()}>
                    Confirmer la déconnexion
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmLogout(false)}>
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
              paddingTop: '0.6rem',
              borderTop: '1px solid var(--border)',
              fontSize: '0.76rem',
              color: 'var(--muted)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Smartphone size={13} /> Session :{' '}
              <strong>{rememberMe ? 'Persistante (Rester connecté)' : 'Temporaire'}</strong> •{' '}
              {isNativeAndroid() ? 'Android Natif' : 'Web / PWA'}
            </span>
            <span>Version {APP_VERSION}</span>
          </div>
        </section>

        {/* 2. Thème & Langue */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem' }}>
              {preferences.theme === 'dark' ? <Moon size={20} color="#6366f1" /> : <Sun size={20} color="#f59e0b" />}
              <h2 style={{ fontSize: '1.15rem' }}>{t.sectionTheme}</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              {(['dark', 'light'] as AppTheme[]).map((mode) => {
                const active = preferences.theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    className={`btn ${active ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '0.75rem 1rem', borderRadius: 14 }}
                    onClick={() => updatePreferences({ theme: mode })}
                  >
                    {mode === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                    <span>{mode === 'dark' ? t.themeDark : t.themeLight}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem' }}>
              <Globe size={20} color="#06b6d4" />
              <h2 style={{ fontSize: '1.15rem' }}>{t.sectionLanguage}</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.55rem' }}>
              {(
                [
                  ['fr', '🇫🇷 Français'],
                  ['en', '🇬🇧 English'],
                  ['es', '🇪🇸 Español'],
                ] as [AppLanguage, string][]
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  className={`btn btn-sm ${preferences.language === code ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '0.65rem 0.75rem', borderRadius: 12 }}
                  onClick={() => updatePreferences({ language: code })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. Interface & Organisation des onglets */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LayoutGrid size={20} color="#10b981" />
          <h2 style={{ fontSize: '1.15rem' }}>{t.sectionInterface}</h2>
        </div>

        <div className="grid-3">
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.85rem',
              borderRadius: 12,
              border: '1px solid var(--border)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.showAnnalesTab}
              onChange={(e) => updatePreferences({ showAnnalesTab: e.target.checked })}
              style={{ accentColor: '#6366f1', width: 18, height: 18 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Afficher l’onglet Annales</div>
              <div style={{ fontSize: '0.77rem', color: 'var(--muted)' }}>Dans la barre de navigation principale</div>
            </div>
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.85rem',
              borderRadius: 12,
              border: '1px solid var(--border)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.showCloudBadge}
              onChange={(e) => updatePreferences({ showCloudBadge: e.target.checked })}
              style={{ accentColor: '#10b981', width: 18, height: 18 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Badge de synchronisation</div>
              <div style={{ fontSize: '0.77rem', color: 'var(--muted)' }}>Affiche l’état Cloud dans la barre</div>
            </div>
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.85rem',
              borderRadius: 12,
              border: '1px solid var(--border)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={preferences.compactMode}
              onChange={(e) => updatePreferences({ compactMode: e.target.checked })}
              style={{ accentColor: '#06b6d4', width: 18, height: 18 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Affichage compact</div>
              <div style={{ fontSize: '0.77rem', color: 'var(--muted)' }}>Réduit les marges des cartes et grilles</div>
            </div>
          </label>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
            padding: '0.85rem',
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: 'var(--elevated)',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Ordre des onglets dans la barre</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              Actuel :{' '}
              <strong>
                {preferences.tabOrder[0] === 'courses' ? '1. Cours → 2. Annales' : '1. Annales → 2. Cours'}
              </strong>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggleTabOrder}>
            <ArrowLeftRight size={14} /> Inverser l’ordre des onglets
          </button>
        </div>
      </section>
    </div>
  );
}
