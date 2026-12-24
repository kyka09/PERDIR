import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

export const APP_VERSION = '1.2.0-android';
const REMEMBER_ME_KEY = 'prepperdir_remember_me';
const SESSION_EXPIRED_KEY = 'prepperdir_session_expired';
const DRAFT_PREFIX = 'prepperdir_draft_';

const memoryStore = new Map<string, string>();
let rememberMeCache: boolean | null = null;

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function getRememberMe(): Promise<boolean> {
  if (rememberMeCache !== null) return rememberMeCache;
  try {
    if (isNativeAndroid()) {
      const { value } = await Preferences.get({ key: REMEMBER_ME_KEY });
      rememberMeCache = value === null ? true : value === 'true';
      return rememberMeCache;
    }
    if (typeof window !== 'undefined') {
      const val = window.localStorage.getItem(REMEMBER_ME_KEY);
      rememberMeCache = val === null ? true : val === 'true';
      return rememberMeCache;
    }
  } catch {
    // fallback default true
  }
  rememberMeCache = true;
  return true;
}

export async function setRememberMe(enabled: boolean): Promise<void> {
  rememberMeCache = enabled;
  try {
    if (isNativeAndroid()) {
      await Preferences.set({ key: REMEMBER_ME_KEY, value: enabled ? 'true' : 'false' });
    } else if (typeof window !== 'undefined') {
      window.localStorage.setItem(REMEMBER_ME_KEY, enabled ? 'true' : 'false');
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Supabase-compatible async storage adapter.
 * - Remember Me ON:
 *     * Native Android -> @capacitor/preferences (SharedPreferences, survives reboot & OS kill)
 *     * Web            -> localStorage
 * - Remember Me OFF:
 *     * In-memory / sessionStorage only (cleared when app/tab closes)
 */
export const authStorageAdapter = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (isNativeAndroid()) {
        const mem = memoryStore.get(key);
        if (mem !== undefined) return mem;
        const { value } = await Preferences.get({ key });
        return value;
      }
      if (typeof window === 'undefined') return null;
      const remember = await getRememberMe();
      if (remember) {
        return window.localStorage.getItem(key);
      }
      return window.sessionStorage.getItem(key) ?? memoryStore.get(key) ?? null;
    } catch {
      return memoryStore.get(key) ?? null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    const remember = await getRememberMe();
    try {
      if (isNativeAndroid()) {
        if (remember) {
          memoryStore.delete(key);
          await Preferences.set({ key, value });
        } else {
          memoryStore.set(key, value);
          await Preferences.remove({ key });
        }
        return;
      }
      if (typeof window === 'undefined') return;
      if (remember) {
        window.sessionStorage.removeItem(key);
        window.localStorage.setItem(key, value);
      } else {
        window.localStorage.removeItem(key);
        window.sessionStorage.setItem(key, value);
      }
    } catch {
      memoryStore.set(key, value);
    }
  },

  async removeItem(key: string): Promise<void> {
    memoryStore.delete(key);
    try {
      if (isNativeAndroid()) {
        await Preferences.remove({ key });
      }
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
  },
};

export async function clearAllAuthStorage(): Promise<void> {
  memoryStore.clear();
  try {
    if (isNativeAndroid()) {
      const { keys } = await Preferences.keys();
      for (const k of keys) {
        if (k.startsWith('sb-') || k.includes('auth-token') || k === 'cours_audio_app_state_v1') {
          await Preferences.remove({ key: k });
        }
      }
    }
    if (typeof window !== 'undefined') {
      for (const store of [window.localStorage, window.sessionStorage]) {
        const toDelete: string[] = [];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k && (k.startsWith('sb-') || k.includes('auth-token') || k === 'cours_audio_app_state_v1')) {
            toDelete.push(k);
          }
        }
        for (const k of toDelete) store.removeItem(k);
      }
    }
  } catch {
    // ignore
  }
}

export async function markSessionExpired(flag: boolean): Promise<void> {
  try {
    if (isNativeAndroid()) {
      if (flag) await Preferences.set({ key: SESSION_EXPIRED_KEY, value: '1' });
      else await Preferences.remove({ key: SESSION_EXPIRED_KEY });
    } else if (typeof window !== 'undefined') {
      if (flag) window.localStorage.setItem(SESSION_EXPIRED_KEY, '1');
      else window.localStorage.removeItem(SESSION_EXPIRED_KEY);
    }
  } catch {
    // ignore
  }
}

export async function consumeSessionExpired(): Promise<boolean> {
  try {
    if (isNativeAndroid()) {
      const { value } = await Preferences.get({ key: SESSION_EXPIRED_KEY });
      if (value === '1') {
        await Preferences.remove({ key: SESSION_EXPIRED_KEY });
        return true;
      }
      return false;
    }
    if (typeof window !== 'undefined') {
      const val = window.localStorage.getItem(SESSION_EXPIRED_KEY);
      if (val === '1') {
        window.localStorage.removeItem(SESSION_EXPIRED_KEY);
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Persistent draft storage (NEVER sessionStorage) so Android Doze/process kills never lose a copy in progress.
 */
export async function savePersistentDraft(draftId: string, payload: Record<string, unknown>): Promise<void> {
  const key = `${DRAFT_PREFIX}${draftId}`;
  const serialized = JSON.stringify({ ...payload, savedAt: new Date().toISOString() });
  try {
    if (isNativeAndroid()) {
      await Preferences.set({ key, value: serialized });
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, serialized);
    }
  } catch {
    // ignore quota errors
  }
}

export async function loadPersistentDraft<T = Record<string, unknown>>(draftId: string): Promise<T | null> {
  const key = `${DRAFT_PREFIX}${draftId}`;
  try {
    if (isNativeAndroid()) {
      const { value } = await Preferences.get({ key });
      if (value) return JSON.parse(value) as T;
    }
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function clearPersistentDraft(draftId: string): Promise<void> {
  const key = `${DRAFT_PREFIX}${draftId}`;
  try {
    if (isNativeAndroid()) {
      await Preferences.remove({ key });
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}
