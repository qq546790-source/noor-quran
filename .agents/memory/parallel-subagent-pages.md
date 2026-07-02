---
name: Parallel subagent builds for multi-page frontend apps
description: How to split a large multi-page frontend build across parallel design subagents without merge conflicts.
---

When a frontend-only app needs many independent pages (e.g. 15+ routes), build shared contracts first (theme/CSS variables, a settings hook, a typed localStorage/storage layer, and the app shell/layout with nav), then run several design subagents in parallel, each instructed to only add new page files and never touch the shared contract files (App.tsx, index.css, layout, settings hook, storage lib).

**Why:** This avoided merge conflicts across 17 pages built by 3 parallel subagents — each page imported the same settings/storage contracts but subagents never collided on shared files. Routing/wiring into App.tsx was then done by the main agent in one pass after all subagents finished.

**How to apply:** Write the shared contract files yourself first. Give each subagent a short list of page files to create and explicitly forbid editing shared/contract files. After all subagents finish, wire routes centrally and typecheck once.
