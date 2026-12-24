# Guide de build Android (.apk) — PrepPerdir

Ce guide décrit **étape par étape** la génération de l'APK Android (`app-debug.apk`) de **PrepPerdir** (identifiant `fr.prepperdir.app`) à la fois **en local** et **automatiquement via GitHub Actions** (recommandé si vous n'avez pas Android Studio installé).

---

## Architecture retenue (Next.js 15 + Capacitor)

L'application utilise **Next.js 15 App Router** avec des routes API serveur (`/api/annales/correct`, `/api/admin/seed`, `/api/cron/reminders`) hébergées en HTTPS sur **`https://perdirconcour.vercel.app`**.

- Un export statique pur (`output: 'export'`) casserait les routes API serveur.
- `capacitor.config.ts` est donc configuré avec :
  - `appId`: `fr.prepperdir.app`
  - `appName`: `PrepPerdir`
  - `server.url`: `https://perdirconcour.vercel.app`
  - `server.androidScheme`: `'https'` (`cleartext: false`)
  - `webDir`: `capacitor-www` (page de secours hors-ligne sobre avec bouton de reconnexion)
- Les plugins natifs Capacitor (`@capacitor/preferences`, `@capacitor/app`, `@capacitor/status-bar`, `@capacitor/keyboard`, `@capacitor/splash-screen`) fonctionnent directement dans la WebView Android.

---

## Option A (Recommandée sans Android Studio) — Build automatique GitHub Actions

Le workflow `.github/workflows/build-apk.yml` compile l'APK dans le cloud (Ubuntu + Node 22 + JDK 21 + Android SDK) :

1. Ouvrez votre dépôt GitHub **`kyka09/PERDIR`** → onglet **Actions**.
2. Cliquez sur le workflow **Build PrepPerdir Android APK** → **Run workflow** (ou poussez une modification sur `main`).
3. À la fin du job (~3 min), descendez dans la section **Artifacts** et téléchargez **`PrepPerdir-android-debug-apk.zip`**.
4. Décompressez l'archive : elle contient directement **`app-debug.apk`**.

---

## Option B — Build local sur PC (Windows / macOS / Linux)

### 1. Prérequis exacts
- **Node.js** : `v22.x` LTS (vérifier avec `node -v`)
- **JDK** : **Eclipse Temurin JDK 21** (ou JDK 17 minimum)
- **Android Studio** ou **Android Command Line Tools** (Android SDK Platform 34/35 + Build-Tools)
- **Variables d'environnement** :
  - Windows (PowerShell) :
    ```powershell
    [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-21", "User")
    [Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
    ```
  - macOS / Linux (`~/.bashrc` ou `~/.zshrc`) :
    ```bash
    export JAVA_HOME=$(/usr/libexec/java_home -v 21)
    export ANDROID_HOME="$HOME/Library/Android/sdk"
    export PATH="$ANDROID_HOME/platform-tools:$PATH"
    ```

### 2. Commandes exactes de compilation
```bash
npm install
npm run build
npx cap add android   # uniquement la première fois si android/ n'existe pas
npx cap sync android
cd android
./gradlew assembleDebug
```
*(Sur Windows PowerShell, utilisez `.\gradlew.bat assembleDebug`.)*

### 3. Chemin exact de sortie de l'APK
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Installation sur un smartphone Android

1. Transférez `app-debug.apk` sur votre téléphone (USB, Drive, e-mail ou téléchargement direct depuis GitHub Actions).
2. Ouvrez le fichier depuis l'application **Fichiers** de votre téléphone.
3. Si Android affiche un avertissement de sécurité :
   - Appuyez sur **Paramètres** → activez **Autoriser depuis cette source** (installation d'applications inconnues pour votre gestionnaire de fichiers / navigateur).
4. Revenez en arrière et appuyez sur **Installer**, puis **Ouvrir**.

### Résolution des erreurs fréquentes
- **« Application non installée » / conflit de signature** : désinstallez toute ancienne version de `PrepPerdir` (`fr.prepperdir.app`) avant d'installer le nouvel APK (les signatures debug changent d'une machine / d'un runner CI à l'autre).
- **Erreur `JAVA_HOME is not set` ou version Java incompatible** : vérifiez `java -version` (JDK 21 requis par Gradle 8+).
- **Clavier masque un bouton** : `android:windowSoftInputMode="adjustResize"` et `@capacitor/keyboard` sont déjà configurés ; vérifiez que `npx cap sync android` a bien été exécuté après toute mise à jour.

---

## Plan de tests manuels sur smartphone Android

1. **Session persistante (« Rester connecté »)** : cochez *« Rester connecté sur cet appareil »*, connectez-vous, puis **forcez l'arrêt** de l'app dans *Paramètres Android → Applications → PrepPerdir → Forcer l'arrêt*. Relancez : vous arrivez directement sur le tableau de bord connecté, sans flash de la page de login.
2. **Redémarrage du téléphone** : redémarrez complètement le smartphone, ouvrez PrepPerdir → la session est toujours active (stockage natif `SharedPreferences` via `@capacitor/preferences`).
3. **Mode avion / perte de réseau** : activez le mode avion, ouvrez PrepPerdir → l'utilisateur n'est **pas** déconnecté. Sur `/annales`, saisissez un texte, attendez 3 secondes (badge *Brouillon sauvegardé*), tentez l'envoi → l'erreur réseau propose **« Réessayer sans perdre mon texte »** et le texte reste intact.
4. **Bouton / geste Retour Android** : ouvrez une modale Quiz puis faites Retour → la modale se ferme ; sur une sous-page (`/cours/...`, `/parametres`) → retour à la page précédente ; sur `/` → double appui requis avec toast de confirmation.
5. **Rotation d'écran & clavier** : tournez le téléphone en paysage et ouvrez le clavier dans `/annales` → le champ et le bouton *Soumettre* restent visibles, le mini-lecteur s'efface automatiquement pendant la frappe.
6. **Déconnexion propre** : dans `/parametres`, cliquez sur *Se déconnecter* → confirmez → toutes les clés de session sont effacées et la barre affiche immédiatement *Connexion / Inscription*.
