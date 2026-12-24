import type { AppLanguage } from './types';

export interface UIStrings {
  navCourses: string;
  navAnnales: string;
  navLogin: string;
  navAdmin: string;
  navSettingsTooltip: string;
  navSignOut: string;
  cloudSynced: string;
  cloudSaving: string;
  cloudHydrating: string;
  cloudLocal: string;
  settingsTitle: string;
  settingsSubtitle: string;
  settingsRestrictedTitle: string;
  settingsRestrictedDesc: string;
  settingsLoginCta: string;
  sectionAccount: string;
  sectionLanguage: string;
  sectionTheme: string;
  sectionInterface: string;
  themeDark: string;
  themeLight: string;
  autoSaveNote: string;
  signOutBtn: string;
  openAdminBtn: string;
}

const DICT: Record<AppLanguage, UIStrings> = {
  fr: {
    navCourses: 'Cours & Tableau de bord',
    navAnnales: 'Annales & Correction stricte',
    navLogin: 'Connexion / Inscription',
    navAdmin: 'Admin',
    navSettingsTooltip: 'Ouvrir les paramètres du compte',
    navSignOut: 'Se déconnecter',
    cloudSynced: '☁️ Synchronisé',
    cloudSaving: '☁️ Sauvegarde…',
    cloudHydrating: '☁️ Chargement…',
    cloudLocal: '⚡ Mode Local',
    settingsTitle: 'Paramètres du compte & de l’interface',
    settingsSubtitle: 'Toutes vos modifications sont sauvegardées automatiquement et synchronisées sur tous vos appareils.',
    settingsRestrictedTitle: 'Accès réservé aux utilisateurs connectés',
    settingsRestrictedDesc: 'Connectez-vous pour accéder à vos paramètres personnels, à la langue, au thème clair/sombre et à la synchronisation automatique.',
    settingsLoginCta: 'Connexion / Inscription',
    sectionAccount: 'Compte utilisateur',
    sectionLanguage: 'Langue de l’application',
    sectionTheme: 'Thème & Apparence',
    sectionInterface: 'Interface & Organisation des onglets',
    themeDark: 'Mode sombre',
    themeLight: 'Mode clair',
    autoSaveNote: 'Sauvegarde automatique active — aucun bouton « Sauvegarder » nécessaire.',
    signOutBtn: 'Se déconnecter',
    openAdminBtn: 'Ouvrir l’espace /admin',
  },
  en: {
    navCourses: 'Courses & Dashboard',
    navAnnales: 'Past Exams & Strict Grading',
    navLogin: 'Sign In / Sign Up',
    navAdmin: 'Admin',
    navSettingsTooltip: 'Open account settings',
    navSignOut: 'Sign out',
    cloudSynced: '☁️ Synced',
    cloudSaving: '☁️ Saving…',
    cloudHydrating: '☁️ Loading…',
    cloudLocal: '⚡ Local Mode',
    settingsTitle: 'Account & Interface Settings',
    settingsSubtitle: 'All changes are saved automatically and synced across your devices.',
    settingsRestrictedTitle: 'Signed-in users only',
    settingsRestrictedDesc: 'Please sign in to access your personal settings, language, light/dark theme, and cloud sync.',
    settingsLoginCta: 'Sign In / Sign Up',
    sectionAccount: 'User Account',
    sectionLanguage: 'Application Language',
    sectionTheme: 'Theme & Appearance',
    sectionInterface: 'Interface & Tab Layout',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    autoSaveNote: 'Auto-save is active — no Save button needed.',
    signOutBtn: 'Sign out',
    openAdminBtn: 'Open /admin panel',
  },
  es: {
    navCourses: 'Cursos y Panel',
    navAnnales: 'Exámenes y Corrección',
    navLogin: 'Iniciar sesión / Registro',
    navAdmin: 'Admin',
    navSettingsTooltip: 'Abrir ajustes de la cuenta',
    navSignOut: 'Cerrar sesión',
    cloudSynced: '☁️ Sincronizado',
    cloudSaving: '☁️ Guardando…',
    cloudHydrating: '☁️ Cargando…',
    cloudLocal: '⚡ Modo Local',
    settingsTitle: 'Ajustes de cuenta e interfaz',
    settingsSubtitle: 'Todos los cambios se guardan automáticamente y se sincronizan en tus dispositivos.',
    settingsRestrictedTitle: 'Solo para usuarios conectados',
    settingsRestrictedDesc: 'Inicia sesión para acceder a tus ajustes personales, idioma, tema claro/oscuro y sincronización en la nube.',
    settingsLoginCta: 'Iniciar sesión / Registro',
    sectionAccount: 'Cuenta de usuario',
    sectionLanguage: 'Idioma de la aplicación',
    sectionTheme: 'Tema y Apariencia',
    sectionInterface: 'Interfaz y organización de pestañas',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    autoSaveNote: 'Guardado automático activo — no hace falta pulsar Guardar.',
    signOutBtn: 'Cerrar sesión',
    openAdminBtn: 'Abrir panel /admin',
  },
};

export function getUIStrings(lang: AppLanguage): UIStrings {
  return DICT[lang] || DICT.fr;
}
