# Security Notes

**Reviewed:** 2026-12-11
**Scope:** secret handling and data access for the MVP.

This document records the sensitive-key review (**T03.20**) and the rules that
keep the Supabase credentials safe as the application grows.

---

## 1. Keys in use

| Key | Where it lives | Client-safe? |
| --- | --- | --- |
| Project URL (`NEXT_PUBLIC_SUPABASE_URL`) | `.env.local`, Vercel environment | Yes — public by design |
| Publishable key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | `.env.local`, Vercel environment | Yes — it only identifies the project to PostgREST |
| Service role key | **Not present anywhere in this repository** | No — bypasses every RLS policy |
| Database password | Not stored in the repository | No |

The configured publishable key is a new-style `sb_publishable_…` key, not a
legacy JWT, so it carries no role claims that could be mistaken for elevated
access.

The service role key is only needed for administrative scripts, and only ever
on the server. If one is added later it must be named **without** the
`NEXT_PUBLIC_` prefix, because Next.js inlines every `NEXT_PUBLIC_*` variable
into the browser bundle.

## 2. Checks performed

| Check | Command | Result |
| --- | --- | --- |
| No service-role reference in application code | search `src/` for `service_role`, `SERVICE_ROLE`, `SECRET_KEY` | ✅ no matches |
| Only public variables reach the browser | search `src/` for `process.env.*` | ✅ only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| No secret leaked into the client bundle | search `.next/static/**/*.js` for `service_role` | ✅ no matches |
| `.env.local` never committed | `git log --all -- .env.local` | ✅ never committed |
| Only the example file is tracked | `git ls-files` filtered to `.env` | ✅ `.env.example` only |
| `.env.local` cannot be committed by accident | `.gitignore` | ✅ `.env*` with an explicit `!.env.example` |
| User tables are protected | `tests/db/rls.test.ts` | ✅ guests cannot read them; users see and write only their own rows |
| Shared content is read-only for clients | `tests/db/rls.test.ts` | ✅ signed-in users cannot insert artworks |

## 3. Row Level Security is the real boundary

The publishable key is embedded in the browser bundle, so it is public. What
protects user data is RLS, not the key:

- Every table has RLS enabled (`tests/db/schema.test.ts` asserts this).
- Guests can read only published lessons and their content.
- Profiles, favourites, progress, and quiz attempts are readable and writable
  only by their owner.
- Content tables accept no writes from `anon` or `authenticated`; content is
  managed through the dashboard or the service role.

The policy matrix is documented in
[database-schema.md §6](database-schema.md).

## 4. Known trade-offs

1. **`quiz_options.is_correct` is readable by guests.** The quiz is graded in the
   browser, so the answer key must reach the client. A determined user can read
   it. Acceptable for a learning quiz; the mitigation is a server-side grading
   function later.
2. **No rate limiting or abuse protection yet.** Public REST endpoints are open
   to anyone with the publishable key. Supabase's built-in rate limits apply, and
   Vercel sits in front of the app, but there is no application-level protection.
3. **No Content Security Policy yet.** Worth adding when the UI stabilises.

## 5. If a key is exposed

1. Rotate it in **Supabase Dashboard → Project Settings → API**. Rotating the
   publishable key invalidates the old one immediately.
2. Update `.env.local` and the Vercel environment variables.
3. If a service-role key was exposed, rotate it first, then review the database
   for unexpected writes.
4. Do not try to "fix" a leaked secret by rewriting Git history alone; rotate it.
