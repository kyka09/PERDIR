'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  DEFAULT_USER_PREFERENCES,
  type ActivityLog,
  type AnnaleItem,
  type AnnaleSubmission,
  type CourseItem,
  type CourseProgress,
  type CourseStatus,
  type TimestampedNote,
  type UserPreferences,
  type UserProfile,
} from '@/lib/types';
import { SEED_ANNALES, SEED_COURSES } from '@/lib/seed-data';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  clearAllAuthStorage,
  consumeSessionExpired,
  getRememberMe,
  markSessionExpired,
  setRememberMe,
} from '@/lib/storageAdapter';
import { idbClearAllOfflineData, idbGetCache, idbSetCache } from '@/lib/offlineDb';
import {
  enqueueMutation,
  flushSyncQueue,
  getPendingSyncCount,
  subscribeNetworkAndVisibility,
} from '@/lib/syncManager';

const LOCAL_KEY = 'cours_audio_app_state_v1';

interface AudioPlayerState {
  courseId: string | null;
  track: 1 | 2;
  playing: boolean;
  paused: boolean;
  rate: number;
  currentTime: number;
  duration: number;
  chunkIndex: number;
  showTranscript: boolean;
}

export interface SiteSettings {
  id: string;
  registrations_open: boolean;
  maintenance_banner: string;
  updated_at: string;
}

