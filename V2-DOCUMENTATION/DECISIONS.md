# Decisions
Record date, phase, decision, alternatives, rationale, approval and impact.
Initial proposals: dark orange cinematic identity; reuse Framer Motion; optional modules gated by schema and owner approval. No live schema verified.

2026-12-02 · 01 · V1 baseline and rollback
Both local main and portfolio-v2 started at 22c1d2c10a4baec9d4a47c3b86b6a504ef3c8eae; origin's default ref is main. Vercel's production branch setting is unverified. Keep the owner-staged documentation intact. To inspect V1 independently use a detached worktree at this SHA. If a future approved deployment regresses, restore the previous known-good Vercel deployment. Before any future DB change, owner must verify a restorable database backup plus a matching inventory and independent backup of storage objects. No backups containing personal records were copied. Use local synthetic records and loopback endpoints for tests. Existing tracked production configuration contains an anon JWT and public client settings; row and storage policies still require independent verification.

Phase 02 · Preserve opaque IDs and legacy categories. Verify production schema later against owner-approved metadata. Use isolated PostgreSQL for RLS and a loopback server for browser tests.

Phase 03 · Use real portrait, editorial masthead, restrained orange and local font fallbacks. Avoid external font requests.

Phase 04 · Use native dialog and disclosures, inline retry actions and one main landmark per page. Keep existing route paths.

Phase 05 · Use shared primitives, abortable independent data reads, dialog focus return, shell-owned main and local CSS. Remove global horizontal clipping from legacy routes.

Checkpoint review · Resume from the existing local work on portfolio-v2. ECC 2.2.3 includes Codex explorer, reviewer and docs-researcher profiles. Its repo-scan skill is an external installer pointer, so repository inspection used Git and ripgrep. Native Codex tasks handled architecture, security and browser verification. Keep the staged documents in place.

Phase 06 · Retain each resource independently and use the real local portrait and reduced-motion-aware entrance. Featured cards target a published project ID on Work.

Phase 07 · Use a query parameter for project detail, resolve it only from published rows, and retain unknown category strings and gallery thumbnails.

Phase 08 · Keep software development in the proposed project types. Catalog descriptions come from active database rows.

Phase 09 · Use the existing three workflow stages for the timeline. The baseline supplies no education credentials.

Phase 10 · Use owner-configured channels, direct mail and manual selection when clipboard access fails. Keep the original inquiry questions.

Phase 11 · The integrated manager and shared project editor preserve server IDs and unknown categories. Use an admin claim controlled by the server for the candidate RLS policies. Optional profile, service, CV, ordering, library and software-metadata editors deferred. Hosted grants, bucket rules, owner claim and category schema need independent verification before rollout.

Phase 12 · Use the installed Framer Motion mini entry for a 160 ms route reveal. Limit the pointer spotlight and 3 px magnetic movement to the desktop contact action. Defer the optional palette and 3D.

Phase 13 · Use text wrapping and shrinkable grid tracks for owner-supplied text. Keep short landscape menus independently scrollable.

Phase 14 · Read-only HEAD of the apex followed the existing redirect to www with HTTP 200. Use that canonical host everywhere. Untrack production config locally and preserve its file. Use per-route HTML for initial metadata, lazy route imports and matching Vercel/preview rewrites.

Phase 15 · Stop at local readiness. Preserve the staged owner plan and working tree. Hosted schema, grants, admin identity and bucket configuration need staging verification and separate approval before live changes or deployment.
