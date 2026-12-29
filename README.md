# Art, Understood.

A web application that helps people who are new to art learn how to look at famous paintings.

Each artwork has a short lesson that follows one learning sequence:

**Discover → Observe → Understand → Interact → Reflect**

Lessons take about five minutes, guide the reader through specific visual details, and end with a quiz and a reflection prompt. The application is built web first; a React Native / Expo client may reuse the same data layer later.

## Project status

This project is in early development. What exists today:

- A home page that presents one featured artwork each day.
- An Explore page listing every artwork, and an artwork detail page with its
  image, metadata, and a link into the lesson.
- A complete lesson: introduction, visual observations, context, an interactive
  quiz with explanations, and a completion screen with a reflection prompt.
- Email/password accounts: sign up with email confirmation, log in, log out, and
  an account menu in the header.
- Guest mode: guests can complete lessons, their progress is stored in the
  browser, and it is migrated into the account after logging in.
- A signed-in Collection page for saved artworks and a Learning page showing
  completed and in-progress lessons.
- A Supabase connection and Row Level Security schema (`supabase/migrations/`).
- A temporary diagnostic page at `/supabase-test` that reads from the database.

The full task breakdown lives in [development-task-list.md](development-task-list.md).
An inventory of what has actually been built, and what is still missing, is in
[docs/project-inventory.md](docs/project-inventory.md).

## Technology stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 4 (CSS-first configuration) |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Image storage | Supabase Storage (planned) |
| Validation | Zod (planned) |
| UI components | shadcn/ui (planned) |
| Package manager | pnpm 12 |
| Deployment | Vercel |

## Requirements

- **Node.js** 20.9 or newer (developed on Node 26)
- **pnpm** 12 — run `corepack enable` to activate the version pinned in `package.json`
- **Git**
- A **Supabase** project (only needed for pages that read data)

## Getting started

```bash
# 1. Install dependencies
pnpm install

# 2. Create your local environment file
cp .env.example .env.local        # macOS / Linux
Copy-Item .env.example .env.local # Windows PowerShell

# 3. Start the development server
pnpm dev
```

Open <http://localhost:3000>.

### Environment variables

`.env.local` is ignored by Git and must never be committed.

| Variable | Where it runs | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | The project URL, e.g. `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser + server | The publishable (anon) key |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Allows the server to write AI-generated content; bypasses RLS |
| `OPENAI_API_KEY` | **server only** | Key for the OpenAI-compatible API used to generate lessons |
| `OPENAI_MODEL` | server only | Model name; defaults to `deepseek-chat` |
| `OPENAI_BASE_URL` | server only | API base URL; defaults to `https://api.deepseek.com/v1` |

The two public values come from **Supabase Dashboard → Project Settings → API**.
The service role key is on the same page under the secret keys; it can read and
write every row, so it must never appear in client-side code, in a
`NEXT_PUBLIC_*` variable, or in a committed file. Without it, the app still
reads content but cannot generate new lessons.

## Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server with Turbopack on port 3000 |
| `pnpm build` | Create an optimised production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint with the Next.js core-web-vitals and TypeScript rules |
| `pnpm typecheck` | Run the TypeScript compiler without emitting files |
| `pnpm test` | Run the Vitest unit test suite once |
| `pnpm test:watch` | Run Vitest in watch mode while developing |
| `pnpm format` | Format the codebase with Prettier |
| `pnpm format:check` | Check formatting without writing changes |

Before opening a pull request, run `pnpm lint`, `pnpm typecheck`, `pnpm test`,
and `pnpm format:check`.

## Project structure

