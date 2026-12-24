'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type {
  ActivityLog,
  AnnaleItem,
  AnnaleSubmission,
  CourseItem,
  CourseProgress,
  CourseStatus,
  TimestampedNote,
  UserProfile,
} from '@/lib/types';
import { SEED_ANNALES, SEED_COURSES } from '@/lib/seed-data';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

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

interface AppContextValue {
  courses: CourseItem[];
  annales: AnnaleItem[];
  progressMap: Record<string, CourseProgress>;
  notes: TimestampedNote[];
  submissions: AnnaleSubmission[];
  user: UserProfile | null;
  allUsers: UserProfile[];
  logs: ActivityLog[];
  audio: AudioPlayerState;
  supabaseEnabled: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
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
  signIn: (emailOrLogin: string, password: string) => Promise<{ ok: boolean; error?: string }>;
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

  // Hydrate persisted state from localStorage + Supabase Auth listener
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.progressMap) setProgressMap(parsed.progressMap);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.submissions) setSubmissions(parsed.submissions);
        if (parsed.user) setUser(parsed.user);
        if (parsed.allUsers) setAllUsers(parsed.allUsers);
        if (parsed.logs) setLogs(parsed.logs);
        if (parsed.customCourses) setCourses(parsed.customCourses);
        if (parsed.customAnnales) setAnnales(parsed.customAnnales);
      }
    } catch {
      // ignore corrupted storage
    }

    const sb = getSupabaseClient();
    if (sb) {
      const syncSupabaseUser = async (authUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
        if (!authUser) return;
        const { data: prof } = await sb.from('profiles').select('*').eq('id', authUser.id).single();
        if (prof) {
          setUser(prof as UserProfile);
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
            last_login_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          });
        }
      };

      sb.auth.getUser().then(({ data }) => {
        void syncSupabaseUser(data.user);
      });

      const { data: authSub } = sb.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          void syncSupabaseUser(session.user);
        }
      });

      return () => {
        authSub.subscription.unsubscribe();
      };
    }
  }, []);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({
          progressMap,
          notes,
          submissions,
          user,
          allUsers,
          logs,
          customCourses: courses,
          customAnnales: annales,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [progressMap, notes, submissions, user, allUsers, logs, courses, annales]);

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
        if (sb && user) {
          void sb.from('user_course_progress').upsert(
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
          );
        }
        return { ...prev, [courseId]: next };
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
      appendLog('DEPOT_ANNALE', 'annale', sub.annale_id, `${sub.file_name} (${sub.strict_score}/20)`);
    },
    [appendLog]
  );

  // AUTH
  const signIn = useCallback(
    async (emailOrLogin: string, password: string) => {
      const cleanId = emailOrLogin.trim();

      // Vérification serveur dédiée pour le compte administrateur (ADMIN_INITIAL_PASSWORD)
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
          login: 'admin',
          role: 'admin',
          status: 'active',
          reminders_enabled: false,
          last_login_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };
        setUser(adminProf);
        appendLog('CONNEXION_ADMIN', 'user', adminProf.id, 'Connexion administrateur vérifiée', 'admin');
        return { ok: true };
      }

      const sb = getSupabaseClient();
      if (sb) {
        let emailToUse = cleanId;
        if (!cleanId.includes('@')) {
          const { data: found } = await sb.from('profiles').select('email').eq('login', cleanId).single();
          if (found?.email) emailToUse = found.email;
        }
        const { data, error } = await sb.auth.signInWithPassword({ email: emailToUse, password });
        if (error || !data.user) return { ok: false, error: error?.message || 'Identifiants invalides.' };
        const { data: prof } = await sb.from('profiles').select('*').eq('id', data.user.id).single();
        if (prof?.status === 'suspended') {
          await sb.auth.signOut();
          return { ok: false, error: 'Compte suspendu par un administrateur.' };
        }
        if (prof) {
          setUser(prof as UserProfile);
          void sb.from('profiles').update({ last_login_at: new Date().toISOString() }).eq('id', data.user.id);
        }
        appendLog('CONNEXION', 'user', data.user.id, emailToUse, prof?.login);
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
    [allUsers, appendLog]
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
    if (sb) await sb.auth.signOut();
    setUser(null);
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
        allUsers,
        logs,
        audio,
        supabaseEnabled: isSupabaseConfigured,
        toastMessage,
        showToast,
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
