'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, FileCheck2, Headphones, ShieldCheck, UserCircle2, LogOut } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Navbar() {
  const pathname = usePathname();
  const { user, signOut, supabaseEnabled } = useApp();

  const items = [
    { href: '/', label: 'Cours & Tableau de bord', icon: BookOpen },
    { href: '/annales', label: 'Annales & Correction stricte', icon: FileCheck2 },
    { href: '/auth', label: user ? user.login : 'Connexion / Inscription', icon: UserCircle2, isUser: Boolean(user) },
  ];

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link href="/" className="brand">
          <div className="brand-badge">
            <Headphones size={18} />
          </div>
          <div>
            <div>Cours Audio PERDIR</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              PWA • Audio • Quiz 30 Q • Annales
            </div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Navigation principale">
          {items.map((it) => {
            const Icon = it.icon;
            const active = it.href === '/' ? pathname === '/' : pathname.startsWith(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`nav-link ${active ? 'active' : ''}`}
                style={
                  it.isUser
                    ? {
                        borderColor: 'rgba(16, 185, 129, 0.45)',
                        background: active ? undefined : 'rgba(16, 185, 129, 0.12)',
                        color: 'var(--emerald-light, #6ee7b7)',
                        fontWeight: 700,
                      }
                    : undefined
                }
                title={it.isUser ? `Connecté en tant que ${it.label} — Voir le profil` : 'Connexion / Inscription'}
              >
                <Icon size={15} />
                <span>{it.label}</span>
              </Link>
            );
          })}
          {user?.role === 'admin' && (
            <Link href="/admin" className={`nav-link ${pathname.startsWith('/admin') ? 'active' : ''}`}>
              <ShieldCheck size={15} />
              <span>Admin</span>
            </Link>
          )}
          <span className={`badge ${supabaseEnabled ? 'badge-emerald' : 'badge-gold'}`} title="État de synchronisation cloud Supabase">
            {supabaseEnabled ? '☁️ Cloud Supabase' : '⚡ Mode Local / Prêt Cloud'}
          </span>
          {user && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void signOut()} title="Se déconnecter">
              <LogOut size={14} />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