```text
art-understood/
├── src/
│   ├── app/                  # Routes and layouts (App Router)
│   │   ├── layout.tsx        # Root layout: header, main, footer
│   │   ├── page.tsx          # Home: today's featured artwork
│   │   ├── globals.css       # Tailwind entry point and theme tokens
│   │   ├── explore/          # Artwork list
│   │   ├── artworks/[id]/    # Artwork detail, save, lesson entry
│   │   ├── lessons/[id]/     # intro, observe, understand, quiz, complete
│   │   ├── collection/       # Saved artworks
│   │   ├── learning/         # Lesson progress
│   │   ├── (auth)/           # /login and /signup pages
│   │   ├── auth/callback/    # Email confirmation return point
│   │   └── supabase-test/    # Temporary database connectivity check
│   ├── components/
│   │   ├── ui/               # shadcn/ui primitives (Button, Card, Badge, Input, Label)
│   │   ├── auth/             # Login and sign-up forms
│   │   ├── guest/            # Guest progress migrator
│   │   ├── home/             # Guest "Continue learning" list
│   │   ├── layout/           # Header, footer, navigation, account menu
│   │   ├── artwork/          # Artwork card, image, favorite button
│   │   ├── lesson/           # Lesson layout, nav, quiz player, step indicator
│   │   └── common/           # Loading, empty, and error states
│   ├── lib/
│   │   ├── ai/               # AI lesson generation and its schema
│   │   ├── auth/             # Session helpers, server actions, redirect rules
│   │   ├── favorites/        # Favorite server action and its types
│   │   ├── guest/            # Guest progress schema, storage, routes, actions
│   │   ├── progress/         # Lesson completion server action and its types
│   │   ├── supabase/         # Supabase clients, env, proxy session refresh
│   │   ├── utils/            # cn() and error helpers
│   │   ├── constants/        # Site metadata and navigation
│   │   └── validation/       # Zod schemas
│   ├── services/             # Database reads and writes
│   ├── types/                # Generated database types and domain models
│   └── proxy.ts              # Refreshes the session and guards routes
├── supabase/
│   ├── migrations/           # SQL schema and RLS policies
│   ├── seed.sql              # Development seed data (run by `supabase db reset`)
│   └── config.jsonc          # Supabase CLI configuration
├── public/
│   └── artworks/             # Artwork images
├── tests/
│   ├── db/                   # Migration, RLS, and seed tests (PGlite)
│   ├── services/             # Service layer tests
│   ├── components/           # React component tests (jsdom + Testing Library)
│   └── lib/                  # Validation and Supabase helper tests
├── docs/
│   └── project-inventory.md  # What has been built so far
└── ...
```

## Data access

Supabase access happens in two layers. The clients live in `src/lib/supabase/`;
everything a page needs from the database lives in `src/services/`.

| Module | Use it from | Purpose |
| --- | --- | --- |
| `lib/supabase/env.ts` | anywhere | Reads and validates the two public variables, throwing a helpful error when one is missing |
| `lib/supabase/client.ts` | Client Components | `createClient()` returns the shared browser client |
| `lib/supabase/server.ts` | Server Components, Server Actions, Route Handlers | `await createClient()` returns a per-request client that carries the user's cookies |
| `services/artworks.ts` | pages | `listArtworks`, `getArtworkById` |
| `services/artists.ts` | pages | `listArtists`, `getArtistBySlug` |
| `services/lessons.ts` | pages | `listPublishedLessons`, `getLessonById` (lesson, steps, observations, quiz in one call) |
| `services/favorites.ts` | pages and actions | `listFavoriteArtworks`, `addFavorite`, `removeFavorite`, `isFavorited` |
| `services/progress.ts` | pages and actions | `getProgressForUser`, `getLessonProgress`, `saveProgress`, `markLessonComplete` |
| `services/quiz.ts` | pages and actions | `getQuizForLesson`, `gradeQuiz`, `saveQuizAttempt`, `listQuizAttempts` |

Services take the client as their first argument rather than importing a
singleton, so the same function works on the server and in the browser and can be
tested with a stand-in client. They return the `Result` type from
`src/lib/result.ts` and never throw for a failed query:

```ts
const result = await listArtworks(supabase, { limit: 6 });

if (!result.ok) {
  // result.error is the message from Postgres or the network
} else {
  // result.data is an ArtworkCard[]
}
```

`src/types/domain.ts` defines the shapes services return — camelCased and flat,
so components never see raw column names or PostgREST join nesting.

## Authentication

Accounts use **Supabase Auth with email and password** — the only provider
enabled in the project. This is the login method chosen for the MVP; the
technical design leaves it open.

- `/signup` creates an account with a display name, email, and password. The
  display name goes into the user metadata, and the existing `handle_new_user`
  trigger copies it into `user_profiles`.
- Email confirmation is required by the project, so a successful sign-up shows
  "check your inbox". The confirmation link returns through `/auth/callback`,
  which exchanges the code for a session.
- `/login` signs in and returns to the `next` path when one was supplied.
- The header account menu shows **Log in / Sign up** for guests, or the display
  name and **Log out** for signed-in users.
- `src/proxy.ts` runs `updateSession` on every request: it refreshes the
  Supabase cookies, sends guests from `/collection` and `/learning` to
  `/login?next=…`, and sends signed-in users away from the login and sign-up
  pages.
- Server code uses `getCurrentUser()` / `requireUser(nextPath)` from
  `src/lib/auth/session.ts`. Redirect targets are sanitised in
  `src/lib/auth/redirect.ts` so `next` can only be a same-origin path.
