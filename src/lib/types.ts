export type CourseStatus = 'a_ecouter' | 'en_cours' | 'maitrise';

export interface FichePart {
  titre: string;
  arguments: string[];
  transition: string;
}

export interface FicheDevConstruit {
  problematique: string;
  introduction: string;
  parties: FichePart[];
  conclusion: string;
  notions_indispensables: string[];
}

export interface QuizQuestion {
  q: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
}

export interface CourseItem {
  id: string;
  title: string;
  subject: string;
  folder: string;
  summary: string;
  source_doc_name: string;
  source_doc_url: string;
  audio1_url: string | null;
  audio1_duration_sec: number;
  audio1_transcript: string[];
  audio2_url: string | null;
  audio2_duration_sec: number;
  audio2_transcript: string[];
  fiche_dev_construit: FicheDevConstruit;
  quiz_questions: QuizQuestion[];
  is_published: boolean;
}

export interface CourseProgress {
  course_id: string;
  status: CourseStatus;
  last_audio_track: 1 | 2;
  last_timestamp_sec: number;
  best_quiz_score: number;
  quiz_attempts: number;
  is_favorite: boolean;
  first_listened_at?: string;
  last_listened_at?: string;
}

export interface TimestampedNote {
  id: string;
  course_id: string;
  audio_track: 1 | 2;
  timestamp_sec: number;
  content: string;
  created_at: string;
}

export interface AnnaleItem {
  id: string;
  year: number;
  title: string;
  exam_type: string;
  theme: string;
  role_context: string;
  subject_url: string;
  official_correction: string;
  rubric: string[];
  is_published: boolean;
}

export type RedFlagCategory =
  | 'Anonymat'
  | 'Budget/FSE'
  | 'RH'
  | 'Gouvernance'
  | 'Collectivité'
  | 'Service public'
  | 'Posture';

export type RedFlagSeverity = 'eliminatoire' | 'majeure';

export interface RedFlagViolation {
  categorie: RedFlagCategory;
  severite: RedFlagSeverity;
  extrait: string;
  regle_violee: string;
  correction_attendue: string;
}

export interface SubjectCoherenceCheck {
  sujet_selectionne: string;
  sujet_detecte: string;
  coherent: boolean;
  alerte?: string;
}

export interface StrictCorrectionFeedback {
  strict_score: number;
  verdict: string;
  plafond_applique?: string | null;
  coherence_sujet?: SubjectCoherenceCheck;
  erreurs_juridiques?: RedFlagViolation[];
  points_acquis: string[];
  manques_precis: string[];
  axes_reecriture: string[];
  grille_detaillee: {
    critere: string;
    note: string;
    commentaire: string;
  }[];
  mode: 'gemini-strict' | 'moteur-strict-local';
}

export interface AnnaleSubmission {
  id: string;
  annale_id: string;
  annale_title: string;
  file_name: string;
  strict_score: number;
  feedback: StrictCorrectionFeedback;
  created_at: string;
}

export type AppLanguage = 'fr' | 'en' | 'es';
export type AppTheme = 'dark' | 'light';
export type NavTabId = 'courses' | 'annales';

export interface UserPreferences {
  language: AppLanguage;
  theme: AppTheme;
  showAnnalesTab: boolean;
  showCloudBadge: boolean;
  compactMode: boolean;
  tabOrder: NavTabId[];
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  language: 'fr',
  theme: 'dark',
  showAnnalesTab: true,
  showCloudBadge: true,
  compactMode: false,
  tabOrder: ['courses', 'annales'],
};

export interface UserProfile {
  id: string;
  email: string;
  login: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  reminders_enabled: boolean;
  preferences?: UserPreferences;
  last_login_at: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_login: string;
  action: string;
  target_type?: string;
  target_id?: string;
  detail?: string;
  created_at: string;
}
