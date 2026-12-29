-- =========================================================
-- Art, Understood.
-- Grant the service role privileges on the four user tables.
--
-- The service role bypasses RLS but still needs ordinary table
-- privileges. The content tables were covered by the project's
-- defaults; these four were not, so a server-only admin client got
-- "permission denied for table ..." on them. Client roles keep their
-- existing row-level rules unchanged.
-- =========================================================

grant usage on schema public to service_role;

grant select, insert, update, delete on public.user_profiles to service_role;
grant select, insert, update, delete on public.favorites to service_role;
grant select, insert, update, delete on public.user_progress to service_role;
grant select, insert, update, delete on public.quiz_attempts to service_role;