- Forms validate with the Zod schemas in `src/lib/validation/auth.ts` and show
  the returned field or form errors.

Session cookies are managed by `@supabase/ssr`: Server Components read them,
Server Actions write them, and the proxy keeps them fresh. The `/collection`
and `/learning` pages themselves arrive in Phases 9 and 10; the guard and login
redirect are already in place for them.

## Guest mode

Visitors without an account can use everything except `/collection` and
`/learning`. Their lesson progress is stored only in this browser, under the
localStorage key `art-understood:guest-progress`:

- `LessonProgressTracker` records the section reached on each lesson screen.
- Finishing the quiz stores the completion and best score.
- The introduction screen shows where the guest left off, and Home lists up to
  three saved lessons under "Continue learning".
- After logging in, `GuestProgressMigration` sends the local entries to the
  `migrateGuestProgressAction` server action, which merges them into
  `user_progress` without downgrading existing server progress, and the local
  copy is removed only after that succeeds.

The data structure, merge rules, and conflict handling are documented in
[docs/guest-progress.md](docs/guest-progress.md).

## Favorites and learning progress

Signed-in users can save artworks and see their lesson progress.

- On an artwork page, `FavoriteButton` shows **Save** / **Saved** and posts to
  `setFavoriteAction`, which adds or removes the row in `favorites` for the
  current user. Guests see **Log in to save**, returning to the artwork after
  logging in.
- `/collection` lists the user's saved artworks, each with **Saved** to remove
  it, plus loading, empty, and error states.
- `/learning` lists `user_progress` rows as **In progress** (last section
  reached) or **Completed** (quiz score), each linking back to the lesson.
- Finishing a quiz while signed in calls `recordLessonCompletionAction`: it
  stores a `quiz_attempts` row and marks `user_progress` complete with the
  score. Guests' results stay in local storage until they log in.

Both pages are protected by the proxy. The full state definitions and merge
rules are in [docs/learning-progress.md](docs/learning-progress.md).

## Daily featured artwork

The home page shows one artwork per day. The rule is deliberately boring and
needs no cron job: artworks are ordered by `created_at` then `id`, and the page
picks `days-since-epoch % artwork-count`. The counter is computed in **UTC**, so
every visitor sees the same artwork on the same calendar day regardless of the
server's time zone, and every artwork comes up once per cycle.

`pickDailyArtwork` and `dayIndex` in `src/services/daily-artwork.ts` are pure
functions, covered by unit tests for determinism, rotation, wrapping, and the
empty collection.

## Lesson flow

A lesson is five screens under `/lessons/{lessonId}/`, and each screen reads a
different part of the lesson record:

| Screen | Route | Content |
| --- | --- | --- |
| Introduction | `/intro` | `lessons.introduction` and `lessons.significance` |
| Observe | `/observe` | the `observe` section plus the three `observations` |
| Understand | `/understand` | every `lesson_sections` row of type `understand` |
| Quiz | `/quiz` | `quiz_questions` with their `quiz_options` |
| Completion | `/complete` | the `reflect` section and the quiz result |

The step indicator maps the five database section types (`discover`, `observe`,
`understand`, `interact`, `reflect`) onto those screens, with the quiz as
`interact` and completion as `reflect`.

The quiz shows one question at a time, gives immediate feedback with the
question's explanation, and is graded by `gradeQuiz` in
`src/services/quiz.ts` — the same function the unit tests exercise. Because
authentication arrives in Phase 8, the result is handed to the completion screen
in the query string (`?score=67&correct=2&total=3`); persisting attempts with
`saveQuizAttempt` is wired once there is a signed-in user.

## AI-generated lesson content

When an artwork has no lesson yet, opening its detail page generates the lesson
once and stores it; every later visit reads the stored rows and does not call the
model again.

- **Trigger:** `/artworks/[id]` calls `ensureArtworkContent` when the artwork has
  no `lessons` row.
- **Generation:** `src/lib/ai/generate-artwork-content.ts` sends the title and
  artist to the configured OpenAI-compatible API and validates the JSON response
  with the Zod schema in `src/lib/ai/artwork-schema.ts`.
- **Persistence:** `src/services/artwork-content.ts` writes the result to
  `artwork` fields, `artists`, `art_movements`, `lessons`, `lesson_sections`,
  `observations`, `quiz_questions`, and `quiz_options`. Existing artists and
  movements are reused, not overwritten. If a later write fails, the newly
  created lesson is deleted so the artwork stays retryable.
