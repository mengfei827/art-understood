# Existing Implementation Inventory

**Reviewed:** 2026-12-11
**Purpose:** Record what already exists in the repository so later phases do not
rebuild it. Produced for task **T00.07 — Review Existing Pages**.

Related documents: [technical-design.md](../technical-design.md),
[product-design.md](../product-design.md),
[development-task-list.md](../development-task-list.md).

---

## 1. Routes

| Route | File | State | Notes |
| --- | --- | --- | --- |
| `/` | `src/app/page.tsx` | Implemented (Phase 6) | Today's featured artwork, chosen by the daily rotation rule. |
| `/explore` | `src/app/explore/page.tsx` | Implemented (Phase 6) | Grid of every artwork with loading, empty, and error states. |
| `/artworks/[id]` | `src/app/artworks/[id]/page.tsx` | Implemented (Phase 6) | Image, metadata, provenance, artwork not-found screen, lesson entry point. |
| `/lessons/[id]/intro` | `src/app/lessons/[id]/intro/page.tsx` | Implemented (Phase 7) | Artwork introduction and "why it is famous". |
| `/lessons/[id]/observe` | `src/app/lessons/[id]/observe/page.tsx` | Implemented (Phase 7) | Three numbered visual observations. |
| `/lessons/[id]/understand` | `src/app/lessons/[id]/understand/page.tsx` | Implemented (Phase 7) | Historical and artistic context from `lesson_sections`. |
| `/lessons/[id]/quiz` | `src/app/lessons/[id]/quiz/page.tsx` | Implemented (Phase 7) | One question at a time with immediate feedback and explanations. |
| `/lessons/[id]/complete` | `src/app/lessons/[id]/complete/page.tsx` | Implemented (Phase 7) | Quiz score, reflection prompt, next-step links. |
| `/login` | `src/app/(auth)/login/page.tsx` | Implemented (Phase 8) | Email/password form, optional `next` redirect and notice. |
| `/signup` | `src/app/(auth)/signup/page.tsx` | Implemented (Phase 8) | Registration form with display name, email, password. |
| `/auth/callback` | `src/app/auth/callback/route.ts` | Implemented (Phase 8) | Exchanges the email-confirmation code for a session. |
| `/collection` | `src/app/collection/page.tsx` | Implemented (Phase 10) | The signed-in user's saved artworks with remove buttons and states. |
| `/learning` | `src/app/learning/page.tsx` | Implemented (Phase 10) | The signed-in user's in-progress and completed lessons. |
| `/supabase-test` | `src/app/supabase-test/page.tsx` | Implemented (temporary) | Diagnostic page that reads five artwork rows. Remove before launch. |

Every route in the technical design now exists. Guests are sent from
`/collection` and `/learning` to `/login?next=…` by `src/proxy.ts`.

Route-level files present: `src/app/artworks/[id]/not-found.tsx` and
`src/app/lessons/[id]/not-found.tsx`; `src/proxy.ts` refreshes the Supabase
session and applies route guards. There is no `error.tsx`, `loading.tsx`,
`sitemap.ts`, or `robots.ts` yet.

### `/` — Home

- Server Component. The static shell renders a small header; the featured
  artwork streams inside a `<Suspense>` boundary with a loading state.
- Calls `connection()` so the section renders per request, then
  `getDailyFeaturedArtwork` from `src/services/daily-artwork.ts`.
- Shows the artwork image, title, artist, year, introduction (the lesson
  introduction, falling back to the artwork description), a "Start the lesson"
  link when a published lesson exists, and an image-source credit.
- Error state offers a link to Explore; an empty collection shows an empty state.

### `/explore`

- Lists every artwork newest first using `listArtworks`.
- Responsive grid: one column on mobile, two at `sm`, three at `lg`.
- Loading state inside `<Suspense>`; empty and error states with actions.

### `/artworks/[id]`

- Breadcrumb, large image, title, artist, year, medium, dimensions, movement,
  collection link, description, and image licence/attribution/source.
