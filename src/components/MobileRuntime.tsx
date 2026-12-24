'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { useApp } from '@/context/AppContext';

export function MobileRuntime() {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, preferences, showToast } = useApp();
  const lastBackPressRef = useRef<number>(0);

  // 1. Hide native SplashScreen only once initial auth hydration is complete (zero login flash)
  useEffect(() => {
    if (!authReady) return;
    if (!Capacitor.isNativePlatform()) return;
    void SplashScreen.hide().catch(() => {});
  }, [authReady]);

  // 2. Sync Android StatusBar with Light / Dark theme
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const isLight = preferences.theme === 'light';
    void StatusBar.setStyle({ style: isLight ? Style.Light : Style.Dark }).catch(() => {});
    void StatusBar.setBackgroundColor({ color: isLight ? '#f4f7fb' : '#060a13' }).catch(() => {});
  }, [preferences.theme]);

  // 3. Keyboard resize helper so focused inputs & submit buttons stay visible
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let showHandle: { remove: () => Promise<void> } | null = null;
    let hideHandle: { remove: () => Promise<void> } | null = null;

    void Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
      const active = document.activeElement as HTMLElement | null;
      if (active && typeof active.scrollIntoView === 'function') {
        setTimeout(() => active.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
      }
    }).then((h) => {
      showHandle = h;
    });

    void Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    }).then((h) => {
      hideHandle = h;
    });

    return () => {
      void showHandle?.remove();
      void hideHandle?.remove();
      document.body.classList.remove('keyboard-open');
    };
  }, []);

  // 4. Hardware Back button / Android gesture navigation
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let backHandle: { remove: () => Promise<void> } | null = null;

    void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // First close any open full-screen mobile menu or modal cleanly
      const openOverlay = document.querySelector('.mobile-menu-overlay, .modal-backdrop');
      if (openOverlay) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return;
      }

      if (pathname !== '/' && canGoBack) {
        router.back();
        return;
      }

      if (pathname !== '/') {
        router.push('/');
        return;
      }

      // On home screen: double-tap within 2s to exit cleanly
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void CapacitorApp.exitApp();
      } else {
        lastBackPressRef.current = now;
        showToast('Appuyez à nouveau sur Retour pour quitter PrepPerdir');
      }
    }).then((h) => {
      backHandle = h;
    });

    return () => {
      void backHandle?.remove();
    };
  }, [pathname, router, showToast]);

  return null;
}
