# PERDIR 2027 — Plateforme PWA de Révision & Cours Audio

[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20RLS-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-24%2F7%20Production-000000?logo=vercel)](https://perdir-tau.vercel.app)

Plateforme complète (web + mobile PWA installable) dédiée à la préparation du **concours de Personnel de Direction (PERDIR) — Admissibilité du 13 janvier 2027**.

- **URL de production (24h/24, 7j/7)** : [https://perdir-tau.vercel.app](https://perdir-tau.vercel.app)
- **Dépôt GitHub** : [https://github.com/kyka09/PERDIR](https://github.com/kyka09/PERDIR)

---

## Fonctionnalités principales

- **Bibliothèque de 25 documents PERDIR** (`cle_usb_cours/` & `public/docs/`) :
  - 22 dossiers thématiques & fiches récapitulatives Noah (climat scolaire, pHARe, santé mentale, gestion de crise, égalité filles-garçons, évaluation des établissements, savoirs fondamentaux 6e, mobilisation des personnels, collèges en progrès, indicateurs de pilotage, tableau des instances).
  - 3 documents complémentaires PERDIR.
  - Téléchargement direct de chaque document depuis n'importe quel appareil.
- **Double parcours audio par cours** :
  - **Audio 1 — Lecture intégrale structurée** (voix neuronale `fr-FR-HenriNeural` ou synthèse vocale intégrée).
  - **Audio 2 — Analyse pédagogique & maîtrise** (voix neuronale `fr-FR-DeniseNeural`) : enjeux, posture du chef d'établissement, références réglementaires et outils de présentation.
  - **Mini-lecteur audio persistant** (`MiniPlayer.tsx`) avec vitesse `0.75x → 2x`, reprise exacte au timestamp, synchronisation multi-appareils et **notes horodatées cliquables** (`02:45`).
- **Fiches « Développement construit »** : problématique, plan détaillé en 3 parties, vocabulaire clé, références juridiques (Code de l'éducation) et mise en situation.
- **Quiz de 30 questions par module** (`QuizModal.tsx`) : QCM chronométré, score sauvegardé et validation du statut `À écouter → En cours → Maîtrisé`.
- **Annales & Correction stricte de copies (`/annales`)** : dépôt de copie, analyse rigoureuse sur 20 avec barème officiel, points forts, lacunes réglementaires et axes d'amélioration.
- **Répétition espacée automatique (J+1, J+3, J+7)** : triggers PostgreSQL dans Supabase + workflow GitHub Actions (`.github/workflows/reminders.yml`) appelant `/api/cron/reminders`.
- **Espace Administration protégé (`/admin`)** : gestion des utilisateurs, suivi de progression, journal d'activité et synchronisation du catalogue (`/api/admin/seed`).
- **PWA installable hors-ligne** : `manifest.json`, Service Worker (`public/sw.js`) et icônes `192×192` / `512×512`.

---

## Architecture du projet

```text
.
├── .github/workflows/
│   └── reminders.yml             # Cron quotidien des rappels e-mail J+1 / J+3 / J+7
├── cle_usb_cours/                # 25 documents sources (PDF / DOCX)
├── public/
│   ├── docs/                     # Documents téléchargeables directement via HTTPS
│   ├── icons/                    # Icônes PWA (192px & 512px)
│   ├── manifest.json             # Manifeste PWA
│   └── sw.js                     # Service Worker (cache offline)
├── scripts/
│   ├── generate_content.py       # Pipeline Python Edge-TTS (Audio 1/2) + Fiches + Quiz 30Q
│   └── requirements.txt          # Dépendances Python
├── src/
│   ├── app/
│   │   ├── page.tsx              # Tableau de bord principal & bibliothèque de cours
│   │   ├── cours/[id]/page.tsx   # Lecteur Audio 1/2, Fiche, Notes horodatées & Quiz 30Q
│   │   ├── annales/page.tsx      # Annales PERDIR & correction stricte de copies
│   │   ├── auth/page.tsx         # Connexion / Inscription Supabase Auth
│   │   ├── admin/page.tsx        # Panneau d'administration (rôle admin uniquement)
│   │   └── api/
│   │       ├── annales/correct/  # API de correction stricte
│   │       ├── cron/reminders/   # API d'envoi des rappels J+1/J+3/J+7
│   │       └── admin/seed/       # Initialisation sécurisée du catalogue & admin
│   ├── components/               # MiniPlayer, QuizModal, Navigation, etc.
│   ├── context/                  # Contexte Audio & Session utilisateur
│   ├── data/                     # Catalogue initial des cours & annales
│   └── lib/                      # Client Supabase, helpers auth & utilitaires
├── supabase/
│   └── schema.sql                # Schéma complet (8 tables, triggers, RLS strictes, Storage)
├── next.config.mjs               # Redirection /index.html → / & en-têtes PWA
├── .env.example                  # Modèle de variables d'environnement
└── package.json
```

---

## Base de données Supabase (déjà configurée)

Le schéma complet (`supabase/schema.sql`) est déployé sur le projet Supabase **PERDIR** :

- **8 tables** : `profiles`, `courses`, `user_course_progress`, `timestamped_notes`, `annales`, `annale_submissions`, `email_reminders`, `activity_logs`.
- **Sécurité RLS stricte** : chaque utilisateur accède uniquement à ses propres progressions, notes, copies et rappels ; la gestion globale est réservée au rôle `admin` via `public.is_admin()`.
- **Triggers automatiques** : création de profil à l'inscription (`handle_new_user`) et planification automatique des rappels J+1 / J+3 / J+7 (`schedule_spaced_reminders`).
- **3 buckets Storage** : `course-audios` (public), `course-documents` (public), `annale-submissions` (privé).

---

## Variables d'environnement

Copiez `.env.example` vers `.env.local` en local (ne jamais commiter `.env.local`). Sur **Vercel**, les variables publiques Supabase sont déjà configurées :

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique `anon` Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publishable Supabase |
| `NEXT_PUBLIC_APP_URL` | URL publique Vercel (`https://perdir-tau.vercel.app`) |
| `SUPABASE_SERVICE_ROLE_KEY` | *(Optionnel — serveur uniquement)* Pour `/api/admin/seed` et `/api/cron/reminders` |
| `ADMIN_INITIAL_PASSWORD` | *(Optionnel — serveur uniquement)* Mot de passe initial du compte admin |
| `GEMINI_API_KEY` | *(Optionnel — serveur uniquement)* Correction IA avancée des annales |
| `RESEND_API_KEY` | *(Optionnel — serveur uniquement)* Envoi des e-mails de rappel J+1/J+3/J+7 |
| `CRON_SECRET` | *(Optionnel — serveur uniquement)* Jeton secret partagé avec GitHub Actions |

---

## Installation & Lancement en local

```bash
npm install
npm run typecheck
npm run build
npm run start
```

### Générer les fichiers MP3 haute qualité (Edge-TTS)

```bash
pip install -r scripts/requirements.txt
python scripts/generate_content.py --source cle_usb_cours
```

---

## Déploiement continu (GitHub → Vercel)

Chaque push sur la branche `main` de [`kyka09/PERDIR`](https://github.com/kyka09/PERDIR) déclenche automatiquement un déploiement de production sur **Vercel** (`https://perdir-tau.vercel.app`) avec redirection permanente `/index.html` → `/`.
