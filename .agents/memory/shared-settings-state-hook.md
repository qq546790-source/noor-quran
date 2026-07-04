---
name: Shared settings state hook
description: Why a global settings/preferences hook must use shared module state, not per-component useState
---

A `useSettings()`-style hook that reads persisted preferences (theme, language, notification toggles, etc.) must keep its state in a module-level singleton (or React context), with all hook instances subscribing to the same value and re-rendering on change.

**Why:** If each component calls `useState(() => loadFromStorage())` independently, every mount gets its own isolated copy. Calling `updateSettings()` from one component (e.g. a Settings page) persists to storage and updates only that component's local state — sibling components (e.g. a persistent nav/layout shell) keep rendering stale values until a full page reload, even though storage itself is correct. This showed up as language/theme changes not propagating live to the app's navigation.

**How to apply:** Implement the hook with a module-level `let sharedState` + a `Set` of setState listeners; `updateSettings()` mutates the shared value, persists it, and notifies every subscriber. Each hook call still returns local `useState` for render-triggering, but seeded from and kept in sync with the shared value via subscribe/unsubscribe in `useEffect`. Equivalent to a hand-rolled external store — reach for `useSyncExternalStore` or a context provider if the pattern needs to grow further.
