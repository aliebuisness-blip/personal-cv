# Phase 10 — Contact Page
## Objective
Make contacting the owner effortless.
## Scope and implementation
Use profile_settings fields; remove fake fallback addresses and social URLs. Keep original-color floating Instagram, LinkedIn, WhatsApp and X icons with separated positions and reduced-motion/static fallback. Provide copy email, mailto and verified links. Optional inquiry form requires actual delivery backend, validation, spam controls and privacy disclosure; otherwise use honest mailto flow.
## Dependencies
Phase 09 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
No overlapping icons at 320px; valid links only; copy works or fallback; no fake submission success.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
