import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';
import type { StrictCorrectionFeedback } from './types';
import {
  idbDeleteMutation,
  idbListMutations,
  idbPutMutation,
  type SyncMutationType,
  type SyncQueueItem,
} from './offlineDb';

export function generateMutationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function enqueueMutation(
  type: SyncMutationType,
  payload: Record<string, unknown>
): Promise<SyncQueueItem> {
  const item: SyncQueueItem = {
    client_mutation_id: generateMutationId(),
    type,
    payload,
    updated_at: new Date().toISOString(),
    status: 'pending',
  };
  await idbPutMutation(item);
  return item;
}

export async function getPendingSyncCount(): Promise<number> {
  const all = await idbListMutations();
  return all.filter((m) => m.status === 'pending' || m.status === 'syncing' || m.status === 'failed').length;
}

export interface FlushCallbacks {
  getAccessToken: () => Promise<string | null>;
  onAnnaleCorrected?: (payload: {
    client_mutation_id: string;
    annaleId: string;
    annaleTitle: string;
    fileName: string;
    feedback: StrictCorrectionFeedback;
  }) => void;
  onConflict?: (message: string) => void;
  onQueueChanged?: (pendingCount: number) => void;
}

let isFlushing = false;

export async function flushSyncQueue(cb: FlushCallbacks): Promise<{ synced: number; failed: number; remaining: number }> {
  if (isFlushing) {
    const remaining = await getPendingSyncCount();
    return { synced: 0, failed: 0, remaining };
  }
  isFlushing = true;
  let synced = 0;
  let failed = 0;

  try {
    const items = (await idbListMutations()).filter((m) => m.status !== 'synced');
    const token = await cb.getAccessToken();

    for (const item of items) {
      await idbPutMutation({ ...item, status: 'syncing' });
      try {
        if (item.type === 'submit_annale') {
          const fd = new FormData();
          fd.append('annaleId', String(item.payload.annaleId || '__libre__'));
          fd.append('annaleTitle', String(item.payload.annaleTitle || 'Autre session / Sujet libre'));
          fd.append('officialCorrection', String(item.payload.officialCorrection || ''));
          fd.append('rubric', JSON.stringify(item.payload.rubric || []));
          fd.append('pastedText', String(item.payload.pastedText || ''));
          fd.append('clientMutationId', item.client_mutation_id);

          const controller = new AbortController();
          const tid = setTimeout(() => controller.abort(), 90000);
          const res = await fetch('/api/annales/correct', {
            method: 'POST',
            body: fd,
            cache: 'no-store',
            signal: controller.signal,
          });
          clearTimeout(tid);

          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (data?.feedback && cb.onAnnaleCorrected) {
            cb.onAnnaleCorrected({
              client_mutation_id: item.client_mutation_id,
              annaleId: String(item.payload.annaleId || '__libre__'),
              annaleTitle: data.feedback.coherence_sujet?.sujet_detecte || String(item.payload.annaleTitle || 'Sujet libre'),
              fileName: String(item.payload.fileName || 'Copie hors-ligne.txt'),
              feedback: data.feedback,
            });
          }
          await idbDeleteMutation(item.client_mutation_id);
          synced++;
        } else if (item.type === 'admin_user_patch' || item.type === 'admin_user_delete') {
          if (!token) {
            await idbPutMutation({ ...item, status: 'failed', lastError: 'Jeton admin manquant' });
            failed++;
            continue;
          }
          const res = await fetch('/api/admin/users', {
            method: item.type === 'admin_user_delete' ? 'DELETE' : 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
              'X-Client-Mutation-Id': item.client_mutation_id,
            },
            body: JSON.stringify({ ...item.payload, client_mutation_id: item.client_mutation_id }),
            cache: 'no-store',
          });
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error || `HTTP ${res.status}`);
          }
          await idbDeleteMutation(item.client_mutation_id);
          synced++;
        } else if (item.type === 'admin_site_settings') {
          if (!token) {
            await idbPutMutation({ ...item, status: 'failed', lastError: 'Jeton admin manquant' });
            failed++;
            continue;
          }
          const res = await fetch('/api/admin/settings', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
              'X-Client-Mutation-Id': item.client_mutation_id,
            },
            body: JSON.stringify({
              ...item.payload,
              client_mutation_id: item.client_mutation_id,
              updated_at: item.updated_at,
            }),
            cache: 'no-store',
          });
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error || `HTTP ${res.status}`);
          }
          const data = await res.json().catch(() => ({}));
          if (data?.conflict === 'server_newer' && cb.onConflict) {
            cb.onConflict('Conflit Last-Write-Wins : une version serveur plus récente des réglages a été conservée.');
          }
          await idbDeleteMutation(item.client_mutation_id);
          synced++;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erreur réseau';
        const isNetwork = msg.includes('Failed to fetch') || msg.includes('AbortError') || msg.includes('Network');
        await idbPutMutation({
          ...item,
          status: isNetwork ? 'pending' : 'failed',
          lastError: msg,
        });
        failed++;
        if (isNetwork) break;
      }
    }
  } finally {
    isFlushing = false;
  }

  const remaining = await getPendingSyncCount();
  cb.onQueueChanged?.(remaining);
  return { synced, failed, remaining };
}

export function subscribeNetworkAndVisibility(
  onOnlineChange: (online: boolean) => void,
  onReconnect: () => void
): () => void {
  let capRemove: (() => Promise<void>) | null = null;

  if (typeof window !== 'undefined') {
    onOnlineChange(navigator.onLine);
  }

  const handleOnline = () => {
    onOnlineChange(true);
    onReconnect();
  };
  const handleOffline = () => {
    onOnlineChange(false);
  };
  const handleVisibility = () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      onReconnect();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);
  }

  if (Capacitor.isNativePlatform()) {
    void Network.getStatus()
      .then((s) => onOnlineChange(s.connected))
      .catch(() => {});
    void Network.addListener('networkStatusChange', (s) => {
      onOnlineChange(s.connected);
      if (s.connected) onReconnect();
    }).then((h) => {
      capRemove = () => h.remove();
    });
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    }
    if (capRemove) void capRemove();
  };
}
