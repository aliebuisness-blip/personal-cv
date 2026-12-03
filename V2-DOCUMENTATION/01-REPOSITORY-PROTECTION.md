# Phase 01 — Repository Protection
## Objective
Protect V1 and establish reversible V2 workflow.
## Scope and implementation
Check git status, branch, remotes and production branch; preserve uncommitted work. Create portfolio-v2 if absent; record baseline commit. Inspect ignored/tracked env filenames without values. Establish isolated test data and backup plan for database/storage; do not download personal data unnecessarily.
## Dependencies
Existing checkout and owner authorization.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Branch verified; baseline and rollback steps recorded; no production writes or pushes; secret exposure risks documented.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
