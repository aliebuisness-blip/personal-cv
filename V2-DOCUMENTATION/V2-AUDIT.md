# V1 codebase audit

Source baseline on `portfolio-v2` is `22c1d2c10a4baec9d4a47c3b86b6a504ef3c8eae`, matching the snapshot. This checkout contains Git history and staged owner instructions. The inventory below describes the original application.

## Route and behavior inventory

| Route | Entry and data | Content and regression checks |
| --- | --- | --- |
| / | Home. Load three independent resources with a shared loading flag. Projects require both published and featured, newest first, limit 3. Services require active, ascending sort order, limit 6. Profile takes the first row, limit 1. | Preserve profile headline, description, portrait, CV, about text and contact details, selected work, capabilities and links to Work/Contact. Missing profile currently yields sample contact details and a hash CV. Errors can appear as empty sections. Remove sample values and handle each resource independently. |
| /work | WorkPage. Published projects in descending creation order, then group by stored category with Other fallback. | Horizontal category rows, arrows, click to open details, cover followed by unique gallery URLs, keyboard arrows and Escape. Preserve unknown categories, full description, year, links and optional media. Existing modal lacks a focus trap and return. |
| /services | Services. All active services in ascending sort order. | Preserve titles and original descriptions, process of defining direction, building structure and refining execution, and best-fit project types. Baseline renders generic tags and has no direct inquiry action. |
| /about | About. Static first-person editorial content. | Personal note, design/branding/frontend story, six focus areas, Clarity/Presentation/Execution pillars, Understand/Structure/Refine process, Design/Build/Taste/Goal snapshot and portrait. No education institution, degree, graduation date or client history in the source. Use workflow stages for the timeline. |
| /contact | Contact. First profile row, limit 1. | Email, WhatsApp number or URL, LinkedIn, Instagram, X and website. Floating social links also appear in channel lists. Preserve owner-provided values and omit unavailable destinations. Baseline uses sample fallback URLs and has no copy-email action. |
| /admin/add-project | AddProject. Restore session, subscribe to auth changes, password sign-in/sign-out, compare normalized email with the configured admin email. Only the Manage tab loads projects, newest first, including drafts. | Add and Manage tabs, optional uploads, edit text/URLs, toggle feature/publication, confirm delete. Successful add navigates to Work. Add edit-media controls and verification that the intended record was affected. Existing email gate controls UI visibility. |

## Client data contract

| Resource | Fields and required behavior |
| --- | --- |
| projects | Preserve opaque id and created_at. Client supplies title, category, short_description, full_description, year, live_url, github_url, cover_image_url, gallery_images, is_featured and is_published. Title is required in the form. New records currently default to UI/UX, published and unfeatured. Optional strings currently accept empty strings. Gallery rendering expects an array. Edit and toggle requests target id. No code assigns replacement IDs. |
| services | id, title, description, is_active, sort_order. Both public consumers filter active rows. |
| profile_settings | full_name, hero_title, hero_description, about_text, profile_image_url, cv_url, email, whatsapp, linkedin, github, instagram, x_url and website. The original client has no ordering rule for its first profile row. |
| portfolio-images | Upload optional cover under projects/cover and gallery files under projects/gallery, then store the resulting public URLs in projects. A failed insert can leave earlier uploads unreferenced. Existing records and storage objects can share URLs. Row deletion currently leaves objects in place. |

These contracts come from the client. Database types, defaults, constraints, admin identities, grants, RLS policies and bucket configuration were unavailable. Source queries select all columns. Verify server permissions and column visibility before extending profile or project metadata.

## Code and asset ownership

`src/main.jsx` mounts React StrictMode and imports `index.css`. `App.jsx` statically imports all six route modules and defines the desktop/mobile navigation and BrowserRouter. Home and admin use React Router directly. Home, Work, Services, Contact and admin import the shared Supabase client. Contact imports Lucide and React Icons. Framer Motion was installed but unused. There are four npm entry points (dev, build, lint, preview), with React/Vite/ESLint as the application toolchain. The original checkout contains no test entry point, checked-in schema, SQL migration, or Vercel rewrite configuration.

Each page embeds extensive CSS and inline styles. Shared names including container, section and hero-card have page-specific meanings. The navbar and index stylesheet mask horizontal overflow globally. The unimported App.css and starter assets are outside the active render path. About references /MyPic.jpeg. The root portrait and src/pages/MyPic.jpeg have identical SHA-256 checksums and both are 30,738 bytes. Import the existing source asset through Vite for production builds. The canonical domain in index.html is aliabdullahcv.me.

The routed AddProject and unreferenced ManageProjects each define category strings and edit/delete/toggle methods. Confirmed by searching all src imports. Preserve six existing values verbatim: UI/UX, Branding, Website, Dashboard, App Design and Full Stack Dev. Add Software to the shared list and preserve any additional category already on an edited row.

## Isolated database and migration plan

1. Inspect category column type, enum labels, checks, foreign keys and policies in the isolated schema before writes. Free text needs no category migration. For an enum, append Software only if absent. For a check constraint or lookup relation, review the actual definition and extend it without changing existing members. Keep records, identifiers and media intact. Require separate verification against approved schema metadata before any live change.
2. Exercise public reads, draft visibility, admin/non-admin/anonymous writes, Software create/edit and project media against synthetic records. An isolated PostgreSQL database can test policy SQL by switching into non-owner roles with synthetic claims. Verify inserts denied and update/delete affecting zero rows where applicable. Check affected records after each action. Exercise idempotence and old/unknown categories.
3. On this machine, PowerShell command discovery found no PostgreSQL tools, Docker, Podman or Supabase CLI. WSL reported that its runtime was absent. A test-only embedded PostgreSQL build under Node can exercise real SQL and RLS in memory. Reference SQL fixtures for auth and storage must be labeled, and hosted service behavior still needs a local stack or explicitly isolated staging integration test. Browser mocks exercise the client flows. [PGlite documentation](https://pglite.dev/docs/about) · [Supabase local development](https://supabase.com/docs/guides/local-development/cli/getting-started)
4. Public policies should restrict projects to published rows and services to active rows. Authorize editing against a trusted server-owned admin identity, including media writes to designated bucket/folders. Inventory existing policies first, since permissive policies can combine and widen access. Leave ambiguous or conflicting live policies for owner-reviewed remediation.

## Executed baseline
On Node 26.13.1 and npm 11.20.0, npm ls --depth=0 found the declared dependencies installed. Both npm run lint and npm run build exited 0. One entry chunk of 560.02 kB (146.98 kB gzip) triggered Vite's size warning. The baseline package supplied no automated test command. Browser results are in evidence/baseline/results.json. Dependency advisories and isolation limits are tracked separately in SECURITY-AUDIT.md.
