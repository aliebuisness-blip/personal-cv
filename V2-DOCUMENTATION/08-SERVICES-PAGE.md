# Phase 08 — Services Page
## Objective
Present capabilities as outcomes.
## Scope and implementation
Keep active services sorted from Supabase. Redesign cards with concrete outcomes and interactive previews; include software development as proposed service content, not a fabricated DB row. Preserve existing service descriptions unless owner approves edits. Link inquiries to Contact; avoid fake pricing.
## Dependencies
Phase 07 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Active rows only, correct order, accessible interactions and error/empty states; CTA works.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
