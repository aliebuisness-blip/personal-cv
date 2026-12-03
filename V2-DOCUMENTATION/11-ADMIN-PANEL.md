# Phase 11 — Admin Panel
## Objective
Upgrade protected content management and add Software.
## Scope and implementation
Keep /admin/add-project and integrated Add/Manage tabs. Centralize category list including exact Software string; verify DB category constraint before writes. Consolidate duplicate ManageProjects only after checking imports. Preserve add/edit/delete, featured/published toggles, cover/gallery uploads and optional URLs. Add search/filter, edit cover/gallery with previews, upload limits, busy states, explicit deletion confirmation and error feedback. Optional modules: profile, services, CV, social links, ordering, media library and software metadata (version/platform/download/demo/status/release notes/system requirements). Use additive reviewed migrations only if needed; preserve existing records and unknown categories. Do not delete shared storage objects. Enforce server-side RLS for projects/services/profile and storage; UI email check is not authorization.
## Dependencies
Phase 10 gate and master plan; inspect actual source before editing.
## Restrictions
Follow AGENTS.md. No production writes, remote pushes, destructive changes or credential disclosure. Keep existing routes and data compatible. Record any deviation and obtain approval for material scope changes.
## Acceptance criteria and completion gate
Software can be created/edited in isolated test DB; old categories and records preserved; unauthorized writes denied; media and optional links tested; optional scope explicitly tracked.
## Testing and deliverables
Record commands, actual outcomes, files changed, manual checks and any unavailable test environment in PROGRESS.md. Add relevant regression tests where feasible; never substitute a build for functional verification. Update CHANGELOG.md and DECISIONS.md. Mark COMPLETE only when mandatory criteria are verified; otherwise PARTIAL or BLOCKED. Proceed sequentially only after gate passes.
