# Phase 12 — Advanced Interactions
## Objective
Add premium motion without compromising usability.
## Scope and implementation
Use existing Framer Motion for route transitions, reveal, spotlight and magnetic hover on pointer devices. Optional Ctrl+K command palette with accessible dialog and shortcut; optional 3D only after profiling and fallback. Avoid scroll hijacking, perpetual heavy effects and pointer-only actions. Respect prefers-reduced-motion and touch.
## Dependencies
Phase 11 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Navigation and scrolling remain functional with motion off; no focus loss or layout shifts; optional effects measured and documented.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
