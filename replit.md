# نور القرآن (Noor Al-Quran)

A premium, full-RTL Arabic Islamic web app offering the complete Quran (Uthmani script), multiple reciters, tafsir, translations, prayer times, qibla direction, adhkar, duas, a tasbih counter, the 99 Names of Allah, hadith, articles, a Ramadan tracker, and zakat/inheritance calculators.

## Run & Operate

- `pnpm --filter @workspace/noor-al-quran run dev` — run the Noor Al-Quran web app
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000; now used for the community/friends feature — accounts, friend requests, and Khatma-plan sharing)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Almost all features are frontend-only with no backend; the exception is the community/friends feature, which uses Clerk auth + the `api-server`/Postgres backend.
- `pnpm --filter @workspace/noor-al-quran run build:mobile` — builds the same web app with root-relative paths for the Android wrapper; `pnpm --filter @workspace/noor-al-quran run cap:sync` also syncs it into `android/`. See `artifacts/noor-al-quran/ANDROID.md` for the full Android build/signing/publish flow (via GitHub Actions, since this Replit container has no Android SDK/Gradle).

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Noor Al-Quran: React + Vite, mostly client-only (no backend/DB) except the community/friends feature
- Data: public free APIs — AlQuran Cloud (`api.alquran.cloud/v1`), AlAdhan (`api.aladhan.com/v1`), quran-tafseer.com, fawazahmed0/hadith-api (jsDelivr CDN, MIT license) for the real Hadith collection
- Personalization/state: browser `localStorage` (bookmarks, notes, reading history, tasbih counts, Ramadan tracker, memorization/Hifz tracker, reading stats, daily verse tracking, custom adhkar + reminders, settings) — no cloud sync for these
- Auth: Clerk (`@clerk/react` + backend session verification in `api-server`), used only for the community/friends feature
- Fonts: Amiri, Noto Naskh Arabic (Quran text), Cairo/Tajawal/IBM Plex Sans Arabic (UI, via Google Fonts)
- PWA: `vite-plugin-pwa` (Workbox `generateSW`) — installable app with offline support; service worker precaches the app shell and runtime-caches the three external APIs plus Google Fonts
- `api-server` (Express 5 + Drizzle/Postgres) now backs the community/friends feature (accounts, friend requests/graph, shared Khatma plans); `mockup-sandbox` remains unused by Noor Al-Quran
- Android: the same web app is wrapped natively via Capacitor (`artifacts/noor-al-quran/capacitor.config.ts`, `android/` project) — app name "SALATI", id `com.salati.noorquran`; built/signed via GitHub Actions (`.github/workflows/android-build.yml`) since Replit's container has no Android SDK/Gradle. See `artifacts/noor-al-quran/ANDROID.md`.

## Where things live

- `artifacts/noor-al-quran/src/pages/` — one file per route (quran-index, quran-reader, search, prayer-times, qibla, adhkar, duas, tasbih, ramadan, khatma, asma-ul-husna, hadith, articles, bookmarks, zakat, inheritance, settings, community, home)
- `artifacts/noor-al-quran/src/lib/storage.ts` — typed localStorage helpers (bookmarksStore, notesStore, historyStore, tasbihStore, ramadanStore, customAdhkarStore, memorizationStore, statsStore) shared across pages
- `artifacts/noor-al-quran/src/hooks/use-settings.ts` — global settings (theme: light/dark/night, language, font size, reciter, translation, tafsir) persisted to localStorage
- `artifacts/noor-al-quran/src/components/layout/AppLayout.tsx` — sidebar (desktop) / bottom nav (mobile) shell
- `artifacts/noor-al-quran/src/App.tsx` — route table (wouter)
- `artifacts/noor-al-quran/src/pages/community.tsx` — friends/community feature (Clerk sign-in gate, friend requests, activity feed) backed by `api-server`
- `artifacts/api-server/src/routes/friends.ts`, `lib/db/src/schema` — friends/community backend routes and schema (Postgres via Drizzle)
- `artifacts/noor-al-quran/src/lib/hadith-api.ts` — real Hadith data client (11 collections mapped to fawazahmed0/hadith-api Arabic editions, fetch/cache, search/section helpers, source attribution)
- `artifacts/noor-al-quran/src/pages/hadith.tsx` — Hadith UI: collection grid, section/chapter browsing, search, favorites, copy/share
- `hadithFavoritesStore` / `dailyHadithStore` in `storage.ts` — Hadith favorites and once-per-day notification state

## Architecture decisions

