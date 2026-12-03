# Phase 14 — Security Seo Performance
## Objective
Harden application and optimize delivery.
## Scope and implementation
Verify RLS for anon/non-admin/admin and storage operations on isolated environment. Inspect tracked env file without exposing values; remove exception and plan history remediation if sensitive credentials found; owner approves rotation. Never ship service-role keys. Validate links and uploads. Add SPA fallback configuration if needed, per-route titles/descriptions, canonical consistent with actual domain redirect, sitemap/robots excluding admin (not security). Optimize images, lazy-load routes and below-fold media, measure bundle and Lighthouse where available.
## Dependencies
Phase 13 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Security evidence or explicit blocker; no secrets in bundle; deep links work in preview; performance baseline comparison and SEO checks recorded.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