- **Skip rule:** a lesson row for the artwork is the signal that content exists;
  no AI request is made.
- **Failure:** a model or database error is logged and the artwork page still
  renders from the data it already has.

The prompt asks for Simplified Chinese lesson text, so generated content renders
in Chinese alongside the English interface labels.

This needs `SUPABASE_SERVICE_ROLE_KEY` because Row Level Security only grants
content-table reads to `anon` and `authenticated`. The admin client lives in
`src/lib/supabase/admin.ts` and is only ever imported by server code.

## Testing

Unit tests use [Vitest](https://vitest.dev) and live in the `tests/` folder,
mirroring the source tree — for example `tests/services/artworks.test.ts`
covers `src/services/artworks.ts`. They import the module under test through the
`@/` alias, so test files never depend on relative paths.

Database tests in `tests/db/` execute the real SQL in `supabase/migrations/`
against an in-memory Postgres ([PGlite](https://pglite.dev)), using a small stub
of Supabase's `auth` schema. They fail if a migration stops applying, if a table
or constraint disappears, or if a policy-relevant rule such as the cascade
behaviour changes.

Component tests in `tests/components/` render with Testing Library in jsdom.
They cover the shared loading, empty, and error states, the artwork card, the
header navigation, and the lesson step indicator.

```bash
pnpm test        # single run
pnpm test:watch  # watch mode
```

## UI components

The project follows the [shadcn/ui](https://ui.shadcn.com) convention: components
are copied into the repository rather than installed as a package, so they can be
edited freely.

- `components.json` holds the shadcn configuration (style, aliases, CSS file).
- `src/lib/utils/cn.ts` merges Tailwind classes and is used by every component.
- `src/components/ui/` holds the primitives in use: `Button`, `Card`, `Badge`.
- Theme tokens (`--primary`, `--muted`, `--border`, …) are declared in
  `src/app/globals.css` and exposed through `@theme inline`, so components use
  `bg-primary` and `text-muted-foreground` instead of raw hex values.

Add a component by copying it from the shadcn documentation into
`src/components/ui/`, or with the CLI:

```bash
pnpm dlx shadcn@latest add dialog
```

`Button` intentionally does not implement `asChild`: style a `next/link` with
`buttonVariants()` rather than nesting interactive elements.

## Styling

The project uses **Tailwind CSS 4**, which is configured in CSS rather than in a
JavaScript config file:

- `src/app/globals.css` starts with `@import "tailwindcss";` and customises the
  theme with `@theme`.
- `next.config.ts` registers `@tailwindcss/turbopack` as a loader for `*.css`.

Because styling is wired through Turbopack, a build that uses the webpack
bundler instead (`next build --webpack`) will not process Tailwind utilities.
There is intentionally no `tailwind.config.js` and no PostCSS configuration.

## Code formatting

Formatting is enforced with Prettier and [`.editorconfig`](.editorconfig):

- 2-space indentation, double quotes, semicolons, trailing commas, 80 columns.
- `prettier-plugin-tailwindcss` sorts Tailwind class names automatically.
- ESLint stylistic rules that would conflict with Prettier are disabled through
  `eslint-config-prettier`.
- Generated files, the lockfile, static assets, and Markdown documents are
  excluded in [`.prettierignore`](.prettierignore).

## Database

Schema changes live in `supabase/migrations/` and are applied with the Supabase
CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

`supabase/seed.sql` holds the development content — 10 artworks with their
published lessons, observations, and quiz questions. It is loaded automatically
by `supabase db reset` (configured in `supabase/config.jsonc`) and is safe to
apply more than once.

Row Level Security is enabled for every table. Public learning content is
readable by anonymous visitors; profiles, favourites, progress, and quiz
attempts are restricted to their owner. The complete data dictionary lives in
[docs/database-schema.md](docs/database-schema.md).

## Documentation

| Document | Purpose |
| --- | --- |
| [technical-design.md](technical-design.md) | Architecture, data model, and page list |
| [product-design.md](product-design.md) | Product scope, content, and UX decisions |
| [development-task-list.md](development-task-list.md) | Phased task list and current status |
| [docs/database-schema.md](docs/database-schema.md) | Data dictionary, relationships, and RLS policies |
| [docs/security.md](docs/security.md) | Secret handling and data-access rules |
| [docs/guest-progress.md](docs/guest-progress.md) | Guest progress structure and account migration rules |
| [docs/learning-progress.md](docs/learning-progress.md) | Progress states, favorites, and the Collection/Learning pages |
| [docs/project-inventory.md](docs/project-inventory.md) | Inventory of existing implementation |
