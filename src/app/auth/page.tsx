'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getSupabaseClient } from '@/lib/supabase';

export default function AuthPage() {
  const {
    user,
    rememberMe,
    sessionExpiredNotice,
    siteSettings,
    setRememberMeOption,
    signIn,
    signUp,
    signOut,
    toggleReminders,
    supabaseEnabled,
    showToast,
  } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);

    if (mode === 'forgot') {
      const sb = getSupabaseClient();
      if (sb) {
        const appOrigin =
          typeof window !== 'undefined'
            ? window.location.origin
            : process.env.NEXT_PUBLIC_APP_URL || 'https://perdir-tau.vercel.app';
        const { error: resetErr } = await sb.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${appOrigin}/auth`,
        });
        if (resetErr) setError(resetErr.message);
        else setInfo('Un lien de réinitialisation vous a été envoyé par e-mail.');
      } else {
        setInfo('Configurez NEXT_PUBLIC_SUPABASE_URL pour activer l’envoi d’e-mail de réinitialisation.');
      }
      setBusy(false);
      return;
    }

    if (mode === 'login') {
      const res = await signIn(login || email, password, rememberMe);
      if (!res.ok) setError(res.error || 'Connexion refusée.');
      else showToast('✅ Connexion réussie !');
    } else {
      if (!siteSettings.registrations_open) {
        setError('Les nouvelles inscriptions sont temporairement fermées par l’administrateur.');
        setBusy(false);
        return;
      }
      const res = await signUp(email, login, password);
      if (!res.ok) setError(res.error || 'Inscription impossible.');
      else setInfo(supabaseEnabled ? 'Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse.' : 'Compte créé et connecté.');
    }
    setBusy(false);
  };

  if (user) {
    return (
      <div className="grid-2">
        <div className="card">
          <span className="badge badge-emerald">Connecté</span>
          <h1 style={{ fontSize: '1.5rem', margin: '0.6rem 0 0.4rem' }}>Profil — {user.login}</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            E-mail : <strong>{user.email}</strong> • Rôle : <strong>{user.role}</strong> • Statut : <strong>{user.status}</strong>
          </p>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.8rem', borderRadius: 12, border: '1px solid var(--border)', marginBottom: '1rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={user.reminders_enabled}
              onChange={(e) => toggleReminders(e.target.checked)}
              style={{ accentColor: '#10b981', width: 18, height: 18 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Bell size={15} /> Rappels e-mail de répétition espacée (J+1, J+3, J+7)
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                Recevoir automatiquement un rappel ciblé après chaque cours écouté (via Resend).
              </div>
            </div>
          </label>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <Link href="/parametres" className="btn btn-primary">
              Ouvrir les Paramètres
            </Link>
            {user.role === 'admin' && (
              <Link href="/admin" className="btn btn-gold">
                <ShieldCheck size={15} /> Ouvrir l’espace /admin
              </Link>
            )}
            <button type="button" className="btn btn-rose" onClick={() => void signOut()}>
              Se déconnecter
            </button>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.6rem' }}>Synchronisation multi-appareils</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
            Statut des cours, dernier timestamp audio, notes horodatées, scores aux quiz de 30 questions et copies d’annales corrigées sont automatiquement synchronisés sur votre compte dès que vos variables Supabase (<code>.env.local</code> / Vercel) sont renseignées.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="card">
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.1rem' }}>
          <button type="button" className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setMode('login')}>
            <LogIn size={14} /> Connexion
          </button>
          <button type="button" className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setMode('signup')}>
            <UserPlus size={14} /> Inscription
          </button>
          <button type="button" className={`btn btn-sm ${mode === 'forgot' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setMode('forgot')}>
            Mot de passe oublié
          </button>
        </div>

        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.45rem' }}>
          {mode === 'login' ? 'Connexion à votre espace' : mode === 'signup' ? 'Créer un compte gratuit' : 'Réinitialiser le mot de passe'}
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: '1rem' }}>
          {mode === 'login'
            ? 'Connectez-vous avec votre e-mail ou votre login (y compris le compte administrateur configuré via ADMIN_INITIAL_PASSWORD).'
            : mode === 'signup'
            ? 'Inscrivez-vous pour synchroniser vos écoutes, notes horodatées, quiz et rappels J+1/J+3/J+7.'
            : 'Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation.'}
        </p>

        {sessionExpiredNotice && mode === 'login' && (
          <div
            style={{
              padding: '0.7rem 0.9rem',
              borderRadius: 10,
              marginBottom: '0.9rem',
              background: 'rgba(245, 158, 11, 0.14)',
              border: '1px solid rgba(245, 158, 11, 0.45)',
              color: 'var(--gold)',
              fontSize: '0.84rem',
              fontWeight: 600,
            }}
          >
            Votre session a expiré, veuillez vous reconnecter.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {(mode === 'signup' || mode === 'forgot') && (
            <input
              type="email"
              className="input"
              placeholder="Adresse e-mail"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
          {mode !== 'forgot' && (
            <input
              type="text"
              className="input"
              placeholder={mode === 'login' ? 'Identifiant (login) ou e-mail' : 'Identifiant / Login souhaité'}
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
          )}
          {mode !== 'forgot' && (
            <input
              type="password"
              className="input"
              placeholder="Mot de passe"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}

          {mode === 'login' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                fontSize: '0.84rem',
                color: 'var(--muted)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => void setRememberMeOption(e.target.checked)}
                style={{ accentColor: '#10b981', width: 17, height: 17 }}
              />
              <span>Rester connecté sur cet appareil</span>
            </label>
          )}

          {error && <div style={{ color: '#fb7185', fontSize: '0.84rem', fontWeight: 700 }}>❌ {error}</div>}
          {info && <div style={{ color: '#34d399', fontSize: '0.84rem', fontWeight: 700 }}>✅ {info}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Traitement...' : mode === 'login' ? 'Se connecter' : mode === 'signup' ? 'Créer mon compte' : 'Envoyer le lien'}
          </button>
        </form>
      </div>
    </div>
  );
}
