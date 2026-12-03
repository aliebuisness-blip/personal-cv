# Changelog
Local implementation history for the Portfolio V2 branch.
Phase 01 · Recorded branch, rollback, fixture and backup decisions in DECISIONS and PROGRESS. Verified staged paths and env file tracking without emitting values. No remote or database operations.

Phase 02 · Mapped source, media, duplicate CRUD and migrations in V2-AUDIT.md. Captured 18 route/size pairs; investigated initial install advisories including cross-spawn and React Router. Advisory remediation tracked for Phase 14.

Phase 03 · Added VISUAL-IDENTITY.md. Verified primary, secondary and accent contrast ratios using sRGB luminance.

Phase 04 · Added annotated text wireframes, focus behavior, data states, mobile ordering and admin journeys; checked all six paths against App.jsx.

Phase 05 · Rebuilt App.jsx, App.css and index.css; added components/UI.jsx, ui.css and lib helpers, plus browser foundation tests. Keyboard, dialog, retry, 18.1:1 heading and 7.58:1 action contrast checks passed.

Checkpoint review · Added SECURITY-AUDIT.md with the reproducible baseline, fixed-version boundaries and synthetic database testing options.

Phase 06 · Verified Home.jsx, home.css and tests/browser/home.mjs. Reduced-motion correction in index.css also passed the seven-width foundation suite. Loopback Home suite passed twice at 320 and 1440 px, including CV, contact action, filters, independent failures/retry and empty profile. Lint/build passed.

Phase 07 · Rebuilt WorkPage.jsx with work.css, added tests/browser/work.mjs and two browser captures. No schema change. Work loopback suite passed at 320/768/1440 px. Verified nine groups, rail keyboard and scroll arrows, gallery swipe, focus return, history, retry and missing media. Lint/build passed.

Phase 08 · Finished the existing Services.jsx and services.css. The targeted browser suite passed. Navigating away during the old Contact fetch logged a cancellation, tracked for Phase 10. No migration.

Phase 09 · Reworked About.jsx and about.css around the existing biography, focus areas, pillars, snapshot and bundled portrait. Added targeted keyboard and layout checks.

Phase 10 · Replaced Contact.jsx and added contact.css and a loopback browser test. Removed sample destinations and the legacy fetch that logged cancellation. No external messages or schema changes.

Phase 11 · Replaced duplicate admin forms, added search, filters, media editing/previews, limits, busy/error states and affected-row confirmation. Added review-only policy SQL and PGlite dev dependency. Browser suite passed sign-in, denial, restoration, Software CRUD and failed-save retry, retained legacy data and storage objects.

Phase 12 · Added motion.js and masthead styles. The targeted browser suite confirmed zero route animations with reduced motion and functional keyboard navigation in both modes.

Phase 13 · Responsive testing exposed unbroken Home text and a long Work category expanding the viewport. Corrected both and constrained compact navigation height. Reviewed About and Contact mobile captures. No migration.

Phase 14 · Updated the lockfile within declared ranges, ignored production env, added sitemap/robots and per-route heads. Tested route delivery in release-preview.mjs and recorded delivered JS by route. Database evidence remains specific to the isolated policy set.

Phase 15 · Added the reproducible regression entry point and release/rollback checklist. Final regression covers legacy nullable flags and an interrupted insert response that committed once. Previous phase captures preserved. No commit, push, merge, deployment or live write.