- Mostly frontend-only by design: Quran/tafsir/prayer-time data comes from free public APIs called directly from the browser, and personalization lives in localStorage. The community/friends feature is the one exception, requiring real accounts, so it uses Clerk auth + the `api-server`/Postgres backend (OpenAPI contract-first, per the `pnpm-workspace` skill).
- Each of the 17 original pages was built by an independent design subagent against a shared contract (`use-settings.ts`, `storage.ts`, `AppLayout.tsx`) to allow parallel development without merge conflicts.
- No emojis anywhere in the UI; softer emerald/muted-gold/navy/white palette ("Soft Sage Garden" light / "Muted Night Garden" dark) with glassmorphism and Islamic geometric patterns, per product requirement. A third "night" theme (warm, low-blue-light palette) was added alongside light/dark in Settings > Appearance.
- Memorization (Hifz) tracker uses a simple spaced-repetition schedule (1/3/7/14/30/60-day review intervals) stored per-ayah in `memorizationStore`.
- Reading stats (streaks/pages/time) are recorded client-side only; there's no automatic instrumentation forcing pages to log activity — pages call `statsStore.recordActivity` where relevant.
- Prayer notifications use the browser Notification API (permission requested from Settings) plus a background hook that polls AlAdhan prayer times; no push service/server involved. Custom adhkar reminders (adhkar.tsx "Custom" tab) reuse the same browser Notification API pattern, polling `customAdhkarStore` reminder times every 60s.
- Voice search (search.tsx) uses the browser Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) — no server-side speech processing.
- Multi-reciter comparison (quran-reader.tsx) and spoken/TTS tafsir both build on existing client-side capabilities: reciter audio comes from AlQuran Cloud editions fetched per-ayah; TTS tafsir uses `window.speechSynthesis` with `ar-SA` on top of the existing tafsir fetch.
- Bookmarks/notes export to PDF (bookmarks.tsx) uses `jspdf` client-side — no server round-trip.
- Custom Khatma plans (khatma.tsx) compute a daily/weekly ayah schedule client-side from a chosen duration and store progress in localStorage; not currently shared through the community backend.
- Hadith section uses real, unedited Arabic text from fawazahmed0/hadith-api (MIT-licensed, jsDelivr-hosted static JSON) — no self-generated or paraphrased hadith text. Covers Bukhari, Muslim, Abu Dawood, Tirmidhi, Nasai, Ibn Majah, Malik, Riyad as-Salihin, Al-Adab Al-Mufrad, Hisn al-Muslim, and 40 Nawawi, with source/collection/hadith-number (and grade metadata where the edition provides it) shown per hadith; editions are fetched once and cached in memory, and also runtime-cached by the PWA service worker for offline reading.
- `useSettings()` uses shared module-level state (not per-component `useState`) so that a change in one component (e.g. Settings page) is immediately reflected everywhere else (e.g. nav labels, theme) without requiring a page reload.

## Product

- Complete Quran reader (Uthmani script) with adjustable font size, multiple reciters (with side-by-side audio comparison across 4 reciters), translations (including side-by-side multi-translation comparison), tafsir (Ibn Kathir, Al-Saadi, Al-Tabari, Al-Qurtubi) with optional text-to-speech playback, and share-verse-as-image
- Advanced Quran search (including voice search), bookmarks, notes, reading history, and PDF export of bookmarks/notes
- Memorization (Hifz) tracker with spaced-repetition review scheduling and a quiz/test mode
- Custom Khatma (Quran completion) planner — pick a duration and get a personalized daily/weekly reading schedule
- Reading stats dashboard (streaks, ayahs read, time spent, recent activity)
- Daily verse, prayer times (with optional browser notifications), qibla compass, Hijri/Gregorian calendar
- Daily random verse reminder modal shown once per day on app open
- Adhkar (morning/evening) plus fully customizable adhkar with per-item reminder times, duas, tasbih counter, 99 Names of Allah, articles
- Complete Hadith collection (real, sourced text — Bukhari, Muslim, Abu Dawood, Tirmidhi, Nasai, Ibn Majah, Malik, Riyad as-Salihin, Al-Adab Al-Mufrad, Hisn al-Muslim, 40 Nawawi) with search, favorites, copy/share, section/chapter browsing, grade metadata, offline caching, and an optional once-daily hadith notification (Settings > Notifications)
- Ramadan tracker, zakat calculator, inheritance calculator
- Community/friends feature: Clerk-based sign-in, friend requests, and activity — the one feature backed by real accounts + Postgres rather than localStorage
- Dark/light/night mode (night = warm, low-blue-light palette for reading in the dark), Arabic/English UI language toggle
- Installable PWA with offline support (app shell + previously-viewed Quran/tafsir content available without a connection); update prompt appears when a new version is deployed

## User preferences

- No emojis anywhere in the UI.
- Softer/lighter emerald palette (not the original saturated emerald/gold/navy); Amiri/Noto Naskh Arabic for Quran text, Cairo/Tajawal/IBM Plex Sans Arabic for UI.

## Gotchas

- This app calls external APIs directly from the browser (no server-side proxy) — expect occasional `ERR_CONNECTION_REFUSED`/timeout noise in console from slow third-party endpoints (AlQuran Cloud, AlAdhan, and especially quran-tafseer.com, which is the flakiest of the three); this is not an app bug. Spoken/TTS tafsir depends on quran-tafseer.com responding, so it can silently show no "listen" button if that API is unreachable.
- Cloud sync/accounts were explicitly deferred for everything except the community/friends feature; all other personalization is local to the browser only.
- Browser notification permission for prayer alerts and custom adhkar reminders must be explicitly granted by the user in Settings/browser prompt; if blocked/denied, notifications silently won't fire (browser-level restriction, not an app bug).
- Voice search requires browser SpeechRecognition support (Chrome-based browsers); unsupported browsers should hide/disable the mic button rather than throwing.
- Hadith source data quality varies by edition: grade metadata (e.g. sahih/hasan) is present on some Arabic editions and sparse/absent on others — this reflects the upstream source, not a bug in the app.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
