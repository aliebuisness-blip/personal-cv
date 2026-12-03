import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'

export async function createDatabase() {
  const db = await PGlite.create()
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.jwt() returns jsonb language sql stable as
      $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    create schema storage;
    create table public.projects (
      id text primary key default gen_random_uuid()::text, title text not null, category text,
      short_description text, full_description text, year text, live_url text, github_url text,
      cover_image_url text, gallery_images text[], is_featured boolean, is_published boolean,
      created_at timestamptz default now()
    );
    create table public.services (id text primary key, title text, description text, is_active boolean, sort_order integer);
    create table public.profile_settings (id text primary key, email text);
    create table storage.objects (bucket_id text, name text, primary key (bucket_id, name));
    grant usage on schema auth, storage to anon, authenticated;
    grant select, insert, update, delete on public.projects, public.services, public.profile_settings, storage.objects to anon, authenticated;
  `)
  const policy = await readFile(new URL('../../database/portfolio-policies.sql', import.meta.url), 'utf8')
  await db.exec(policy)
  return db
}

export function withRole(db, identity, run) {
  return db.transaction(async tx => {
    await tx.exec(identity === 'anonymous' ? 'set local role anon' : 'set local role authenticated')
    const claims = { app_metadata:{portfolio_admin:identity === 'admin'}, user_metadata:{portfolio_admin:true} }
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)])
    return run(tx)
  })
}
