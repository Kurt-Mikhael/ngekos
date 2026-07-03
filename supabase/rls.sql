-- =============================================================================
-- NgeKos — Row Level Security policies
-- -----------------------------------------------------------------------------
-- Run this AFTER drizzle-kit has applied the schema (db push or migrations).
-- All policies are idempotent (drop-if-exists) so re-running is safe.
--
-- We use two helper functions:
--   auth_role()      -> 'owner' | 'tenant' | null
--   is_owner()       -> boolean
-- Both read from the public.users table joined to auth.uid().
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create or replace function public.auth_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role::text from public.users where id = auth.uid();
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.auth_role() = 'owner', false);
$$;

grant execute on function public.auth_role() to authenticated;
grant execute on function public.is_owner() to authenticated;

-- -----------------------------------------------------------------------------
-- users
-- -----------------------------------------------------------------------------
alter table public.users enable row level security;

drop policy if exists users_select_self_or_owner on public.users;
create policy users_select_self_or_owner on public.users
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Inserts happen server-side via service role; no policy needed.

-- -----------------------------------------------------------------------------
-- rooms — readable by everyone signed in
-- -----------------------------------------------------------------------------
alter table public.rooms enable row level security;

drop policy if exists rooms_select_authenticated on public.rooms;
create policy rooms_select_authenticated on public.rooms
  for select to authenticated
  using (true);

-- Writes: owner only (server actions go through the service role anyway).
drop policy if exists rooms_write_owner on public.rooms;
create policy rooms_write_owner on public.rooms
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- -----------------------------------------------------------------------------
-- tenant_rooms
-- -----------------------------------------------------------------------------
alter table public.tenant_rooms enable row level security;

drop policy if exists tr_select_self_or_owner on public.tenant_rooms;
create policy tr_select_self_or_owner on public.tenant_rooms
  for select to authenticated
  using (tenant_id = auth.uid() or public.is_owner());

drop policy if exists tr_insert_owner on public.tenant_rooms;
create policy tr_insert_owner on public.tenant_rooms
  for insert to authenticated
  with check (public.is_owner());

drop policy if exists tr_update_owner on public.tenant_rooms;
create policy tr_update_owner on public.tenant_rooms
  for update to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- -----------------------------------------------------------------------------
-- complaints
-- -----------------------------------------------------------------------------
alter table public.complaints enable row level security;

drop policy if exists complaints_select_self_or_owner on public.complaints;
create policy complaints_select_self_or_owner on public.complaints
  for select to authenticated
  using (tenant_id = auth.uid() or public.is_owner());

drop policy if exists complaints_insert_self on public.complaints;
create policy complaints_insert_self on public.complaints
  for insert to authenticated
  with check (tenant_id = auth.uid() and public.auth_role() = 'tenant');

drop policy if exists complaints_update_owner on public.complaints;
create policy complaints_update_owner on public.complaints
  for update to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- -----------------------------------------------------------------------------
-- payments
-- -----------------------------------------------------------------------------
alter table public.payments enable row level security;

drop policy if exists payments_select_self_or_owner on public.payments;
create policy payments_select_self_or_owner on public.payments
  for select to authenticated
  using (tenant_id = auth.uid() or public.is_owner());

drop policy if exists payments_insert_self on public.payments;
create policy payments_insert_self on public.payments
  for insert to authenticated
  with check (tenant_id = auth.uid() and public.auth_role() = 'tenant');

drop policy if exists payments_update_owner on public.payments;
create policy payments_update_owner on public.payments
  for update to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- -----------------------------------------------------------------------------
-- chats — readable by every signed-in user; insert by anyone
-- -----------------------------------------------------------------------------
alter table public.chats enable row level security;

drop policy if exists chats_select_authenticated on public.chats;
create policy chats_select_authenticated on public.chats
  for select to authenticated
  using (true);

drop policy if exists chats_insert_authenticated on public.chats;
create policy chats_insert_authenticated on public.chats
  for insert to authenticated
  with check (user_id = auth.uid());

-- =============================================================================
-- Storage: payment-proofs bucket
-- -----------------------------------------------------------------------------
-- Create the bucket privately, then add policies.
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do update set public = excluded.public;

-- Tenant can write into their own folder (object key starts with their uid).
drop policy if exists "payment_proofs write own" on storage.objects;
create policy "payment_proofs write own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Tenant can read their own; owner can read any.
drop policy if exists "payment_proofs read own or owner" on storage.objects;
create policy "payment_proofs read own or owner" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_owner())
  );
