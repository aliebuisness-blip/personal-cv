# Phase 15 — Testing Release
## Objective
Verify V2 and prepare safe release.
## Scope and implementation
Run clean install/build/lint and automated tests where added; browser regression for six routes, auth, CRUD in staging, gallery, mobile, keyboard, reduced motion, missing data and direct refresh. Record baseline versus V2 and unresolved defects. Prepare rollback to prior deployment and migration compatibility. Preview deployment only with owner approval; production merge/deploy requires separate explicit approval.
## Dependencies
Phase 14 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Core tests pass with evidence; no critical defects; rollback plan and release checklist complete; stop at approval gate.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
