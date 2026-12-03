# Phase 13 — Mobile Optimization
## Objective
Verify every public route and admin usability.
## Scope and implementation
Test 320, 375, 390, 430, 768, 1024 and 1440 CSS px, portrait/landscape. Check navbar drawer, hero, cards, gallery, floating socials, forms, long text, keyboard and safe-area insets. Use actual responsive layouts not overflow-x hidden to conceal defects. Keep touch targets around 44px.
## Dependencies
Phase 12 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
No unintended horizontal overflow, clipping or overlaps; all controls reachable; screenshot/test matrix recorded.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
