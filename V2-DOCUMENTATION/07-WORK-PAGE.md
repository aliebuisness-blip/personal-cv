# Phase 07 — Work Page
## Objective
Make projects the centerpiece.
## Scope and implementation
Preserve category grouping and horizontal carousels with orange hover arrows, touch scrolling and keyboard controls. Add Software grouping, optional category filters, accessible modal with focus trap/return, Escape, gallery counter, arrows and swipe. Deduplicate images; handle zero/one image. Validate external http(s) URLs and omit absent links. Show optional software metadata only when available.
## Dependencies
Phase 06 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Published only; all categories including Software render; gallery controls work; no page overflow; missing links/media safe.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