- Shows the artist biography when one is recorded.
- "Start the lesson · N min" when the artwork has a published lesson, otherwise
  a "Lesson coming soon" badge.
- A missing id renders the route's `not-found.tsx`. Because the route streams,
  the HTTP status is 200 even for that screen (see §8).

### `/supabase-test` — Database connectivity check

- Server Component wrapped in `<Suspense>` with a "Connecting to Supabase…"
  fallback.
- Calls `createClient()` from `src/lib/supabase/server.ts` and `listArtworks`.
- Renders three states: error, empty, and a list of artwork titles.
- Not linked from anywhere; reachable only by typing the URL.

## 2. Layout and shared components

| Item | Status |
| --- | --- |
| Root layout (`src/app/layout.tsx`) | Implemented: skip link, header, main, footer |
| Reusable components | `src/components/` — organized under `ui`, `auth`, `guest`, `home`, `layout`, `artwork`, `lesson`, `common` |
| Header / navigation | Implemented (sticky, responsive, active link) |
| Loading, empty, or error components | `LoadingState`, `EmptyState`, `ErrorState` |

The root layout:

- Loads `globals.css`.
- Loads Geist Sans and Geist Mono through `next/font/google` and exposes them as
  `--font-geist-sans` and `--font-geist-mono`; `body` uses the sans family.
- Applies `h-full antialiased` to `<html>` and `min-h-full flex flex-col` to
  `<body>`.
- Sets real metadata: a title template and the site description.

## 3. Data access layer

Supabase clients live in `src/lib/supabase/`; every query a page needs lives in
`src/services/` (Phase 5).

| File | Purpose | State |
| --- | --- | --- |
| `src/lib/supabase/env.ts` | Reads and validates the two public variables; throws `MissingSupabaseEnvError` | Working (Phase 2, T02.01) |
| `src/lib/supabase/client.ts` | Browser client via `createBrowserClient` from `@supabase/ssr` | Working (Phase 2, T02.01) |
| `src/lib/supabase/server.ts` | Server client via `createServerClient` from `@supabase/ssr`, cookie `getAll` / `setAll` | Working (Phase 2, T02.02) |
| `src/services/artworks.ts` | `listArtworks`, `getArtworkById` | Working (Phase 5, T05.08) |
| `src/services/artists.ts` | `listArtists`, `getArtistBySlug` | Working (Phase 5, T05.07) |
| `src/services/lessons.ts` | `listPublishedLessons`, `getLessonById` (lesson + steps + observations + quiz) | Working (Phase 5, T05.09) |
| `src/services/favorites.ts` | `listFavoriteArtworks`, `addFavorite`, `removeFavorite`, `isFavorited` | Working (Phase 5, T05.10) |
| `src/services/progress.ts` | `getProgressForUser`, `getLessonProgress`, `saveProgress`, `markLessonComplete` | Working (Phase 5, T05.11) |
| `src/services/quiz.ts` | `getQuizForLesson`, `gradeQuiz`, `saveQuizAttempt`, `listQuizAttempts` | Working (Phase 5, T05.12) |
| `src/lib/supabase/admin.ts` | Service-role client for content writes; returns null when `SUPABASE_SERVICE_ROLE_KEY` is missing | Working |
| `src/lib/ai/generate-artwork-content.ts` | Calls the configured OpenAI-compatible API and validates the lesson JSON with Zod | Working |
| `src/services/artwork-content.ts` | `ensureArtworkContent` / `persistArtworkContent`: generate once when an artwork has no lesson, write artwork fields, artist, movement, lesson, sections, observations, and quiz | Working |

Notes:

- The browser client previously read `EXPO_PUBLIC_*` variables, which Next.js
  never exposes. It now reads the `NEXT_PUBLIC_*` pair through `env.ts`.
- `server.ts` swallows cookie-write errors in a `try/catch` and expects a
  Next.js proxy to refresh sessions once authentication exists.
