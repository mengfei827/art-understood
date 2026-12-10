
-- =========================================================
-- Art, Understood.
-- Initial application database schema
-- =========================================================

-- 1. Remove the temporary starter table.
-- This is safe only if it contains no data you need.
-- drop table if exists public.artworks;

-- =========================================================
-- 2. ART CONTENT
-- =========================================================

create table public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  biography text,
  birth_year integer,
  death_year integer,
  nationality text,
  portrait_url text,
  created_at timestamptz not null default now(),

  constraint artists_valid_years
    check (
      birth_year is null
      or death_year is null
      or death_year >= birth_year
    )
);

create table public.art_movements (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  start_year integer,
  end_year integer,
  created_at timestamptz not null default now()
);

create table public.artworks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references public.artists(id)
    on delete set null,
  movement_id uuid references public.art_movements(id)
    on delete set null,

  title text not null,
  slug text not null unique,
  year_created text,
  medium text,
  dimensions text,
  description text,

  image_url text,
  image_storage_path text,
  image_alt_text text,
  image_source text,
  image_source_url text,
  image_license text,
  image_attribution text,

  museum_name text,
  museum_url text,

  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index artworks_artist_id_idx
  on public.artworks(artist_id);

create index artworks_movement_id_idx
  on public.artworks(movement_id);

create index artworks_featured_idx
  on public.artworks(is_featured);


-- =========================================================
-- 3. LESSONS
-- =========================================================

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  artwork_id uuid not null
    references public.artworks(id) on delete cascade,

  title text not null,
  slug text not null unique,
  introduction text not null,
  significance text not null,

  estimated_minutes integer not null default 5,
  difficulty text not null default 'beginner',
  is_published boolean not null default false,

  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint lessons_valid_duration
    check (estimated_minutes > 0),

  constraint lessons_valid_difficulty
    check (difficulty in ('beginner', 'intermediate', 'advanced'))
);

create index lessons_artwork_id_idx
  on public.lessons(artwork_id);

create index lessons_published_idx
  on public.lessons(is_published);


-- =========================================================
-- 4. LESSON SECTIONS
-- Discover / Observe / Understand / Reflect
-- =========================================================

create table public.lesson_sections (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null
    references public.lessons(id) on delete cascade,

  section_type text not null,
  title text not null,
  content text not null,
  sort_order integer not null default 0,

  created_at timestamptz not null default now(),

  constraint lesson_sections_valid_type
    check (
      section_type in (
        'discover',
        'observe',
        'understand',
        'reflect'
      )
    ),

  constraint lesson_sections_unique_order
    unique (lesson_id, sort_order)
);

create index lesson_sections_lesson_id_idx
  on public.lesson_sections(lesson_id);


-- =========================================================
-- 5. OBSERVATIONS
-- Three things to notice in each painting
-- =========================================================

create table public.observations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null
    references public.lessons(id) on delete cascade,

  title text not null,
  content text not null,
  sort_order integer not null default 0,

  created_at timestamptz not null default now(),

  constraint observations_unique_order
    unique (lesson_id, sort_order)
);

create index observations_lesson_id_idx
  on public.observations(lesson_id);


-- =========================================================
-- 6. QUIZ
-- =========================================================

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null
    references public.lessons(id) on delete cascade,

  question text not null,
  explanation text,
  sort_order integer not null default 0,

  created_at timestamptz not null default now(),

  constraint quiz_questions_unique_order
    unique (lesson_id, sort_order)
);

create index quiz_questions_lesson_id_idx
  on public.quiz_questions(lesson_id);


create table public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null
    references public.quiz_questions(id) on delete cascade,

  option_text text not null,
  is_correct boolean not null default false,
  sort_order integer not null default 0,

  constraint quiz_options_unique_order
    unique (question_id, sort_order)
);

create index quiz_options_question_id_idx
  on public.quiz_options(question_id);


-- =========================================================
-- 7. USER PROFILES
-- =========================================================

create table public.profiles (
  id uuid primary key
    references auth.users(id) on delete cascade,

  display_name text,
  avatar_url text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();


-- =========================================================
-- 8. FAVORITES
-- =========================================================

create table public.favorites (
  user_id uuid not null
    references auth.users(id) on delete cascade,

  artwork_id uuid not null
    references public.artworks(id) on delete cascade,

  created_at timestamptz not null default now(),

  primary key (user_id, artwork_id)
);

create index favorites_artwork_id_idx
  on public.favorites(artwork_id);


-- =========================================================
-- 9. USER LEARNING PROGRESS
-- =========================================================

create table public.user_progress (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  lesson_id uuid not null
    references public.lessons(id) on delete cascade,

  is_completed boolean not null default false,
  score integer,
  last_section text,
  completed_at timestamptz,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint user_progress_unique_user_lesson
    unique (user_id, lesson_id),

  constraint user_progress_valid_score
    check (score is null or score between 0 and 100),

  constraint user_progress_valid_section
    check (
      last_section is null
      or last_section in (
        'discover',
        'observe',
        'understand',
        'interact',
        'reflect'
      )
    )
);

create index user_progress_user_id_idx
  on public.user_progress(user_id);

create index user_progress_lesson_id_idx
  on public.user_progress(lesson_id);


-- =========================================================
-- 10. ROW LEVEL SECURITY
-- =========================================================

alter table public.artists enable row level security;
alter table public.art_movements enable row level security;
alter table public.artworks enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_sections enable row level security;
alter table public.observations enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;

alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.user_progress enable row level security;


-- Public educational content: readable by everyone.

grant select on
  public.artists,
  public.art_movements,
  public.artworks,
  public.lessons,
  public.lesson_sections,
  public.observations,
  public.quiz_questions,
  public.quiz_options
to anon, authenticated;


create policy "Anyone can read artists"
  on public.artists for select
  to anon, authenticated
  using (true);

create policy "Anyone can read art movements"
  on public.art_movements for select
  to anon, authenticated
  using (true);

create policy "Anyone can read artworks"
  on public.artworks for select
  to anon, authenticated
  using (true);

create policy "Anyone can read published lessons"
  on public.lessons for select
  to anon, authenticated
  using (is_published = true);

create policy "Anyone can read published lesson sections"
  on public.lesson_sections for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.lessons l
      where l.id = lesson_id
        and l.is_published = true
    )
  );

create policy "Anyone can read published observations"
  on public.observations for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.lessons l
      where l.id = lesson_id
        and l.is_published = true
    )
  );

create policy "Anyone can read published quiz questions"
  on public.quiz_questions for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.lessons l
      where l.id = lesson_id
        and l.is_published = true
    )
  );

create policy "Anyone can read published quiz options"
  on public.quiz_options for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.quiz_questions q
      join public.lessons l on l.id = q.lesson_id
      where q.id = question_id
        and l.is_published = true
    )
  );


-- Personal data: only the owner can access it.

grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert, update, delete on public.user_progress to authenticated;


create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);


create policy "Users can read their own favorites"
  on public.favorites for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own favorites"
  on public.favorites for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can remove their own favorites"
  on public.favorites for delete
  to authenticated
  using ((select auth.uid()) = user_id);


create policy "Users can read their own progress"
  on public.user_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own progress"
  on public.user_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own progress"
  on public.user_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own progress"
  on public.user_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);
