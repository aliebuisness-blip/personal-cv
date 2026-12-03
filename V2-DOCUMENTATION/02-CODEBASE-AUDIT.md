# Phase 02 — Codebase Audit
## Objective
Verify actual checkout against snapshot.
## Scope and implementation
Map routes, imports, CSS, data reads/writes, dependencies and duplicated components. Inspect AddProject and unused ManageProjects. Run npm ci if needed, npm run build and npm run lint; record exact failures. Inspect available schema/policies read-only if authorized; otherwise mark unknown. Create V2-AUDIT.md with field contracts and baseline screenshots if browser available.
## Dependencies
Phase 01 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Baseline commands and results recorded; schema assumptions labeled; blockers and migration plan identified.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
