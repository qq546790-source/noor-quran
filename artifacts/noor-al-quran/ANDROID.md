# SALATI (نور القرآن) — Android App

The existing web app is wrapped as a native Android app using [Capacitor](https://capacitorjs.com/),
with **no changes to any existing feature, page, or design**. The native project
lives in `android/` and loads a root-relative production build of the same
React app (`dist/mobile`).

Replit's workspace container has no Android SDK/Gradle, so the actual `.apk`/
`.aab` compilation happens in GitHub Actions (`.github/workflows/android-build.yml`),
which runs automatically on every push to `main` that touches this app, and can
also be triggered manually from the Actions tab ("Run workflow").

## What's already configured

- **App name**: SALATI
- **Application ID**: `com.salati.noorquran`
- **Adaptive icon + splash screen**: generated from the app's existing emerald
  branding (`assets/icon.png`, `assets/splash.png` — regenerate with
  `npx capacitor-assets generate --android` if the source logo changes)
- **Permissions** (`android/app/src/main/AndroidManifest.xml`):
  `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_FINE_LOCATION`,
  `ACCESS_COARSE_LOCATION` (prayer times / qibla), `POST_NOTIFICATIONS`,
  `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `WAKE_LOCK`
- **Offline support**: the production build is bundled directly into the APK
  (`android/app/src/main/assets/public`), so the full app shell works offline
  out of the box — the same PWA service worker/runtime caching used on the web
  also applies inside the WebView for previously-fetched Quran/tafsir/hadith
  content.

## One-time setup: release signing key

A release keystore has already been generated for you and is **not committed
to git** (Play Store signing keys must never be public). You'll find it at:

```
.local/android-keystore/salati-release.keystore        (the keystore file)
.local/android-keystore/salati-release.keystore.base64 (base64-encoded, for GitHub secrets)
.local/android-keystore/credentials.txt                 (password + alias)
```

**Back these up somewhere safe outside Replit right now (e.g. a password
manager).** If you lose this keystore, you can never publish an update to the
same Google Play listing again — Google would treat it as a different app.

### Add the GitHub Actions secrets

In your GitHub repo: **Settings → Secrets and variables → Actions → New
repository secret**, add:

| Secret name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | contents of `.local/android-keystore/salati-release.keystore.base64` |
| `ANDROID_KEYSTORE_PASSWORD` | `KEYSTORE_PASSWORD` from `credentials.txt` |
| `ANDROID_KEY_ALIAS` | `salati` |
| `ANDROID_KEY_PASSWORD` | `KEY_PASSWORD` from `credentials.txt` (same value as the keystore password) |

Once these 4 secrets are set, every push to `main` (or a manual "Run workflow")
will produce:

- **`salati-debug-apk`** — unsigned debug APK, ready to sideload for testing
- **`salati-release-aab`** — signed release `.aab`, ready to upload to Google
  Play Console

Both are attached as downloadable build artifacts on the workflow run page
(Actions tab → the run → "Artifacts" at the bottom).

If the secrets are not yet set, the workflow still runs and still produces the
debug APK — it just skips the signed AAB step with a warning.

## Building locally (optional)

If you'd rather build on your own machine (e.g. with Android Studio):

```bash
cd artifacts/noor-al-quran
pnpm install
pnpm run build:mobile      # builds the web app with root-relative paths
npx cap sync android       # copies the build into the native project
cd android
./gradlew assembleDebug    # -> app/build/outputs/apk/debug/app-debug.apk

# for a signed release build, set these env vars first:
export RELEASE_KEYSTORE_PATH=/absolute/path/to/salati-release.keystore
export RELEASE_KEYSTORE_PASSWORD=...
export RELEASE_KEY_ALIAS=salati
export RELEASE_KEY_PASSWORD=...
./gradlew bundleRelease     # -> app/build/outputs/bundle/release/app-release.aab
```

Opening `android/` directly in Android Studio also works for running on an
emulator/device and for using its built-in "Generate Signed Bundle" wizard
instead of environment variables.

## Publishing to Google Play

1. Create an app listing in [Google Play Console](https://play.google.com/console).
2. Upload the `app-release.aab` from the workflow artifacts (or from
   `android/app/build/outputs/bundle/release/`) to a new release.
3. Fill in the store listing (uses the same "SALATI / نور القرآن" branding,
   icon, and description already in the app).
4. Submit for review.

## Known platform limitations (not bugs)

- **Browser Notification API** (used on web for prayer alerts and custom
  adhkar reminders) is not supported inside an Android WebView the same way
  it is in a real browser. Foreground use of the app is unaffected; background
  push-style notifications would require adding a native plugin
  (`@capacitor/local-notifications` or push notifications) as a follow-up —
  intentionally not done here to keep every existing feature/behavior
  unchanged, per your request.
- **Geolocation** (prayer times/qibla) works via the standard WebView
  permission prompt, backed by the `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION`
  permissions already declared in the manifest.
- Version bumps: increment `versionCode`/`versionName` in
  `android/app/build.gradle` before each new Play Store release.
