-- Review-only policy set for a verified compatible schema.
-- Existing grants, policies, storage bucket settings and the owner's trusted
-- app_metadata must be inventoried before any separately approved rollout.
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.profile_settings enable row level security;
alter table storage.objects enable row level security;

create policy published_projects on public.projects for select to anon, authenticated using (is_published);
create policy active_services on public.services for select to anon, authenticated using (is_active);
create policy public_profile on public.profile_settings for select to anon, authenticated using (true);

create policy manage_projects on public.projects for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true');
create policy manage_services on public.services for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true');
create policy manage_profile on public.profile_settings for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true');

-- New uploads have unique paths. The client never replaces or deletes a shared object.
create policy upload_portfolio_image on storage.objects for insert to authenticated
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin' = 'true'
    and bucket_id = 'portfolio-images'
    and name ~ '^projects/(cover|gallery)/[a-zA-Z0-9-]+\.(jpg|png|webp|gif|avif)$');
