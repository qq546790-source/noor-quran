---
name: Wrapping a Vite web app as Android via Capacitor in Replit
description: Replit's container has no Android SDK/Gradle; use GitHub Actions to actually compile/sign APK/AAB.
---

Replit's NixOS container cannot compile or sign an Android APK/AAB — there is
no Android SDK/Gradle module available (`listAvailableModules` returns none
for "android"/"gradle"), only a JDK module (`java-graalvm22.3`, useful for
`keytool`). Full scaffolding, config, icon/splash generation, and permission
setup CAN all be done locally via `npx cap add android` +
`npx capacitor-assets generate` — only the actual Gradle build step needs to
happen elsewhere.

**Why:** GitHub-hosted `ubuntu-latest` runners come with the Android SDK
preinstalled, so a GitHub Actions workflow can run `./gradlew assembleDebug`
/ `bundleRelease` without any SDK setup step — this is the practical way to
produce real `.apk`/`.aab` artifacts from a Replit-built Capacitor project.

**How to apply:** For a monorepo artifact with a `BASE_PATH`-driven Vite
config, add a separate `build:mobile` script that forces `BASE_PATH=/` (root-
relative paths) since the Capacitor WebView loads bundled local assets, not
a path-prefixed proxy route. Generate the release keystore once with
`keytool` (JDK module), never commit it, and read signing config in
`build.gradle` from `System.getenv(...)` so CI can inject it via secrets
without a checked-in properties file. Also double check any theme XML
(`styles.xml`) referencing `@color/...` — the default Capacitor Android
template's `styles.xml` references `colorPrimary`/`colorPrimaryDark`/
`colorAccent` but does NOT ship a `colors.xml` defining them, which silently
breaks the Gradle build until you add one.
