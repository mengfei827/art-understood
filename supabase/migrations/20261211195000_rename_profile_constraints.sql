-- =========================================================
-- Art, Understood.
-- Rename the constraints left behind by the `profiles` table rename.
--
-- Postgres keeps constraint names when a table is renamed, so
-- `user_profiles` still carries `profiles_pkey` and `profiles_id_fkey`.
-- This is a separate migration because 20261211192000 had already been
-- applied to the hosted project before the rename was noticed; editing an
-- applied migration does not re-run it.
--
-- Both statements are guarded, so this migration is a no-op on a database
-- where the names are already correct.
-- =========================================================

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.user_profiles'::regclass
      and conname = 'profiles_pkey'
  ) then
    alter table public.user_profiles
      rename constraint profiles_pkey to user_profiles_pkey;
  end if;

  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.user_profiles'::regclass
      and conname = 'profiles_id_fkey'
  ) then
    alter table public.user_profiles
      rename constraint profiles_id_fkey to user_profiles_id_fkey;
  end if;
end
$$;
