# Phase 05 — Design System
## Objective
Build reusable responsive foundations.
## Scope and implementation
Extract scoped CSS tokens and components for layout, buttons, cards, badges, inputs, dialogs, skeletons, navigation and footer. Use semantic HTML, visible focus, skip link and reduced motion. Replace global overflow masking with actual layout fixes. Keep current data contracts.
## Dependencies
Phase 04 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Components render at 320–1440px; keyboard and contrast checks; build passes.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
