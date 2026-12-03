# ALI — Portfolio V2
Goal: a cinematic Digital Architect portfolio that showcases design, full-stack engineering, software and vibe coding. Retain React/Vite/Supabase/Vercel and the six existing routes. Redesign all public pages and admin; Software is mandatory. Existing data and behavior take priority over optional enhancements. Dark obsidian, orange and editorial typography are proposed defaults; record deviations. Dynamic means purposeful interaction and data-backed content, not gratuitous motion. No production changes until owner approves.

## Repository evidence (uploaded snapshot)
- Archive identifies commit 22c1d2c10a4baec9d4a47c3b86b6a504ef3c8eae; no .git directory. Compare actual checkout before work.
- package.json: React 19, Vite 8, React Router 7, Supabase JS 2, Framer Motion 12, Lucide and React Icons already present. Scripts dev/build/lint/preview; no test script.
- App.jsx defines navbar and routes /, /work, /services, /about, /contact, /admin/add-project. ManageProjects.jsx exists but is not directly routed; AddProject has integrated management.
- Home reads published featured projects (3), active services (6), first profile_settings row. Work reads published projects grouped by category; modal gallery and keyboard arrows exist. Services reads active rows ordered by sort_order. Contact reads profile_settings; About is static.
- AddProject and ManageProjects duplicate six category strings and CRUD logic. AddProject uses Supabase session and VITE_ADMIN_EMAIL for UI gating; this is not server authorization. Actual RLS and storage policies are unknown.
- Existing bucket portfolio-images, folders projects/cover and projects/gallery. Existing project fields: id, title, category, short_description, full_description, year, live_url, github_url, cover_image_url, gallery_images, is_featured, is_published, created_at. Types and constraints unverified.
- Profile fields referenced: full_name, hero_title, hero_description, about_text, profile_image_url, cv_url, email, whatsapp, linkedin, github, instagram, x_url, website. Services: id, title, description, is_active, sort_order.
- .env.production is included and explicitly exempted from ignore rules. Do not copy values into reports. Inspect key type safely; client anon/publishable keys are public by design, service-role/secret keys must never ship. No vercel.json or SQL migrations in archive. index.html has basic metadata. CSS is heavily page-local with global overflow hiding; duplicate photo files exist.

## Execution
Read all phase documents, compare with local checkout, record conflicts. Use existing Framer Motion before considering GSAP/Lenis/3D. Build mobile-first from phase 05 onward. Optional admin modules and advanced motion must not block core release unless owner approves them as mandatory. Phase 15 stops at release readiness until explicit approval. Live database changes require separate approval even on a preview branch.