- The Phase 2 stop-gap `src/lib/supabase/queries.ts` (which replaced
  `database.ts`) was superseded by the service modules and deleted.
- Services accept the client as an argument rather than importing a singleton,
  so both the browser and server clients can use them and they can be tested
  with a stand-in client.
- Services return `Result<T>` from `src/lib/result.ts` and never throw for a
  failed query.

## 3b. Interface layer

| Path | Contents |
| --- | --- |
| `src/components/ui/` | shadcn/ui primitives: `Button`, `Card`, `Badge`, `Input`, `Label` |
| `src/components/auth/` | `LoginForm`, `SignUpForm` (client, `useActionState`) |
| `src/components/layout/` | `SiteHeader`, `SiteFooter`, `NavLink`, `AuthMenu` / `AuthMenuView` |
| `src/components/artwork/` | `ArtworkCard`, `ArtworkImage`, `FavoriteButton` |
| `src/components/guest/` | `GuestProgressMigrator` (client); `GuestProgressMigration` (server, mounted in the root layout) |
| `src/components/home/` | `GuestContinueLearning` (home-page local progress list) |
| `src/components/lesson/` | `LessonStepIndicator`, `LessonLayout`, `LessonScreen`, `LessonNav`, `QuizPlayer` (client), `LessonProgressTracker`, `GuestProgressNotice` |
| `src/components/common/` | `LoadingState`, `EmptyState`, `ErrorState` |
| `src/lib/utils/` | `cn()` and `toErrorMessage()` |
| `src/lib/constants/` | Site metadata, main navigation, lesson steps, layout tokens |
| `src/lib/validation/` | Zod schemas for primitives, auth, and learning actions |
| `src/types/domain.ts` | Camel-cased shapes returned by the services |

## 4. Types

- `src/types/database.types.ts` — generated Supabase types, 594 lines, covering
  every table and the 11 foreign-key relationships. `__InternalSupabase`
  records `PostgrestVersion: "14.18"`.
- No hand-written domain types (Artist, Artwork, Lesson) exist yet. Those belong
  to **T05.05**.

## 5. Database

- Two migrations:
  - `supabase/migrations/20261126092735_create_art_app_schema.sql` — the
    original schema, **applied** to the live project.
  - `supabase/migrations/20261211192000_align_schema_with_design.sql` —
    renames `profiles` to `user_profiles`, adds the missing `interact` section
    type, and creates `quiz_attempts`. **Applied** to the live project on
    2026-12-11.
  - `supabase/migrations/20261211195000_rename_profile_constraints.sql` —
    renames the `profiles_*` constraints that the table rename left behind.
    **Not yet pushed.**
- `src/types/database.types.ts` is stale: it still describes `profiles` and has
  no `quiz_attempts`. Regenerate it with
  `supabase gen types typescript --linked > src/types/database.types.ts`.
- `supabase/seed.sql` recreates the development content — 9 artists,
  9 movements, 10 artworks, 10 published lessons, 40 lesson sections,
  30 observations, 10 quiz questions, and 30 quiz options. It is loaded by
  `supabase db reset` and is idempotent.
- The original migration's leading `drop table if exists public.artworks;`
  statement is now commented out, so re-running it no longer destroys artwork
  rows.
- Supabase CLI project is linked (`supabase/.temp/linked-project.json`), and
  `supabase/config.jsonc` is present.
- The full data dictionary — every column, type, default, constraint, index,
  relationship, and RLS policy — is in
  [database-schema.md](database-schema.md).

### Tables (12 total)

Live (11): `artists`, `art_movements`, `artworks`, `lessons`, `lesson_sections`,
`observations`, `quiz_questions`, `quiz_options`, `profiles`, `favorites`,
`user_progress`.

Pending the second migration (2): `user_profiles` (renamed from `profiles`) and
`quiz_attempts`.

### Differences from the design documents

