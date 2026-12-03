# V1 security audit

On 2026-12-02, `npm.cmd audit --json` completed against the npm registry for the baseline lockfile. It reported 15 affected package entries across 203 dependencies. npm marked every entry as fixable within the declared ranges. No dependency was changed during this baseline review.

| Severity | Affected packages |
| --- | --- |
| Critical (1) | cross-spawn |
| High (11) | brace-expansion, browserslist, js-yaml, nanoid, postcss, react-router, react-router-dom, source-map-js, vite, ws, zod |
| Moderate (2) | @humanfs/node, baseline-browser-mapping |
| Low (1) | @babel/core |

### Remediation priorities

1. ESLint resolves cross-spawn 7.0.6. The advisory covers Windows batch execution, relevant to this Windows development host. Update the lockfile beyond 7.0.6 within major 7. [GitHub advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
2. The SPA uses React Router 7.13.2 in the browser. Server rendering, framework actions and the manifest endpoint are absent from the application source. Client path matching still handles visitor-controlled paths. Update both router packages together beyond the reported react-router ceiling of 7.18.4 within major 7 and exercise direct routes, history, links and admin navigation. [Router path-matching advisory](https://github.com/advisories/GHSA-x8j4-g9rr-8j87)
3. Vite 8.0.3 serves the development app. Use loopback during local testing and select a compatible 8.x newer than 8.1.5. The Supabase Realtime dependency resolves ws 8.20.0. Resolve beyond 8.22.2 within its supported range. Verify a clean build and Supabase client behavior. [Vite advisory](https://github.com/advisories/GHSA-p9ff-h696-f583) · [ws advisory](https://github.com/advisories/GHSA-58qx-3vcg-4xpx)
4. Review the remaining build, lint and transitive fixes using a non-forced npm audit fix dry run. Inspect lockfile changes, run a clean install, rerun full and production-only audits and test the isolated application before release.

### Authentication, storage and configuration

Git tracks the production environment file through an ignore exception and ignores the local file. A local inspection classified both Supabase keys as anonymous client JWTs and found the expected three client settings in each file. The application's admin email is public client configuration. Remove the tracking exception during hardening and preserve the owner's local configuration and deployment settings. No privileged key was identified in the inspected files.

The original admin component compares a signed-in email in browser code. Its mutation and storage calls use the same anonymous-client Supabase configuration with a current session token. The database must independently authorize reads and writes to projects, services, profile settings and object storage. Hosted policies, grants, category types and production backup availability remain unknown. [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

### Isolated verification

Command discovery found no local psql, postgres, initdb, Docker, Podman or Supabase executable. The inspected runtime and npm cache had no PGlite installation. A test-only PGlite dependency can supply in-memory PostgreSQL for SQL migrations, non-owner role checks and category CRUD using synthetic records. A fixture can model storage metadata and request claims. Hosted Auth token issuance, PostgREST and the Storage HTTP service require a separate local stack or isolated staging integration for end-to-end service verification. [PGlite documentation](https://pglite.dev/docs/about)
