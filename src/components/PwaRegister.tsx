'use client';

import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';

export function PwaRegister() {
  const { toastMessage } = useApp();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  if (!toastMessage) return null;
  return <div className="toast" role="status">{toastMessage}</div>;
}