| Design document says | Implemented |
| --- | --- |
| `user_profiles` | `user_profiles` (rename authored, pending push) |
| `quiz_attempts` (quiz results) | Created in the second migration |
| — | `art_movements` (extra) |
| — | `lesson_sections` (extra) |
| `artworks.year` | `artworks.year_created` (type `text`, documented in the schema doc) |

### Security

- RLS is enabled on every table, including `quiz_attempts`.
- Public read policies cover artists, movements, artworks, published lessons,
  and the published lesson's sections, observations, questions, and options.
- Owner-only policies cover `user_profiles` (select/update), `favorites`
  (select/insert/delete), `user_progress` (select/insert/update/delete), and
  `quiz_attempts` (select/insert/update/delete).
- `public.handle_new_user()` plus an `auth.users` trigger creates a profile on
  sign-up.
- No service-role key appears anywhere in the repository.

## 6. Static assets

- `public/artworks/` — five JPEGs already collected, **currently untracked in
  Git**: `girl-with-a-pearl-earring.jpg`, `mona-lisa-leonardo-da-vinci.jpg`,
  `starry-night.jpg`, `the-last-supper-leonardo-da-vinci.jpg`,
  `the-scream.jpg`. No license or attribution metadata is recorded for them yet
  (**T04.05**).
- `public/` still contains the unused create-next-app SVGs (`file.svg`,
  `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
- `src/app/favicon.ico` is still the default icon.

## 7. Tooling and configuration

| Area | State |
| --- | --- |
| Next.js | 16.4.6, App Router, `src/` directory, Turbopack |
| React | 19.3.0 |
| TypeScript | 5.x, `strict: true`, `@/*` alias to `./src/*` |
| Tailwind CSS | 4.3.3, CSS-first, loaded via the `@tailwindcss/turbopack` loader |
| ESLint | 9 flat config, `eslint-config-next` + `eslint-config-prettier` |
| Prettier | 3.x with `prettier-plugin-tailwindcss` (Phase 1, T01.03) |
| Tests | Vitest 5 configured (`pnpm test`); 272 tests across `tests/lib` (validation, AI, auth, guest, lesson, Supabase helpers), `tests/services`, `tests/components` (jsdom), and `tests/db` (PGlite) |
| Package manager | pnpm 12.23.0 via `packageManager` |

`next.config.ts` enables `cacheComponents`, `partialPrefetching`, and the
experimental `agentFeedback` flag, and registers the Tailwind Turbopack loader
for `*.css`.

## 8. Issues carried into later phases

1. `/supabase-test` is a temporary page and must be removed before launch.
2. `public/artworks/` is not committed, so a fresh clone has no artwork images.
3. `@tailwindcss/cli` is an unused runtime dependency that also pulls a second
   copy of `tailwindcss` (4.3.5 alongside 4.3.3).
4. **Seed content repeats itself.** In every seeded lesson the `discover` section
   duplicates `lessons.introduction` and the `understand` section duplicates
   `lessons.significance`, so a learner reads the same paragraph on the intro and
   understand screens. That is a content fix for the Phase 4 review (T04.13),
   not a code defect.
5. A missing artwork or lesson renders the correct not-found screen but with
   HTTP 200, because the routes stream under `cacheComponents`. Restoring a 404
   status needs the route to resolve before streaming.
6. `supabase/migrations/20261228215000_grant_service_role_privileges.sql` grants
   `service_role` access to the four user tables; it is written but not yet
   pushed. The app does not use the service role on user tables, so nothing is
   blocked by it.
7. The theme has no dark palette; `globals.css` defines a single warm light
   palette. A dark theme needs its own token values before it is re-enabled.
8. `quiz_options.is_correct` is readable by guests (documented in
   `docs/security.md`); server-side grading would need a database function.
9. Signed-in progress is written when a quiz is completed; section-by-section
   `last_section` updates are not recorded for signed-in users yet. Guest
   migration populates `last_section`, and the schema/service already accept it.
