-- =========================================================
-- Art, Understood.
-- Align the schema with the technical design (Phase 3).
--
-- 1. Rename `profiles` to `user_profiles`, the name used in the
--    technical design and in development-task-list.md (T03.09).
-- 2. Re-point the sign-up trigger at the renamed table.
-- 3. Allow the `interact` lesson section so lesson_sections and
--    user_progress accept the same set of section names.
-- 4. Add `quiz_attempts`, the tenth table in the design (T03.12).
-- =========================================================


-- =========================================================
-- 1. user_profiles
-- =========================================================

alter table public.profiles rename to user_profiles;

-- The trigger function refers to the table by name, so renaming the table
-- without recreating the function would break every new sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name'
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Policies, grants, and indexes stay attached to the table object, so the
-- rename carries them over. Re-creating them here would duplicate them.


-- =========================================================
-- 2. lesson_sections.section_type
--
-- The original constraint allowed discover, observe, understand and
-- reflect, but user_progress.last_section also allows interact. The
-- learning sequence is
-- Discover -> Observe -> Understand -> Interact -> Reflect,
-- so both tables must accept the same five values.
-- =========================================================

alter table public.lesson_sections
  drop constraint lesson_sections_valid_type;

alter table public.lesson_sections
  add constraint lesson_sections_valid_type
  check (
    section_type in (
      'discover',
      'observe',
      'understand',
      'interact',
      'reflect'
    )
  );


-- =========================================================
-- 3. quiz_attempts
-- =========================================================

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  lesson_id uuid not null
    references public.lessons(id) on delete cascade,

  -- Result as a percentage, matching user_progress.score.
  score integer not null,

  questions_total integer not null,
  questions_correct integer not null,

  -- One entry per question, for example:
  -- [{"question_id": "...", "option_id": "...", "is_correct": true}]
  answers jsonb not null default '[]'::jsonb,

  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),

  constraint quiz_attempts_valid_score
    check (score between 0 and 100),

  constraint quiz_attempts_valid_total
    check (questions_total > 0),

  constraint quiz_attempts_valid_correct
    check (
      questions_correct >= 0
      and questions_correct <= questions_total
    ),

  constraint quiz_attempts_answers_is_array
    check (jsonb_typeof(answers) = 'array')
);

create index quiz_attempts_user_id_idx
  on public.quiz_attempts(user_id);

create index quiz_attempts_lesson_id_idx
  on public.quiz_attempts(lesson_id);

create index quiz_attempts_user_lesson_idx
  on public.quiz_attempts(user_id, lesson_id, completed_at desc);

alter table public.quiz_attempts enable row level security;

grant select, insert, update, delete
  on public.quiz_attempts
  to authenticated;


create policy "Users can read their own quiz attempts"
  on public.quiz_attempts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can record their own quiz attempts"
  on public.quiz_attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own quiz attempts"
  on public.quiz_attempts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own quiz attempts"
  on public.quiz_attempts for delete
  to authenticated
  using ((select auth.uid()) = user_id);
