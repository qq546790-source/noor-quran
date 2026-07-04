---
name: vite-plugin-pwa build failure with workbox-window
description: Rollup fails to resolve workbox-window when using virtual:pwa-register/react unless it's an explicit devDependency
---

When adding `vite-plugin-pwa` with the React auto-update prompt pattern (importing `useRegisterSW` from `virtual:pwa-register/react`), the production build can fail with:

```
Rollup failed to resolve import "workbox-window" from "virtual:pwa-register/react"
```

**Why:** `vite-plugin-pwa` depends on `workbox-window` internally for the register-SW virtual module, but does not always pull it in transitively in a way Rollup can resolve at build time in a pnpm workspace.

**How to apply:** When wiring up `vite-plugin-pwa` with the React hook (`virtual:pwa-register/react`), add `workbox-window` as an explicit devDependency in the same package, not just `vite-plugin-pwa`. Re-run a production build (not just typecheck) to confirm — this failure only surfaces at build time, not in dev mode or typecheck.
