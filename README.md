# Art, Understood.

A web application that helps people who are new to art learn how to look at famous paintings.

Each artwork has a short lesson that follows one learning sequence:

**Discover → Observe → Understand → Interact → Reflect**

Lessons take about five minutes, guide the reader through specific visual details, and end with a quiz and a reflection prompt. The application is built web first; a React Native / Expo client may reuse the same data layer later.

## Project status

This project is in early development. What exists today:

- A Next.js App Router project with a placeholder home page.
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

`.env.local` is ignored by Git and must never be committed. Fill in both values
from **Supabase Dashboard → Project Settings → API**:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The project URL, e.g. `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The publishable (anon) key |

Only public keys belong in this file. The Supabase **service role key** must never
appear in client-side code or in any committed file.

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
│   │   ├── layout.tsx        # Root layout, loads global styles
│   │   ├── page.tsx          # Home page
│   │   ├── globals.css       # Tailwind entry point and theme tokens
│   │   └── supabase-test/    # Temporary database connectivity check
│   ├── lib/
│   │   └── supabase/         # Supabase clients, environment access, queries
│   └── types/
│       └── database.types.ts # Generated Supabase database types
├── supabase/
│   ├── migrations/           # SQL schema and RLS policies
│   ├── seed.sql              # Development seed data (run by `supabase db reset`)
│   └── config.jsonc          # Supabase CLI configuration
├── public/
│   └── artworks/             # Artwork images
├── tests/
│   ├── db/                   # Migration and constraint tests (PGlite)
│   └── lib/supabase/         # Unit tests, mirroring the src/ tree
├── docs/
│   └── project-inventory.md  # What has been built so far
└── ...
```

Directories for shared components (`src/components/`), services
(`src/services/`), and utilities (`src/lib/utils/`) will be added in Phase 5.

## Data access

All Supabase access goes through `src/lib/supabase/`:

| Module | Use it from | Purpose |
| --- | --- | --- |
| `env.ts` | anywhere | Reads and validates the two public variables, throwing a helpful error when one is missing |
| `client.ts` | Client Components | `createClient()` returns the shared browser client |
| `server.ts` | Server Components, Server Actions, Route Handlers | `await createClient()` returns a per-request client that carries the user's cookies |
| `queries.ts` | server or browser | Read helpers such as `listArtworks` and `getArtworkById` |

`env.ts` deliberately reads `process.env.NEXT_PUBLIC_SUPABASE_URL` and
`process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` literally: Next.js only
inlines public variables that are referenced statically.

Query helpers take the client as their first argument instead of importing one,
so the same helper works on both sides and can be unit tested with a stand-in
client. They never throw for a failed query; they return a discriminated result:

```ts
const result = await listArtworks(supabase, { limit: 5 });

if (!result.ok) {
  // result.error is the message from Postgres or the network
} else {
  // result.data is the list of artworks
}
```

## Testing

Unit tests use [Vitest](https://vitest.dev) and live in the `tests/` folder,
mirroring the source tree — for example `tests/lib/supabase/queries.test.ts`
covers `src/lib/supabase/queries.ts`. They import the module under test through
the `@/` alias, so test files never depend on relative paths.

Database tests in `tests/db/` execute the real SQL in `supabase/migrations/`
against an in-memory Postgres ([PGlite](https://pglite.dev)), using a small stub
of Supabase's `auth` schema. They fail if a migration stops applying, if a table
or constraint disappears, or if a policy-relevant rule such as the cascade
behaviour changes. The suite covers the Supabase environment validation, both
client factories, and the query helpers, including their failure paths.

```bash
pnpm test        # single run
pnpm test:watch  # watch mode
```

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
| [docs/project-inventory.md](docs/project-inventory.md) | Inventory of existing implementation |
