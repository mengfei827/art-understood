# Database Schema

**Engine:** Supabase PostgreSQL
**Source of truth:** `supabase/migrations/`
**Last reviewed:** 2026-12-11

This document is the data dictionary for the application schema. It records the
final field definitions (**T03.01**) and the relationships between tables
(**T03.02**) so that later phases have a single reference.

---

## 1. Table groups

The 12 tables fall into three groups.

**Shared content** — written by the maintainer, readable by everyone:

`artists`, `art_movements`, `artworks`, `lessons`, `lesson_sections`,
`observations`, `quiz_questions`, `quiz_options`

**Per-user data** — readable only by its owner:

`user_profiles`, `favorites`, `user_progress`, `quiz_attempts`

`user_profiles` is the only table keyed by `auth.users.id` directly; the other
three reference it through their own `user_id` column.

---

## 2. Relationships

```text
auth.users
  ├─1:1─ user_profiles
  ├─1:N─ favorites ────────N:1── artworks
  ├─1:N─ user_progress ────N:1── lessons
  └─1:N─ quiz_attempts ────N:1── lessons

artists ─1:N─ artworks ─1:N─ lessons
art_movements ─1:N─ artworks
lessons ─1:N─ lesson_sections
lessons ─1:N─ observations
lessons ─1:N─ quiz_questions ─1:N─ quiz_options
```

| Parent | Child | Column | Cardinality | On delete |
| --- | --- | --- | --- | --- |
| `artists` | `artworks` | `artist_id` | one-to-many | `set null` |
| `art_movements` | `artworks` | `movement_id` | one-to-many | `set null` |
| `artworks` | `lessons` | `artwork_id` | one-to-many | `cascade` |
| `lessons` | `lesson_sections` | `lesson_id` | one-to-many | `cascade` |
| `lessons` | `observations` | `lesson_id` | one-to-many | `cascade` |
| `lessons` | `quiz_questions` | `lesson_id` | one-to-many | `cascade` |
| `quiz_questions` | `quiz_options` | `question_id` | one-to-many | `cascade` |
| `auth.users` | `user_profiles` | `id` | one-to-one | `cascade` |
| `auth.users` | `favorites` | `user_id` | one-to-many | `cascade` |
| `auth.users` | `user_progress` | `user_id` | one-to-many | `cascade` |
| `auth.users` | `quiz_attempts` | `user_id` | one-to-many | `cascade` |
| `artworks` | `favorites` | `artwork_id` | one-to-many | `cascade` |
| `lessons` | `user_progress` | `lesson_id` | one-to-many | `cascade` |
| `lessons` | `quiz_attempts` | `lesson_id` | one-to-many | `cascade` |

Design notes:

- **Artwork to lesson is one-to-many, not one-to-one.** The technical design
  only requires that each artwork has *a* lesson; keeping the foreign key on
  `lessons` allows a second, shorter lesson for the same artwork later without a
  migration.
- **Artist and movement deletions are non-destructive.** Deleting an artist
  detaches its artworks (`set null`) instead of deleting them.
- **Lesson deletion removes its content** but not the artwork it belongs to.

---

## 3. Shared content tables

### 3.1 `artists`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `name` | text | no | — | Display name |
| `slug` | text | no | — | Unique, URL-safe identifier |
| `biography` | text | yes | — | Short biography |
| `birth_year` | integer | yes | — | |
| `death_year` | integer | yes | — | |
| `nationality` | text | yes | — | |
| `portrait_url` | text | yes | — | |
| `created_at` | timestamptz | no | `now()` | |

Constraint `artists_valid_years`: when both years are present,
`death_year >= birth_year`.

### 3.2 `art_movements`

Not part of the original design table list; added so artworks can be grouped by
movement (for example Impressionism) without storing free text.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `name` | text | no | — | |
| `slug` | text | no | — | Unique |
| `description` | text | yes | — | |
| `start_year` | integer | yes | — | |
| `end_year` | integer | yes | — | |
| `created_at` | timestamptz | no | `now()` | |

### 3.3 `artworks`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `artist_id` | uuid | yes | — | → `artists.id`, `set null` |
| `movement_id` | uuid | yes | — | → `art_movements.id`, `set null` |
| `title` | text | no | — | |
| `slug` | text | no | — | Unique |
| `year_created` | text | yes | — | Text on purpose, see §7 |
| `medium` | text | yes | — | |
| `dimensions` | text | yes | — | |
| `description` | text | yes | — | |
| `image_url` | text | yes | — | |
| `image_storage_path` | text | yes | — | Path inside Supabase Storage |
| `image_alt_text` | text | yes | — | Accessibility text |
| `image_source` | text | yes | — | Where the image came from |
| `image_source_url` | text | yes | — | Link to the source page |
| `image_license` | text | yes | — | Licence name or "public domain" |
| `image_attribution` | text | yes | — | Required credit line |
| `museum_name` | text | yes | — | |
| `museum_url` | text | yes | — | |
| `is_featured` | boolean | no | `false` | Candidate for the home page |
| `created_at` | timestamptz | no | `now()` | |
| `updated_at` | timestamptz | no | `now()` | Not auto-updated by a trigger |