interface AppContextValue {
  courses: CourseItem[];
  annales: AnnaleItem[];
  progressMap: Record<string, CourseProgress>;
  notes: TimestampedNote[];
  submissions: AnnaleSubmission[];
  user: UserProfile | null;
  authReady: boolean;
  rememberMe: boolean;
  sessionExpiredNotice: boolean;
  isOnline: boolean;
  pendingSyncCount: number;
  siteSettings: SiteSettings;
  preferences: UserPreferences;
  syncStatus: 'idle' | 'hydrating' | 'saving' | 'saved' | 'local';
  allUsers: UserProfile[];
  logs: ActivityLog[];
  audio: AudioPlayerState;
  supabaseEnabled: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  setRememberMeOption: (enabled: boolean) => Promise<void>;
  getAccessToken: () => Promise<string | null>;
  syncNow: () => Promise<{ synced: number; failed: number; remaining: number }>;
  queueOfflineAnnale: (payload: {
    annaleId: string;
    annaleTitle: string;
    officialCorrection: string;
    rubric: string[];
    pastedText: string;
    fileName: string;
  }) => Promise<void>;
  refreshSiteSettings: () => Promise<void>;
  // Audio controls
  playCourseAudio: (courseId: string, track: 1 | 2, startTimeSec?: number) => void;
  togglePlayPause: () => void;
  stopAudio: () => void;
  seekRelative: (deltaSec: number) => void;
  seekAbsolute: (sec: number) => void;
  setAudioRate: (rate: number) => void;
  toggleTranscript: () => void;
  // Progress & Notes
  setCourseStatus: (courseId: string, status: CourseStatus) => void;
  toggleFavorite: (courseId: string) => void;
  recordQuizResult: (courseId: string, score: number) => void;
  addTimestampedNote: (courseId: string, track: 1 | 2, timestampSec: number, content: string) => void;
  deleteNote: (noteId: string) => void;
  // Submissions
  addSubmission: (sub: AnnaleSubmission) => void;
  // Auth
  signIn: (emailOrLogin: string, password: string, remember?: boolean) => Promise<{ ok: boolean; error?: string }>;
  signUp: (email: string, login: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  toggleReminders: (enabled: boolean) => void;
  // Admin mutations
  adminUpdateUserStatus: (userId: string, status: 'active' | 'suspended') => void;
  adminDeleteUser: (userId: string) => void;
  adminToggleCoursePublished: (courseId: string) => void;
  adminAddCourse: (course: CourseItem) => void;
  adminDeleteCourse: (courseId: string) => void;
  adminAddAnnale: (annale: AnnaleItem) => void;
  adminDeleteAnnale: (annaleId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const DEFAULT_DEMO_USERS: UserProfile[] = [
  {
    id: 'demo-user-1',
    email: 'candidat@perdir2027.fr',
    login: 'candidat_perdir',
    role: 'user',
    status: 'active',
    reminders_enabled: true,
    last_login_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'demo-admin-1',
    email: 'admin@cours-audio.local',
    login: 'admin',
    role: 'admin',
    status: 'active',
    reminders_enabled: false,
    last_login_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [courses, setCourses] = useState<CourseItem[]>(SEED_COURSES);
  const [annales, setAnnales] = useState<AnnaleItem[]>(SEED_ANNALES);
  const [progressMap, setProgressMap] = useState<Record<string, CourseProgress>>({});
  const [notes, setNotes] = useState<TimestampedNote[]>([]);
  const [submissions, setSubmissions] = useState<AnnaleSubmission[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [rememberMe, setRememberMeState] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    id: 'global',
    registrations_open: true,
    maintenance_banner: '',
    updated_at: new Date().toISOString(),
  });
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_USER_PREFERENCES);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'hydrating' | 'saving' | 'saved' | 'local'>(
    isSupabaseConfigured ? 'idle' : 'local'
  );
  const isHydratingCloudRef = useRef(false);
  const lastHydratedUserIdRef = useRef<string | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(DEFAULT_DEMO_USERS);
  const [logs, setLogs] = useState<ActivityLog[]>([
    {
      id: 'log-init-1',
      actor_login: 'system',
      action: 'INITIALISATION_PLATEFORME',
      target_type: 'courses',
      detail: `${SEED_COURSES.length} cours chargés depuis cle_usb_cours/`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [audio, setAudio] = useState<AudioPlayerState>({
    courseId: null,
    track: 1,
    playing: false,
    paused: false,
    rate: 1.0,
    currentTime: 0,
    duration: 240,
    chunkIndex: 0,
    showTranscript: false,
  });

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef(audio);
  audioRef.current = audio;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 3400);
  }, []);

  const appendLog = useCallback(
    (action: string, targetType?: string, targetId?: string, detail?: string, actorOverride?: string) => {
      const entry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor_login: actorOverride || user?.login || 'invite',
        action,
        target_type: targetType,
        target_id: targetId,
        detail,
        created_at: new Date().toISOString(),
      };
      setLogs((prev) => [entry, ...prev].slice(0, 150));
      const sb = getSupabaseClient();
      if (sb && user) {
        void sb.from('activity_logs').insert({
          user_id: user.id,
          actor_login: user.login,
          action,
          target_type: targetType,
          target_id: targetId,
          metadata: { detail },
        });
      }
    },
    [user]
  );

  // Apply theme, language & density to DOM immediately whenever preferences change
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', preferences.theme);
    document.documentElement.setAttribute('lang', preferences.language);
    document.documentElement.setAttribute('data-density', preferences.compactMode ? 'compact' : 'comfortable');
  }, [preferences.theme, preferences.language, preferences.compactMode]);

  const mergePreferences = useCallback((raw: unknown): UserPreferences => {
    if (!raw || typeof raw !== 'object') return DEFAULT_USER_PREFERENCES;
    const obj = raw as Partial<UserPreferences>;
    return {
      language: obj.language === 'en' || obj.language === 'es' ? obj.language : 'fr',
      theme: obj.theme === 'light' ? 'light' : 'dark',
      showAnnalesTab: typeof obj.showAnnalesTab === 'boolean' ? obj.showAnnalesTab : true,
      showCloudBadge: typeof obj.showCloudBadge === 'boolean' ? obj.showCloudBadge : true,
      compactMode: typeof obj.compactMode === 'boolean' ? obj.compactMode : false,
      tabOrder:
        Array.isArray(obj.tabOrder) && obj.tabOrder.length === 2
          ? obj.tabOrder
          : DEFAULT_USER_PREFERENCES.tabOrder,
    };
  }, []);

  // Hydrate full user state (profile, preferences, progress, notes, submissions) from Supabase FIRST
  // Prevents empty/stale local state from ever overwriting server data.
  const hydrateUserFromCloud = useCallback(
    async (
      authUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null,
      force = false
    ) => {
      const sb = getSupabaseClient();
      if (!sb || !authUser) return;
      if (!force && lastHydratedUserIdRef.current === authUser.id) return;

      isHydratingCloudRef.current = true;
      setSyncStatus('hydrating');
      try {
        const [profRes, progRes, notesRes, subsRes] = await Promise.all([
          sb.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
          sb.from('user_course_progress').select('*').eq('user_id', authUser.id),
          sb.from('timestamped_notes').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }),
          sb.from('annale_submissions').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }),
        ]);

        if (profRes.data) {
          const prof = profRes.data as UserProfile;
          setUser(prof);
          setPreferences(mergePreferences(prof.preferences));
        } else {
          const fallbackLogin =
            (typeof authUser.user_metadata?.login === 'string' && authUser.user_metadata.login.trim()) ||
            (authUser.email ? authUser.email.split('@')[0] : 'Utilisateur');
          setUser({
            id: authUser.id,
            email: authUser.email || '',
            login: fallbackLogin,
            role: 'user',
            status: 'active',
            reminders_enabled: true,
            preferences: DEFAULT_USER_PREFERENCES,
            last_login_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          });
          setPreferences(DEFAULT_USER_PREFERENCES);
        }

        if (Array.isArray(progRes.data)) {
          const cloudMap: Record<string, CourseProgress> = {};
          for (const row of progRes.data) {
            cloudMap[row.course_id] = {
              course_id: row.course_id,
              status: row.status,
              last_audio_track: row.last_audio_track === 2 ? 2 : 1,
              last_timestamp_sec: Number(row.last_timestamp_sec) || 0,
              best_quiz_score: Number(row.best_quiz_score) || 0,
              quiz_attempts: Number(row.quiz_attempts) || 0,
              is_favorite: Boolean(row.is_favorite),
              first_listened_at: row.first_listened_at || undefined,
              last_listened_at: row.last_listened_at || undefined,
            };
          }
          setProgressMap(cloudMap);
        }

        if (Array.isArray(notesRes.data)) {
          setNotes(
            notesRes.data.map((n) => ({
              id: n.id,
              course_id: n.course_id,
              audio_track: n.audio_track === 2 ? 2 : 1,
              timestamp_sec: Number(n.timestamp_sec) || 0,
              content: n.content,
              created_at: n.created_at,
            }))
          );
        }

        if (Array.isArray(subsRes.data)) {
          setSubmissions(
            subsRes.data.map((s) => ({
              id: s.id,
              annale_id: s.annale_id,
              annale_title:
                SEED_ANNALES.find((a) => a.id === s.annale_id)?.title || s.annale_id,
              file_name: s.file_name,
              strict_score: Number(s.strict_score) || 0,
              feedback: s.feedback,
              created_at: s.created_at,
            }))
          );
        }

        lastHydratedUserIdRef.current = authUser.id;
        setSyncStatus('saved');
      } catch {
        setSyncStatus('idle');
      } finally {
        isHydratingCloudRef.current = false;
      }
    },
    [mergePreferences]
  );

  const setRememberMeOption = useCallback(async (enabled: boolean) => {
    setRememberMeState(enabled);
    await setRememberMe(enabled);
  }, []);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session?.access_token || null;
  }, []);

  const refreshSiteSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.settings) {
          setSiteSettings(data.settings as SiteSettings);
          void idbSetCache('site_settings', data.settings);
        }
      }
    } catch {
      const cached = await idbGetCache<SiteSettings>('site_settings');
      if (cached) setSiteSettings(cached);
    }
  }, []);

  const syncNow = useCallback(async () => {
    setSyncStatus('saving');
    const result = await flushSyncQueue({
      getAccessToken,
      onAnnaleCorrected: ({ client_mutation_id, annaleId, annaleTitle, fileName, feedback }) => {
        setSubmissions((prev) => {
          const withoutPending = prev.filter((s) => s.id !== `pending-${client_mutation_id}`);
          return [
            {
              id: `sub-${Date.now()}`,
              annale_id: annaleId,
              annale_title: annaleTitle,
              file_name: fileName,
              strict_score: feedback.strict_score,
              feedback,
              created_at: new Date().toISOString(),
            },
            ...withoutPending,
          ];
        });
        showToast(`✅ Copie hors-ligne corrigée : ${feedback.strict_score}/20`);
      },
      onConflict: (msg) => showToast(`ℹ️ ${msg}`),
      onQueueChanged: (count) => setPendingSyncCount(count),
    });
    setPendingSyncCount(result.remaining);
    setSyncStatus(result.remaining === 0 ? 'saved' : 'idle');
    if (result.synced > 0) {
      showToast(`☁️ ${result.synced} élément(s) synchronisé(s)`);
    }
    return result;
  }, [getAccessToken, showToast]);

  const queueOfflineAnnale = useCallback(
    async (payload: {
      annaleId: string;
      annaleTitle: string;
      officialCorrection: string;
      rubric: string[];
      pastedText: string;
      fileName: string;
    }) => {
      const item = await enqueueMutation('submit_annale', payload);
      const count = await getPendingSyncCount();
      setPendingSyncCount(count);
      setSubmissions((prev) => [
        {
          id: `pending-${item.client_mutation_id}`,
          annale_id: payload.annaleId,
          annale_title: `${payload.annaleTitle} — En attente d’analyse serveur`,
          file_name: payload.fileName,
          strict_score: 0,
          feedback: {
            strict_score: 0,
            verdict: 'En attente d’analyse serveur (hors ligne). Envoi automatique dès le retour du réseau.',
            points_acquis: [],
            manques_precis: [],
            axes_reecriture: [],
            grille_detaillee: [],
            mode: 'moteur-strict-local',
          },
          created_at: item.updated_at,
        },
        ...prev,
      ]);
      showToast('📥 Copie mise en file hors-ligne : analyse automatique dès le retour du réseau.');
    },
    [showToast]
  );

  // Network listeners (@capacitor/network + Web online/visibilitychange) & IndexedDB cache bootstrap
  useEffect(() => {
    void getPendingSyncCount().then(setPendingSyncCount);
    void refreshSiteSettings();
    void idbGetCache<AnnaleSubmission[]>('submissions').then((cachedSubs) => {
      if (cachedSubs && cachedSubs.length > 0) {
        setSubmissions((prev) => (prev.length === 0 ? cachedSubs : prev));
      }
    });

    const unsub = subscribeNetworkAndVisibility(
      (online) => setIsOnline(online),
      () => {
        void syncNow();
        void refreshSiteSettings();
      }
    );

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void syncNow();
    }

    return unsub;
  }, [refreshSiteSettings, syncNow]);

  // Mirror heavy datasets into IndexedDB for offline resilience
  useEffect(() => {
    if (isHydratingCloudRef.current) return;
    void idbSetCache('courses', courses);
    void idbSetCache('annales', annales);
    void idbSetCache('submissions', submissions);
  }, [courses, annales, submissions]);

  // Hydrate persisted state from localStorage (guest/local fallback) + Supabase Auth listener
  useEffect(() => {
    let mounted = true;
    void getRememberMe().then((val) => {
      if (mounted) setRememberMeState(val);
    });
    void consumeSessionExpired().then((expired) => {
      if (mounted && expired) setSessionExpiredNotice(true);
    });

    const sb = getSupabaseClient();
    if (!sb) {
      try {
        const raw = localStorage.getItem(LOCAL_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.progressMap) setProgressMap(parsed.progressMap);
          if (parsed.notes) setNotes(parsed.notes);
          if (parsed.submissions) setSubmissions(parsed.submissions);
          if (parsed.user) setUser(parsed.user);
          if (parsed.preferences) setPreferences(mergePreferences(parsed.preferences));
          if (parsed.allUsers) setAllUsers(parsed.allUsers);
          if (parsed.logs) setLogs(parsed.logs);
          if (parsed.customCourses) setCourses(parsed.customCourses);
          if (parsed.customAnnales) setAnnales(parsed.customAnnales);
        }
      } catch {
        // ignore corrupted storage
      }
      setAuthReady(true);
      return;
    }

    // Read persisted session from @capacitor/preferences (Android) or localStorage (Web)
    // NEVER sign out on simple offline/network errors; only invalidate on explicit 401/403 or invalid refresh token.
    sb.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (error) {
          const status = (error as { status?: number }).status;
          const msg = error.message?.toLowerCase() || '';
          const isAuthRevoked =
            status === 401 ||
            status === 403 ||
            msg.includes('invalid refresh token') ||
            msg.includes('refresh token not found');
          if (isAuthRevoked) {
            await clearAllAuthStorage();
            await markSessionExpired(true);
            if (mounted) {
              setUser(null);
              setSessionExpiredNotice(true);
            }
          }
          return;
        }

        if (data.session?.user) {
          // Restore cached profile immediately for offline resilience, then sync cloud
          try {
            const raw = localStorage.getItem(LOCAL_KEY);
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed.user && parsed.user.id === data.session.user.id) {
                setUser(parsed.user);
                if (parsed.preferences) setPreferences(mergePreferences(parsed.preferences));
                if (parsed.progressMap) setProgressMap(parsed.progressMap);
                if (parsed.notes) setNotes(parsed.notes);
                if (parsed.submissions) setSubmissions(parsed.submissions);
              }
            }
          } catch {
            // ignore
          }
          await hydrateUserFromCloud(data.session.user, true);
        } else {
          try {
            const raw = localStorage.getItem(LOCAL_KEY);
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed.preferences) setPreferences(mergePreferences(parsed.preferences));
              if (parsed.customCourses) setCourses(parsed.customCourses);
              if (parsed.customAnnales) setAnnales(parsed.customAnnales);
            }
          } catch {
            // ignore
          }
        }
      })
      .finally(() => {
        if (mounted) setAuthReady(true);
      });

    const { data: authSub } = sb.auth.onAuthStateChange((event, session) => {
      if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
        setSessionExpiredNotice(false);
        void hydrateUserFromCloud(session.user, event === 'SIGNED_IN');
      } else if (event === 'SIGNED_OUT') {
        lastHydratedUserIdRef.current = null;
        setUser(null);
        setProgressMap({});
        setNotes([]);
        setSubmissions([]);
        setPreferences(DEFAULT_USER_PREFERENCES);
        setSyncStatus('idle');
      }
    });

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
    };
  }, [hydrateUserFromCloud, mergePreferences]);

  // Persist locally (skipped while cloud hydration is running to avoid race conditions)
  useEffect(() => {
    if (isHydratingCloudRef.current) return;
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({
          progressMap,
          notes,
          submissions,
          user,
          preferences,
          allUsers,
          logs,
          customCourses: courses,
          customAnnales: annales,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [progressMap, notes, submissions, user, preferences, allUsers, logs, courses, annales]);

  const upsertProgress = useCallback(
    (courseId: string, patch: Partial<CourseProgress>) => {
      setProgressMap((prev) => {
        const cur: CourseProgress = prev[courseId] || {
          course_id: courseId,
          status: 'a_ecouter',
          last_audio_track: 1,
          last_timestamp_sec: 0,
          best_quiz_score: 0,
          quiz_attempts: 0,
          is_favorite: false,
        };
        const next: CourseProgress = { ...cur, ...patch };
        const sb = getSupabaseClient();
        if (sb && user && !isHydratingCloudRef.current) {
          setSyncStatus('saving');
          void sb
            .from('user_course_progress')
            .upsert(
              {
                user_id: user.id,
                course_id: courseId,
                status: next.status,
                last_audio_track: next.last_audio_track,
                last_timestamp_sec: next.last_timestamp_sec,
                best_quiz_score: next.best_quiz_score,
                quiz_attempts: next.quiz_attempts,
                is_favorite: next.is_favorite,
                first_listened_at: next.first_listened_at,
                last_listened_at: next.last_listened_at,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'user_id,course_id' }
            )
            .then(({ error }) => {
              setSyncStatus(error ? 'idle' : 'saved');
            });
        }
        return { ...prev, [courseId]: next };
      });
    },
    [user]
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next: UserPreferences = { ...prev, ...patch };
        const sb = getSupabaseClient();
        if (sb && user && !isHydratingCloudRef.current) {
          setSyncStatus('saving');
          void sb
            .from('profiles')
            .update({ preferences: next, updated_at: new Date().toISOString() })
            .eq('id', user.id)
            .then(({ error }) => {
              setSyncStatus(error ? 'idle' : 'saved');
            });
        }
        return next;
      });
    },
    [user]
  );

  // Stop any running audio engine cleanly
  const clearPlayback = useCallback(() => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current = null;
    }
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakChunkAt = useCallback(
    (course: CourseItem, track: 1 | 2, chunkIdx: number, rate: number) => {
      const chunks = track === 1 ? course.audio1_transcript : course.audio2_transcript;
      if (!chunks.length || chunkIdx >= chunks.length) {
        clearPlayback();
        setAudio((prev) => ({ ...prev, playing: false, paused: false }));
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(chunks[chunkIdx]);
      utter.lang = 'fr-FR';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
      const pref = voices.find((v) => /natural|google|henri|denise|am[eé]lie|hortense/i.test(v.name)) || voices[0];
      if (pref) utter.voice = pref;

      utter.onend = () => {
        if (audioRef.current.playing && !audioRef.current.paused && audioRef.current.courseId === course.id) {
          const nextIdx = chunkIdx + 1;
          setAudio((prev) => ({ ...prev, chunkIndex: nextIdx }));
          speakChunkAt(course, track, nextIdx, audioRef.current.rate);
        }
      };
      window.speechSynthesis.speak(utter);
    },
    [clearPlayback]
  );

  const playCourseAudio = useCallback(
    (courseId: string, track: 1 | 2, startTimeSec?: number) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return;
      clearPlayback();

      const saved = progressMap[courseId];
      const duration = track === 1 ? course.audio1_duration_sec : course.audio2_duration_sec;
      const initialTime =
        typeof startTimeSec === 'number'
          ? Math.max(0, Math.min(startTimeSec, duration))
          : saved && saved.last_audio_track === track
          ? Math.min(saved.last_timestamp_sec, Math.max(0, duration - 5))
          : 0;

      const mp3Url = track === 1 ? course.audio1_url : course.audio2_url;
      const chunks = track === 1 ? course.audio1_transcript : course.audio2_transcript;
      const startChunk = Math.min(chunks.length - 1, Math.floor((initialTime / Math.max(1, duration)) * chunks.length));

      const nowIso = new Date().toISOString();
      upsertProgress(courseId, {
        status: saved?.status === 'maitrise' ? 'maitrise' : 'en_cours',
        last_audio_track: track,
        last_timestamp_sec: initialTime,
        first_listened_at: saved?.first_listened_at || nowIso,
        last_listened_at: nowIso,
      });
      appendLog('ECOUTE_COURS', 'course', courseId, `${course.title} (Audio ${track})`);

      setAudio((prev) => ({
        ...prev,
        courseId,
        track,
        playing: true,
        paused: false,
        currentTime: initialTime,
        duration,
        chunkIndex: Math.max(0, startChunk),
      }));

      if (mp3Url) {
        const el = new Audio(mp3Url);
        el.playbackRate = audioRef.current.rate;
        el.currentTime = initialTime;
        el.ontimeupdate = () => {
          setAudio((prev) => ({
            ...prev,
            currentTime: el.currentTime,
            duration: el.duration || duration,
          }));
          upsertProgress(courseId, { last_timestamp_sec: Math.floor(el.currentTime) });
        };
        el.onended = () => setAudio((prev) => ({ ...prev, playing: false, paused: false }));
        htmlAudioRef.current = el;
        void el.play();
      } else {
        speakChunkAt(course, track, Math.max(0, startChunk), audioRef.current.rate);
        synthTimerRef.current = setInterval(() => {
          setAudio((prev) => {
            if (!prev.playing || prev.paused) return prev;
            const nextT = Math.min(prev.duration, prev.currentTime + 1 * prev.rate);
            if (Math.floor(nextT) % 5 === 0) {
              upsertProgress(courseId, { last_timestamp_sec: Math.floor(nextT) });
            }
            return { ...prev, currentTime: nextT };
          });
        }, 1000);
      }
    },
    [courses, progressMap, clearPlayback, upsertProgress, appendLog, speakChunkAt]
  );

  const togglePlayPause = useCallback(() => {
    const cur = audioRef.current;
    if (!cur.courseId) return;
    if (htmlAudioRef.current) {
      if (cur.paused) {
        void htmlAudioRef.current.play();
        setAudio((p) => ({ ...p, paused: false, playing: true }));
      } else {
        htmlAudioRef.current.pause();
        setAudio((p) => ({ ...p, paused: true }));
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (cur.paused) {
        window.speechSynthesis.resume();
        setAudio((p) => ({ ...p, paused: false, playing: true }));
      } else if (cur.playing) {
        window.speechSynthesis.pause();
        setAudio((p) => ({ ...p, paused: true }));
      } else {
        playCourseAudio(cur.courseId, cur.track, cur.currentTime);
      }
    }
  }, [playCourseAudio]);

  const stopAudio = useCallback(() => {
    clearPlayback();
    setAudio((p) => ({ ...p, playing: false, paused: false }));
  }, [clearPlayback]);

  const seekAbsolute = useCallback(
    (sec: number) => {
      const cur = audioRef.current;
      if (!cur.courseId) return;
      const clamped = Math.max(0, Math.min(cur.duration, sec));
      if (htmlAudioRef.current) {
        htmlAudioRef.current.currentTime = clamped;
        setAudio((p) => ({ ...p, currentTime: clamped }));
      } else {
        playCourseAudio(cur.courseId, cur.track, clamped);
      }
    },
    [playCourseAudio]
  );

  const seekRelative = useCallback(
    (deltaSec: number) => {
      seekAbsolute(audioRef.current.currentTime + deltaSec);
    },
    [seekAbsolute]
  );

  const setAudioRate = useCallback(
    (rate: number) => {
      setAudio((p) => ({ ...p, rate }));
      if (htmlAudioRef.current) {
        htmlAudioRef.current.playbackRate = rate;
      } else if (audioRef.current.courseId && audioRef.current.playing && !audioRef.current.paused) {
        const course = courses.find((c) => c.id === audioRef.current.courseId);
        if (course) speakChunkAt(course, audioRef.current.track, audioRef.current.chunkIndex, rate);
      }
    },
    [courses, speakChunkAt]
  );

  const toggleTranscript = useCallback(() => {
    setAudio((p) => ({ ...p, showTranscript: !p.showTranscript }));
  }, []);

  const setCourseStatus = useCallback(
    (courseId: string, status: CourseStatus) => {
      upsertProgress(courseId, { status });
      showToast(status === 'maitrise' ? '✅ Cours marqué comme Maîtrisé !' : status === 'en_cours' ? '🎧 Statut : En cours' : '📌 Statut : À écouter');
    },
    [upsertProgress, showToast]
  );

  const toggleFavorite = useCallback(
    (courseId: string) => {
      const cur = progressMap[courseId]?.is_favorite || false;
      upsertProgress(courseId, { is_favorite: !cur });
      showToast(!cur ? '⭐ Ajouté aux favoris' : 'Retiré des favoris');
    },
    [progressMap, upsertProgress, showToast]
  );

  const recordQuizResult = useCallback(
    (courseId: string, score: number) => {
      const prev = progressMap[courseId];
      const best = Math.max(prev?.best_quiz_score || 0, score);
      const mastered = score >= 24; // 80% sur 30 questions
      upsertProgress(courseId, {
        best_quiz_score: best,
        quiz_attempts: (prev?.quiz_attempts || 0) + 1,
        status: mastered ? 'maitrise' : prev?.status || 'en_cours',
      });
      appendLog('QUIZ_30Q_TERMINE', 'course', courseId, `Score ${score}/30`);
      showToast(mastered ? `🏆 ${score}/30 — Cours validé en « Maîtrisé » !` : `🎯 Score enregistré : ${score}/30 (24/30 requis pour Maîtrisé)`);
    },
    [progressMap, upsertProgress, appendLog, showToast]
  );

  const addTimestampedNote = useCallback(
    (courseId: string, track: 1 | 2, timestampSec: number, content: string) => {
      const clean = content.trim();
      if (!clean) return;
      const note: TimestampedNote = {
        id: `note-${Date.now()}`,
        course_id: courseId,
        audio_track: track,
        timestamp_sec: Math.floor(timestampSec),
        content: clean,
        created_at: new Date().toISOString(),
      };
      setNotes((prev) => [note, ...prev]);
      const sb = getSupabaseClient();
      if (sb && user) {
        void sb.from('timestamped_notes').insert({
          user_id: user.id,
          course_id: courseId,
          audio_track: track,
          timestamp_sec: note.timestamp_sec,
          content: clean,
        });
      }
      showToast('📝 Note horodatée enregistrée');
    },
    [user, showToast]
  );

  const deleteNote = useCallback((noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    const sb = getSupabaseClient();
    if (sb) void sb.from('timestamped_notes').delete().eq('id', noteId);
  }, []);

  const addSubmission = useCallback(
    (sub: AnnaleSubmission) => {
      setSubmissions((prev) => [sub, ...prev]);
      const sb = getSupabaseClient();
      if (sb && user && !isHydratingCloudRef.current) {
        setSyncStatus('saving');
        void sb
          .from('annale_submissions')
          .insert({
            user_id: user.id,
            annale_id: sub.annale_id,
            file_name: sub.file_name,
            extracted_text: '',
            strict_score: sub.strict_score,
            feedback: sub.feedback,
          })
          .then(({ error }) => {
            setSyncStatus(error ? 'idle' : 'saved');
          });
      }
      appendLog('DEPOT_ANNALE', 'annale', sub.annale_id, `${sub.file_name} (${sub.strict_score}/20)`);
    },
    [user, appendLog]
  );

  // AUTH
  const signIn = useCallback(
    async (emailOrLogin: string, password: string, remember?: boolean) => {
      if (typeof remember === 'boolean') {
        setRememberMeState(remember);
        await setRememberMe(remember);
      }
      setSessionExpiredNotice(false);
      const cleanId = emailOrLogin.trim();
      const sb = getSupabaseClient();

      if (sb) {
        let emailToUse = cleanId;
        if (!cleanId.includes('@')) {
          if (cleanId.toLowerCase() === 'admin') {
            const seedRes = await fetch('/api/admin/seed', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ login: 'admin', password }),
            });
            const seedPayload = await seedRes.json().catch(() => ({}));
            if (seedRes.ok && seedPayload.email) {
              emailToUse = seedPayload.email;
            }
          } else {
            const { data: found } = await sb
              .from('profiles')
              .select('email')
              .ilike('login', cleanId)
              .maybeSingle();
            if (found?.email) emailToUse = found.email;
          }
        }

        const { data, error } = await sb.auth.signInWithPassword({ email: emailToUse, password });
        if (!error && data.user) {
          const { data: prof } = await sb.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
          if (prof?.status === 'suspended') {
            await sb.auth.signOut();
            return { ok: false, error: 'Compte suspendu par un administrateur.' };
          }
          // Hydrate exact cloud progress & preferences BEFORE returning
          await hydrateUserFromCloud(data.user, true);
          void sb.from('profiles').update({ last_login_at: new Date().toISOString() }).eq('id', data.user.id);
          appendLog('CONNEXION', 'user', data.user.id, emailToUse, prof?.login || cleanId);
          return { ok: true };
        }

        // Fallback serveur uniquement pour le compte admin si non présent dans Supabase Auth
        if (cleanId.toLowerCase() === 'admin' || cleanId.toLowerCase() === 'admin@cours-audio.local') {
          const res = await fetch('/api/admin/seed', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login: 'admin', password }),
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) return { ok: false, error: payload.error || 'Mot de passe administrateur invalide.' };
          const adminProf: UserProfile = {
            id: 'demo-admin-1',
            email: payload.email || 'admin@cours-audio.local',
            login: 'ADMIN',
            role: 'admin',
            status: 'active',
            reminders_enabled: false,
            preferences,
            last_login_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          };
          setUser(adminProf);
          appendLog('CONNEXION_ADMIN', 'user', adminProf.id, 'Connexion administrateur vérifiée', 'ADMIN');
          return { ok: true };
        }

        return { ok: false, error: error?.message || 'Identifiants invalides.' };
      }

      if (cleanId.toLowerCase() === 'admin' || cleanId.toLowerCase() === 'admin@cours-audio.local') {
        const res = await fetch('/api/admin/seed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ login: 'admin', password }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, error: payload.error || 'Mot de passe administrateur invalide.' };
        const adminProf: UserProfile = {
          id: 'demo-admin-1',
          email: payload.email || 'admin@cours-audio.local',
          login: 'ADMIN',
          role: 'admin',
          status: 'active',
          reminders_enabled: false,
          preferences,
          last_login_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        setUser(adminProf);
        appendLog('CONNEXION_ADMIN', 'user', adminProf.id, 'Connexion administrateur vérifiée', 'ADMIN');
        return { ok: true };
      }

      const foundLocal = allUsers.find(
        (u) => u.email.toLowerCase() === cleanId.toLowerCase() || u.login.toLowerCase() === cleanId.toLowerCase()
      );
      if (foundLocal?.status === 'suspended') {
        return { ok: false, error: 'Ce compte est suspendu.' };
      }
      if (!password || password.length < 6) {
        return { ok: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
      }
      const logged: UserProfile = foundLocal || {
        id: `local-${Date.now()}`,
        email: cleanId.includes('@') ? cleanId : `${cleanId}@cours-audio.local`,
        login: cleanId.includes('@') ? cleanId.split('@')[0] : cleanId,
        role: 'user',
        status: 'active',
        reminders_enabled: true,
        last_login_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      setUser(logged);
      if (!foundLocal) setAllUsers((prev) => [logged, ...prev]);
      appendLog('CONNEXION', 'user', logged.id, logged.email, logged.login);
      return { ok: true };
    },
    [allUsers, appendLog, hydrateUserFromCloud, preferences]
  );

  const signUp = useCallback(
    async (email: string, login: string, password: string) => {
      if (!email.includes('@') || login.trim().length < 3 || password.length < 8) {
        return { ok: false, error: 'E-mail valide, login ≥ 3 car. et mot de passe ≥ 8 car. requis.' };
      }
      if (login.trim().toLowerCase() === 'admin') {
        return { ok: false, error: 'Le login « admin » est réservé.' };
      }
      const sb = getSupabaseClient();
      if (sb) {
        const appOrigin =
          typeof window !== 'undefined'
            ? window.location.origin
            : process.env.NEXT_PUBLIC_APP_URL || 'https://perdir-tau.vercel.app';
        const { error } = await sb.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${appOrigin}/auth`,
            data: { login: login.trim(), role: 'user' },
          },
        });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
      }

      const created: UserProfile = {
        id: `local-${Date.now()}`,
        email: email.trim(),
        login: login.trim(),
        role: 'user',
        status: 'active',
        reminders_enabled: true,
        last_login_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      setAllUsers((prev) => [created, ...prev]);
      setUser(created);
      appendLog('INSCRIPTION', 'user', created.id, created.email, created.login);
      return { ok: true };
    },
    [appendLog]
  );

  const signOut = useCallback(async () => {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.auth.signOut().catch(() => {
        // Never block local logout when offline
      });
    }
    lastHydratedUserIdRef.current = null;
    setUser(null);
    setProgressMap({});
    setNotes([]);
    setSubmissions([]);
    setPreferences(DEFAULT_USER_PREFERENCES);
    setSyncStatus(isSupabaseConfigured ? 'idle' : 'local');
    setPendingSyncCount(0);
    await clearAllAuthStorage();
    await idbClearAllOfflineData();
    showToast('Déconnexion effectuée');
  }, [showToast]);

  const toggleReminders = useCallback(
    (enabled: boolean) => {
      setUser((prev) => (prev ? { ...prev, reminders_enabled: enabled } : prev));
      const sb = getSupabaseClient();
      if (sb && user) void sb.from('profiles').update({ reminders_enabled: enabled }).eq('id', user.id);
      showToast(enabled ? '🔔 Rappels J+1 / J+3 / J+7 activés' : '🔕 Rappels e-mail désactivés');
    },
    [user, showToast]
  );

  // ADMIN MUTATIONS
  const adminUpdateUserStatus = useCallback(
    (userId: string, status: 'active' | 'suspended') => {
      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
      appendLog('ADMIN_STATUT_USER', 'user', userId, `Statut -> ${status}`);
      showToast(`Compte mis à jour : ${status}`);
    },
    [appendLog, showToast]
  );

  const adminDeleteUser = useCallback(
    (userId: string) => {
      setAllUsers((prev) => prev.filter((u) => u.id !== userId));
      appendLog('ADMIN_SUPPR_USER', 'user', userId, 'Suppression utilisateur');
      showToast('Utilisateur supprimé');
    },
    [appendLog, showToast]
  );

  const adminToggleCoursePublished = useCallback(
    (courseId: string) => {
      setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, is_published: !c.is_published } : c)));
      appendLog('ADMIN_VISIBILITE_COURS', 'course', courseId);
    },
    [appendLog]
  );

  const adminAddCourse = useCallback(
    (course: CourseItem) => {
      setCourses((prev) => [course, ...prev]);
      appendLog('ADMIN_AJOUT_COURS', 'course', course.id, course.title);
      showToast(`✅ Cours ajouté : ${course.title}`);
    },
    [appendLog, showToast]
  );

  const adminDeleteCourse = useCallback(
    (courseId: string) => {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      appendLog('ADMIN_SUPPR_COURS', 'course', courseId);
      showToast('Cours supprimé');
    },
    [appendLog, showToast]
  );

  const adminAddAnnale = useCallback(
    (annale: AnnaleItem) => {
      setAnnales((prev) => [annale, ...prev]);
      appendLog('ADMIN_AJOUT_ANNALE', 'annale', annale.id, annale.title);
      showToast(`✅ Annale ajoutée : ${annale.title}`);
    },
    [appendLog, showToast]
  );

  const adminDeleteAnnale = useCallback(
    (annaleId: string) => {
      setAnnales((prev) => prev.filter((a) => a.id !== annaleId));
      appendLog('ADMIN_SUPPR_ANNALE', 'annale', annaleId);
      showToast('Annale supprimée');
    },
    [appendLog, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        courses,
        annales,
        progressMap,
        notes,
        submissions,
        user,
        authReady,
        rememberMe,
        sessionExpiredNotice,
        isOnline,
        pendingSyncCount,
        siteSettings,
        preferences,
        syncStatus,
        allUsers,
        logs,
        audio,
        supabaseEnabled: isSupabaseConfigured,
        toastMessage,
        showToast,
        updatePreferences,
        setRememberMeOption,
        getAccessToken,
        syncNow,
        queueOfflineAnnale,
        refreshSiteSettings,
        playCourseAudio,
        togglePlayPause,
        stopAudio,
        seekRelative,
        seekAbsolute,
        setAudioRate,
        toggleTranscript,
        setCourseStatus,
        toggleFavorite,
        recordQuizResult,
        addTimestampedNote,
        deleteNote,
        addSubmission,
        signIn,
        signUp,
        signOut,
        toggleReminders,
        adminUpdateUserStatus,
        adminDeleteUser,
        adminToggleCoursePublished,
        adminAddCourse,
        adminDeleteCourse,
        adminAddAnnale,
        adminDeleteAnnale,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
