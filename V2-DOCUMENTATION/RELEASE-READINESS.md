# Portfolio V2 release checkpoint

All implementation work is local to `portfolio-v2`. The V1 source baseline is `22c1d2c`. The existing route paths, Supabase client fields, storage bucket, project IDs and custom domain are preserved. The V2 project manager adds Software and keeps unknown categories on existing records.

## Local verification

Run from the repository root with Node, npm, an installed Edge browser and Playwright Core. Set `PLAYWRIGHT_CORE` to the local package path when it is installed outside the project. `BROWSER_CHANNEL` can select another installed Chromium channel. The production build requires the configured public Supabase URL and anonymous/publishable key. The existing public admin email setting controls sign-in UI access.

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd test
```

The test entry builds the application, then runs eleven suites in separate Node processes. Browser tests use loopback and block outbound traffic. The release preview intercepts public data requests with empty fixture responses. Earlier Home, Work and foundation checkpoint captures are preserved.

- [Regression results](evidence/regression.json) record each suite’s actual exit status.
- [Responsive matrix](evidence/responsive/matrix.json) covers seven widths in both orientations, all six routes and the authenticated Add and Manage views. Adjacent JPEGs show the 320 px and 1440 px portrait layouts under long-text stress.
- [Release preview results](evidence/release-preview.json) include cold-route JavaScript byte counts and per-file gzip totals. The V1 baseline served 146.98 kB gzipped on every route. Home is approximately 131 kB and About 82 kB. These measurements cover JavaScript delivery. Lighthouse and field Web Vitals were unavailable.
- Full and production-only npm advisory checks reported zero vulnerabilities after the non-forced lockfile update. The bundle check examines embedded JWT roles, Supabase secret-key signatures and private-key headers without printing credential values.
- The local database tests inspect the synthetic category schema and switch PostgreSQL roles to exercise the proposed policies for public rows, drafts, mutations and storage metadata. Browser tests use the actual client SDK with isolated Auth, REST and Storage adapters. They cover Software creation/editing, previews, optional links, failure and retry, legacy records, flags and confirmed deletion.

## Owner release checklist

1. Verify the hosted category column, constraints and existing categories. The fixture uses text. If the hosted schema restricts values, review an additive change that preserves all old members before creating Software records.
2. Compare hosted grants and policies to [the proposed SQL](../database/portfolio-policies.sql). Check the server-managed owner claim, role assignments, profile field visibility, bucket visibility, allowed types and size limits. Existing permissive policies can widen access. Exercise hosted Auth, PostgREST and Storage against isolated staging. The local SQL fixture does not certify those services.
3. Verify Vercel environment configuration for the intended deployment target. The production environment file is ignored and was removed from the local Git index. The working copy remains on disk. The preceding audit classified the inspected keys as public client keys.
4. Confirm the production branch and preserve the existing custom-domain redirect. Local route rewrites, per-route HTML, canonical metadata, sitemap and admin indexing rules have been checked in preview.
5. Obtain separate owner approval for any hosted data or policy change, remote push, preview deployment, merge and production release. The SQL in this branch has never been applied to a hosted project.

## Rollback and compatibility

V2 relies on the existing public data contract and reads old category values. It never deletes a stored object when changing media or removing a project. A row-write failure can leave an unreferenced upload if editing is abandoned. A retry within the same form reuses uploaded URLs. An interrupted insert response opens Manage so the owner can check for the row before resubmitting.

For a future approved release, record the last known-good deployment ID before changing traffic. Restore that deployment through Vercel if the frontend regresses. Keep `22c1d2c` available for source comparison. Before any hosted SQL change, verify a restorable database backup and independent backup/inventory of storage, and review a policy rollback against the actual prior definitions. Restoring frontend traffic alone does not undo database changes.

The optional command palette, 3D effects, delivery-backed inquiry form and additional admin content modules are deferred. Contact uses the configured email and channel links.
