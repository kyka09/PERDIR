'use client';

import { useEffect, useState } from 'react';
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
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getUIStrings } from '@/lib/i18n';

export function Navbar() {
  const pathname = usePathname();
  const { user, preferences, isOnline, pendingSyncCount, siteSettings, signOut } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getUIStrings(preferences.language);

  const navMap = {
    courses: { href: '/', label: t.navCourses, icon: BookOpen, visible: true },
    annales: { href: '/annales', label: t.navAnnales, icon: FileCheck2, visible: preferences.showAnnalesTab },
  };

  const orderedMainTabs = preferences.tabOrder
    .map((id) => navMap[id])
    .filter((tab) => tab && tab.visible);

  // Auto-close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock background scroll & close on Escape / Android hardware Back button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const statusBadge = (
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
          <RefreshCw size={12} /> Sync : {pendingSyncCount}
        </>
      ) : (
        <>
          <Wifi size={12} /> En ligne
        </>
      )}
    </span>
  );

  return (
    <>
      <header className="navbar">
        <div className="nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
            <Link href="/" className="brand" onClick={() => setMobileMenuOpen(false)}>
              <div className="brand-badge">
                <Headphones size={18} />
              </div>
              <div>
                <div>PrepPerdir</div>
                <div className="brand-subtitle">PERDIR 2027 • Audio • Quiz • Annales</div>
              </div>
            </Link>
            {preferences.showCloudBadge && <div className="nav-mobile-badge">{statusBadge}</div>}
          </div>

          {/* Desktop horizontal navigation (>= 768px) */}
          <nav className="nav-links nav-desktop" aria-label="Navigation principale">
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

            {preferences.showCloudBadge && statusBadge}

            {user && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void signOut()} title={t.navSignOut}>
                <LogOut size={14} />
              </button>
            )}
          </nav>

          {/* Mobile compact Menu trigger (< 768px) */}
          <button
            type="button"
            className="nav-mobile-trigger"
            aria-label="Ouvrir le menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={20} />
            <span>Menu</span>
          </button>
        </div>

        {siteSettings.maintenance_banner && (
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.16)',
              borderTop: '1px solid rgba(245, 158, 11, 0.4)',
              padding: '0.4rem 1rem',
              textAlign: 'center',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
            }}
          >
            <AlertTriangle size={14} />
            <span>{siteSettings.maintenance_banner}</span>
          </div>
        )}
      </header>

      {/* Full-screen Mobile / Android Navigation Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay" role="dialog" aria-modal="true" aria-label="Menu de navigation">
          <div className="mobile-menu-header">
            <div className="brand">
              <div className="brand-badge">
                <Headphones size={18} />
              </div>
              <div>
                <div>PrepPerdir</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600 }}>
                  {user ? `Connecté : ${user.login}` : 'Navigation principale'}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="mobile-menu-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fermer le menu"
            >
              <X size={20} />
              <span>Fermer</span>
            </button>
          </div>

          <nav className="mobile-menu-list">
            {orderedMainTabs.map((it) => {
              const Icon = it.icon;
              const active = it.href === '/' ? pathname === '/' : pathname.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`mobile-menu-item ${active ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon size={20} />
                  <span>{it.label}</span>
                </Link>
              );
            })}

            {user ? (
              <Link
                href="/parametres"
                className={`mobile-menu-item ${pathname.startsWith('/parametres') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Settings size={20} />
                <span>Paramètres ({user.login})</span>
              </Link>
            ) : (
              <Link
                href="/auth"
                className={`mobile-menu-item ${pathname.startsWith('/auth') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <UserCircle2 size={20} />
                <span>{t.navLogin}</span>
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className={`mobile-menu-item ${pathname.startsWith('/admin') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShieldCheck size={20} />
                <span>Administration</span>
              </Link>
            )}

            {user && (
              <button
                type="button"
                className="mobile-menu-item mobile-menu-logout"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
              >
                <LogOut size={20} />
                <span>{t.navSignOut}</span>
              </button>
            )}
          </nav>

          <div style={{ marginTop: 'auto', paddingTop: '1rem', display: 'flex', justifyContent: 'center' }}>
            {statusBadge}
          </div>
        </div>
      )}
    </>
  );
}