### 3.4 `lessons`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `artwork_id` | uuid | no | — | → `artworks.id`, `cascade` |
| `title` | text | no | — | |
| `slug` | text | no | — | Unique |
| `introduction` | text | no | — | "Artwork introduction" |
| `significance` | text | no | — | "Why the artwork is famous" |
| `estimated_minutes` | integer | no | `5` | Must be `> 0` |
| `difficulty` | text | no | `'beginner'` | `beginner`, `intermediate`, `advanced` |
| `is_published` | boolean | no | `false` | Only published lessons are public |
| `published_at` | timestamptz | yes | — | |
| `created_at` | timestamptz | no | `now()` | |
| `updated_at` | timestamptz | no | `now()` | Not auto-updated by a trigger |

### 3.5 `lesson_sections`

Holds the "Historical and artistic context" and any other long-form body text,
split into ordered sections.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `lesson_id` | uuid | no | — | → `lessons.id`, `cascade` |
| `section_type` | text | no | — | `discover`, `observe`, `understand`, `interact`, `reflect` |
| `title` | text | no | — | |
| `content` | text | no | — | Markdown or plain text |
| `sort_order` | integer | no | `0` | Unique per lesson |
| `created_at` | timestamptz | no | `now()` | |

### 3.6 `observations`

The three "things to notice" points of a lesson.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `lesson_id` | uuid | no | — | → `lessons.id`, `cascade` |
| `title` | text | no | — | |
| `content` | text | no | — | |
| `sort_order` | integer | no | `0` | Unique per lesson |
| `created_at` | timestamptz | no | `now()` | |

### 3.7 `quiz_questions`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `lesson_id` | uuid | no | — | → `lessons.id`, `cascade` |
| `question` | text | no | — | |
| `explanation` | text | yes | — | Shown after answering |
| `sort_order` | integer | no | `0` | Unique per lesson |
| `created_at` | timestamptz | no | `now()` | |

### 3.8 `quiz_options`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `question_id` | uuid | no | — | → `quiz_questions.id`, `cascade` |
| `option_text` | text | no | — | |
| `is_correct` | boolean | no | `false` | Exactly one per question by convention |
| `sort_order` | integer | no | `0` | Unique per question |

There is no database constraint forcing exactly one correct option; that is
enforced by the content process (T04.11).

---

## 4. Per-user tables

### 4.1 `user_profiles`

Created automatically for every new user by the `handle_new_user` trigger on
`auth.users`.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | — | Primary key, → `auth.users.id`, `cascade` |
| `display_name` | text | yes | — | From sign-up metadata |
| `avatar_url` | text | yes | — | |
| `created_at` | timestamptz | no | `now()` | |
| `updated_at` | timestamptz | no | `now()` | Not auto-updated by a trigger |

### 4.2 `favorites`

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `user_id` | uuid | no | — | → `auth.users.id`, `cascade` |
| `artwork_id` | uuid | no | — | → `artworks.id`, `cascade` |
| `created_at` | timestamptz | no | `now()` | |

Primary key `(user_id, artwork_id)` — the same user cannot favourite the same
artwork twice.

### 4.3 `user_progress`

One row per user and lesson.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `user_id` | uuid | no | — | → `auth.users.id`, `cascade` |
| `lesson_id` | uuid | no | — | → `lessons.id`, `cascade` |
| `is_completed` | boolean | no | `false` | |
| `score` | integer | yes | — | 0–100 |
| `last_section` | text | yes | — | `discover`, `observe`, `understand`, `interact`, `reflect` |
| `completed_at` | timestamptz | yes | — | |
| `started_at` | timestamptz | no | `now()` | |
| `updated_at` | timestamptz | no | `now()` | Not auto-updated by a trigger |

Unique `(user_id, lesson_id)`.

### 4.4 `quiz_attempts`

One row per completed quiz, kept for history rather than overwritten.

| Column | Type | Null | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | Primary key |
| `user_id` | uuid | no | — | → `auth.users.id`, `cascade` |
| `lesson_id` | uuid | no | — | → `lessons.id`, `cascade` |
| `score` | integer | no | — | Percentage, 0–100 |
| `questions_total` | integer | no | — | Must be `> 0` |
| `questions_correct` | integer | no | — | `0 … questions_total` |
| `answers` | jsonb | no | `'[]'` | Array of `{question_id, option_id, is_correct}` |
| `completed_at` | timestamptz | no | `now()` | |
| `created_at` | timestamptz | no | `now()` | |

---

## 5. Indexes and unique constraints

