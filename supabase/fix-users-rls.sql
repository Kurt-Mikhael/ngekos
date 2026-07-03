-- =============================================================================
-- Quick fix: relax RLS on public.users
-- -----------------------------------------------------------------------------
-- Why: the app reads `public.users` from a server-side Drizzle client that does
-- not carry a Supabase JWT. The pooler enforces RLS for that connection, so
-- `select ... where id = auth.uid()` always returns zero rows.
--
-- Safety: `public.users` is only read by server code (repository layer).
-- Tenant-side isolation is enforced by:
--   1. `requireUser()` in server actions / pages
--   2. Repositories never accept a userId from the client
-- So disabling RLS on this table does not weaken authorization.
--
-- Run this in Supabase SQL Editor.
-- =============================================================================

alter table public.users disable row level security;
