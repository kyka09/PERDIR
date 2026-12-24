'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  BookOpen,
  FileCheck2,
  Headphones,
  ShieldCheck,
  Settings,
  UserCircle2,
  LogOut,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getUIStrings } from '@/lib/i18n';

export function Navbar() {
  const pathname = usePathname();
  const { user, preferences, isOnline, pendingSyncCount, siteSettings, signOut } = useApp();
  const t = getUIStrings(preferences.language);

  const navMap = {
    courses: { href: '/', label: t.navCourses, icon: BookOpen, visible: true },
    annales: { href: '/annales', label: t.navAnnales, icon: FileCheck2, visible: preferences.showAnnalesTab },
  };

  const orderedMainTabs = preferences.tabOrder
    .map((id) => navMap[id])
    .filter((tab) => tab && tab.visible);

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link href="/" className="brand">
          <div className="brand-badge">
            <Headphones size={18} />
          </div>
          <div>
            <div>PrepPerdir</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              PERDIR 2027 • Audio • Quiz • Annales
            </div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Navigation principale">
          {orderedMainTabs.map((it) => {
            const Icon = it.icon;
            const active = it.href === '/' ? pathname === '/' : pathname.startsWith(it.href);
            return (
              <Link key={it.href} href={it.href} className={`nav-link ${active ? 'active' : ''}`}>
                <Icon size={15} />
                <span>{it.label}</span>
              </Link>
            );
          })}

          {user ? (
            <Link
              href="/parametres"
              className={`nav-link ${pathname.startsWith('/parametres') ? 'active' : ''}`}
              style={
                pathname.startsWith('/parametres')
                  ? undefined
                  : {
                      borderColor: 'rgba(16, 185, 129, 0.45)',
                      background: 'rgba(16, 185, 129, 0.14)',
                      color: preferences.theme === 'light' ? '#047857' : '#6ee7b7',
                      fontWeight: 700,
                    }
              }
              title={t.navSettingsTooltip}
            >
              <Settings size={15} />
              <span>{user.login}</span>
            </Link>
          ) : (
            <Link href="/auth" className={`nav-link ${pathname.startsWith('/auth') ? 'active' : ''}`}>
              <UserCircle2 size={15} />
              <span>{t.navLogin}</span>
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link href="/admin" className={`nav-link ${pathname.startsWith('/admin') ? 'active' : ''}`}>
              <ShieldCheck size={15} />
              <span>{t.navAdmin}</span>
            </Link>
          )}

          {preferences.showCloudBadge && (
            <span
              className={`badge ${
                !isOnline ? 'badge-rose' : pendingSyncCount > 0 ? 'badge-gold' : 'badge-emerald'
              }`}
              title="État réseau & file de synchronisation hors-ligne"
            >
              {!isOnline ? (
                <>
                  <WifiOff size={12} /> Hors ligne{pendingSyncCount > 0 ? ` (${pendingSyncCount})` : ''}
                </>
              ) : pendingSyncCount > 0 ? (
                <>
                  <RefreshCw size={12} /> Sync : {pendingSyncCount} en attente
                </>
              ) : (
                <>
                  <Wifi size={12} /> En ligne
                </>
              )}
            </span>
          )}

          {user && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void signOut()} title={t.navSignOut}>
              <LogOut size={14} />
            </button>
          )}
        </nav>
      </div>

      {siteSettings.maintenance_banner && (
        <div
          style={{
            background: 'rgba(245, 158, 11, 0.16)',
            borderTop: '1px solid rgba(245, 158, 11, 0.4)',
            padding: '0.45rem 1.25rem',
            textAlign: 'center',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
          }}
        >
          <AlertTriangle size={14} />
          <span>{siteSettings.maintenance_banner}</span>
        </div>
      )}
    </header>
  );
}