| Table | Index / constraint | Purpose |
| --- | --- | --- |
| `artworks` | `artworks_artist_id_idx` | Artist page queries |
| `artworks` | `artworks_movement_id_idx` | Movement filtering |
| `artworks` | `artworks_featured_idx` | Home page featured query |
| `lessons` | `lessons_artwork_id_idx` | Lesson lookup by artwork |
| `lessons` | `lessons_published_idx` | Public listing |
| `lesson_sections` | `lesson_sections_lesson_id_idx` | Ordered sections |
| `observations` | `observations_lesson_id_idx` | Lesson observations |
| `quiz_questions` | `quiz_questions_lesson_id_idx` | Lesson questions |
| `quiz_options` | `quiz_options_question_id_idx` | Question options |
| `favorites` | `favorites_artwork_id_idx` | Reverse lookup |
| `user_progress` | `user_progress_user_id_idx`, `user_progress_lesson_id_idx` | Progress views |
| `quiz_attempts` | `quiz_attempts_user_id_idx`, `quiz_attempts_lesson_id_idx`, `quiz_attempts_user_lesson_idx` | History per user and per lesson |

Unique constraints beyond the primary keys: `artists.slug`,
`art_movements.slug`, `artworks.slug`, `lessons.slug`,
`lesson_sections (lesson_id, sort_order)`, `observations (lesson_id, sort_order)`,
`quiz_questions (lesson_id, sort_order)`,
`quiz_options (question_id, sort_order)`, `favorites (user_id, artwork_id)`,
`user_progress (user_id, lesson_id)`.

> `sort_order` defaults to `0` **and** participates in a unique constraint, so
> inserts must always pass an explicit `sort_order`. The seed data does.

---

## 6. Row Level Security

RLS is enabled on all 12 tables.

| Table | anon | authenticated | Owner filter |
| --- | --- | --- | --- |
| `artists`, `art_movements`, `artworks` | select | select | — |
| `lessons` | select where `is_published` | select where `is_published` | — |
| `lesson_sections`, `observations`, `quiz_questions` | select when parent lesson is published | same | — |
| `quiz_options` | select when parent question's lesson is published | same | — |
| `user_profiles` | none | select, update | `auth.uid() = id` |
| `favorites` | none | select, insert, delete | `auth.uid() = user_id` |
| `user_progress` | none | select, insert, update, delete | `auth.uid() = user_id` |
| `quiz_attempts` | none | select, insert, update, delete | `auth.uid() = user_id` |

There is no write access to content tables for any client role; content is
managed through the Supabase dashboard or the service role.

---

## 7. Deviations from the technical design

| Design | Implemented | Reason |
| --- | --- | --- |
| `user_profiles` | `user_profiles` (renamed from `profiles`) | Aligned in migration `20261211192000` |
| 10 tables | 12 tables | `art_movements` and `lesson_sections` were added to avoid free-text duplication |
| `artworks.year` | `artworks.year_created` (text) | Dates such as "c. 1503–1519" are not integers |
| Artwork → Lesson one-to-one | one-to-many | A second lesson per artwork stays possible; see §2 |
| `quiz_attempts` fields unspecified | defined in §4.4 | The design names the table but not its columns |

---

## 8. Known trade-offs

1. **`quiz_options.is_correct` is readable by anonymous users.** The quiz is
   graded in the browser (T07.17), so the client needs the answer key, which
   means a determined user can read it. Acceptable for an MVP learning quiz; a
   later option is a grading function (`security definer`) that returns only the
   result.
2. **`updated_at` is not maintained by a trigger.** Any update must set it
   explicitly. A shared `set_updated_at()` trigger would remove that burden.
3. **`answers` in `quiz_attempts` is schemaless JSON.** Only the array shape is
   enforced; the element structure is a convention.

---

## 9. Applying the schema and regenerating types

The schema is created by the migrations in `supabase/migrations/`:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

The migrations are paired with `supabase/seed.sql`, which `supabase db reset`
loads after them. The seed recreates the current development content and is
idempotent.

After a schema change, regenerate the TypeScript types:

```bash
supabase gen types typescript --linked > src/types/database.types.ts
```

`tests/db/migrations.test.ts` applies every file in `supabase/migrations/` in
filename order to an in-memory Postgres and asserts the resulting tables,
constraints, trigger, and cascade behaviour, so a broken migration fails
`pnpm test` without touching the real project.

### Deployment status

As of 2026-12-11 the live project has all 12 tables: `user_profiles` and
`quiz_attempts` were pushed with `20261211192000_align_schema_with_design.sql`.

`20261211195000_rename_profile_constraints.sql` is still pending. It only
renames the `profiles_pkey` and `profiles_id_fkey` constraints that the table
rename left behind, and is safe to run more than once.

`src/types/database.types.ts` is stale: it still describes `profiles` and has no
`quiz_attempts` entry. Regenerate it after pushing:
