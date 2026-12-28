import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";

const supabaseDir = join(process.cwd(), "supabase");
const migrationsDir = join(supabaseDir, "migrations");

/**
 * Minimal stand-in for the parts of a Supabase project the migrations depend
 * on: the `auth` schema, the `auth.users` table the foreign keys point at, the
 * `auth.uid()` helper used by the RLS policies, and the three API roles.
 *
 * Supabase reads the signed-in user from the `request.jwt.claims` setting.
 * This stub reads the simpler `request.jwt.claim.sub` setting, which the tests
 * set to switch identity.
 */
const SUPABASE_STUB = `
  create schema if not exists auth;

  create table auth.users (
    id uuid primary key,
    raw_user_meta_data jsonb
  );

  create or replace function auth.uid()
  returns uuid
  language sql
  stable
  as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;

  create role anon;
  create role authenticated;
  -- Supabase's service role bypasses RLS but still needs table privileges.
  create role service_role bypassrls;

  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
`;

/** Migration filenames in the order they must be applied. */
export function migrationFiles(): string[] {
  return readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();
}

/** Apply every migration to an open database. */
export async function applyMigrations(db: PGlite): Promise<void> {
  for (const file of migrationFiles()) {
    await db.exec(readFileSync(join(migrationsDir, file), "utf8"));
  }
}

/** Apply `supabase/seed.sql`, the same file `supabase db reset` runs. */
export async function applySeed(db: PGlite): Promise<void> {
  await db.exec(readFileSync(join(supabaseDir, "seed.sql"), "utf8"));
}

/**
 * Create an in-memory Postgres with the Supabase stub and all migrations
 * applied, optionally followed by the seed data.
 */
export async function createDatabase(
  options: { seed?: boolean } = {},
): Promise<PGlite> {
  const db = new PGlite();

  await db.exec(SUPABASE_STUB);
  await applyMigrations(db);

  if (options.seed) {
    await applySeed(db);
  }

  return db;
}

/** Switch to a Postgres role, optionally impersonating a given auth user. */
export async function actAs(
  db: PGlite,
  role: "anon" | "authenticated" | "service_role",
  userId?: string,
): Promise<void> {
  await db.exec(`set role ${role};`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [
    userId ?? "",
  ]);
}

/** Return to the owning role, which bypasses RLS. */
export async function actAsOwner(db: PGlite): Promise<void> {
  await db.exec(`reset role;`);
  await db.query(`select set_config('request.jwt.claim.sub', '', false)`);
}

/** Create an auth user (and, through the trigger, a profile). */
export async function createUser(
  db: PGlite,
  displayName: string,
): Promise<string> {
  const id = crypto.randomUUID();

  await db.query(
    `insert into auth.users (id, raw_user_meta_data) values ($1, $2)`,
    [id, JSON.stringify({ display_name: displayName })],
  );

  return id;
}

/** Create an artist, artwork, and lesson so tests have something to hang on. */
export async function createLesson(
  db: PGlite,
): Promise<{ lessonId: string; artworkId: string }> {
  const suffix = crypto.randomUUID();

  const artist = await db.query<{ id: string }>(
    `insert into public.artists (name, slug) values ('Test Artist', $1) returning id`,
    [`artist-${suffix}`],
  );

  const artwork = await db.query<{ id: string }>(
    `insert into public.artworks (title, slug, artist_id)
     values ('Test Artwork', $1, $2)
     returning id`,
    [`artwork-${suffix}`, artist.rows[0].id],
  );

  const lesson = await db.query<{ id: string }>(
    `insert into public.lessons (artwork_id, title, slug, introduction, significance)
     values ($1, 'Test Lesson', $2, 'Intro', 'Significance')
     returning id`,
    [artwork.rows[0].id, `lesson-${suffix}`],
  );

  return { lessonId: lesson.rows[0].id, artworkId: artwork.rows[0].id };
}
