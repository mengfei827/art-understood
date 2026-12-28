-- =========================================================
-- Art, Understood.
-- Let the service role use the Data API on content tables.
--
-- `service_role` bypasses RLS, but it is not a Postgres superuser:
-- it still needs ordinary table privileges. The earlier migrations
-- granted SELECT to `anon` and `authenticated` only, and this project
-- does not auto-grant privileges to `service_role`, so the server-side
-- admin client failed with "permission denied for table artworks".
--
-- Only content tables are granted. User-owned tables stay without
-- service-role privileges unless another migration deliberately grants
-- them.
-- =========================================================

grant usage on schema public to service_role;

grant select, insert, update, delete on
  public.artists,
  public.art_movements,
  public.artworks,
  public.lessons,
  public.lesson_sections,
  public.observations,
  public.quiz_questions,
  public.quiz_options
to service_role;
