# نور القرآن (Noor Al-Quran)

A premium, full-RTL Arabic Islamic web app offering the complete Quran (Uthmani script), multiple reciters, tafsir, translations, prayer times, qibla direction, adhkar, duas, a tasbih counter, the 99 Names of Allah, hadith, articles, a Ramadan tracker, and zakat/inheritance calculators.

## Run & Operate

- `pnpm --filter @workspace/noor-al-quran run dev` — run the Noor Al-Quran web app
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000, currently unused by Noor Al-Quran)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- No database or OpenAPI backend is used by Noor Al-Quran — it is a frontend-only app.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Noor Al-Quran: React + Vite (client-only, no backend/DB)
- Data: public free APIs — AlQuran Cloud (`api.alquran.cloud/v1`), AlAdhan (`api.aladhan.com/v1`), quran-tafseer.com
- Personalization/state: browser `localStorage` (bookmarks, notes, reading history, tasbih counts, Ramadan tracker, memorization/Hifz tracker, reading stats, daily verse tracking, settings) — no accounts/cloud sync yet
- Fonts: Amiri, Noto Naskh Arabic (Quran text), Almarai (UI)
- PWA: `vite-plugin-pwa` (Workbox `generateSW`) — installable app with offline support; service worker precaches the app shell and runtime-caches the three external APIs plus Google Fonts
- Other packages: `api-server` (Express 5 + Drizzle/Postgres) and `mockup-sandbox` exist in the workspace but are not used by Noor Al-Quran

## Where things live

- `artifacts/noor-al-quran/src/pages/` — one file per route (quran-index, quran-reader, search, prayer-times, qibla, adhkar, duas, tasbih, ramadan, asma-ul-husna, hadith, articles, bookmarks, zakat, inheritance, settings, home)
- `artifacts/noor-al-quran/src/lib/storage.ts` — typed localStorage helpers (bookmarksStore, notesStore, historyStore, tasbihStore, ramadanStore) shared across pages
- `artifacts/noor-al-quran/src/hooks/use-settings.ts` — global settings (theme, language, font size, reciter, translation, tafsir) persisted to localStorage
- `artifacts/noor-al-quran/src/components/layout/AppLayout.tsx` — sidebar (desktop) / bottom nav (mobile) shell
- `artifacts/noor-al-quran/src/App.tsx` — route table (wouter)

## Architecture decisions

- Frontend-only by design: no backend, OpenAPI spec, or database is used for this app — all Quran/tafsir/prayer-time data comes from free public APIs called directly from the browser, and all personalization lives in localStorage.
- Each of the 17 pages was built by an independent design subagent against a shared contract (`use-settings.ts`, `storage.ts`, `AppLayout.tsx`) to allow parallel development without merge conflicts.
- No emojis anywhere in the UI; softer emerald/muted-gold/navy/white palette ("Soft Sage Garden" light / "Muted Night Garden" dark) with glassmorphism and Islamic geometric patterns, per product requirement.
- Memorization (Hifz) tracker uses a simple spaced-repetition schedule (1/3/7/14/30/60-day review intervals) stored per-ayah in `memorizationStore`.
- Reading stats (streaks/pages/time) are recorded client-side only; there's no automatic instrumentation forcing pages to log activity — pages call `statsStore.recordActivity` where relevant.
- Prayer notifications use the browser Notification API (permission requested from Settings) plus a background hook that polls AlAdhan prayer times; no push service/server involved.

## Product

- Complete Quran reader (Uthmani script) with adjustable font size, multiple reciters, translations (including side-by-side multi-translation comparison), tafsir (Ibn Kathir, Al-Saadi, Al-Tabari, Al-Qurtubi), and share-verse-as-image
- Advanced Quran search, bookmarks, notes, and reading history
- Memorization (Hifz) tracker with spaced-repetition review scheduling and a quiz/test mode
- Reading stats dashboard (streaks, ayahs read, time spent, recent activity)
- Daily verse, prayer times (with optional browser notifications), qibla compass, Hijri/Gregorian calendar
- Daily random verse reminder modal shown once per day on app open
- Adhkar (morning/evening), duas, tasbih counter, 99 Names of Allah, hadith collection, articles
- Ramadan tracker, zakat calculator, inheritance calculator
- Dark/light mode, Arabic/English UI language toggle
- Installable PWA with offline support (app shell + previously-viewed Quran/tafsir content available without a connection); update prompt appears when a new version is deployed

## User preferences

- No emojis anywhere in the UI.
- Softer/lighter emerald palette (not the original saturated emerald/gold/navy); Amiri/Noto Naskh Arabic for Quran text, Almarai for UI (replaces earlier Cairo).

## Gotchas

- This app calls external APIs directly from the browser (no server-side proxy) — expect occasional `ERR_CONNECTION_REFUSED`/timeout noise in console from slow third-party endpoints; this is not an app bug.
- Cloud sync/accounts were explicitly deferred; all personalization is local to the browser only.
- Browser notification permission for prayer alerts must be explicitly granted by the user in Settings; if blocked/denied, notifications silently won't fire (browser-level restriction, not an app bug).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
