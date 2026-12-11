import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { PGlite } from "@electric-sql/pglite";

import { createDatabase } from "./harness";

const TABLES = [
  "artists",
  "art_movements",
  "artworks",
  "lessons",
  "lesson_sections",
  "observations",
  "quiz_questions",
  "quiz_options",
  "user_profiles",
  "favorites",
  "user_progress",
  "quiz_attempts",
];

const FOREIGN_KEYS: Record<string, string> = {
  // 'c' cascade, 'n' set null
  artworks_artist_id_fkey: "n",
  artworks_movement_id_fkey: "n",
  lessons_artwork_id_fkey: "c",
  lesson_sections_lesson_id_fkey: "c",
  observations_lesson_id_fkey: "c",
  quiz_questions_lesson_id_fkey: "c",
  quiz_options_question_id_fkey: "c",
  favorites_user_id_fkey: "c",
  favorites_artwork_id_fkey: "c",
  user_progress_user_id_fkey: "c",
  user_progress_lesson_id_fkey: "c",
  quiz_attempts_user_id_fkey: "c",
  quiz_attempts_lesson_id_fkey: "c",
  user_profiles_id_fkey: "c",
};

const INDEXES = [
  "artworks_artist_id_idx",
  "artworks_movement_id_idx",
  "artworks_featured_idx",
  "lessons_artwork_id_idx",
  "lessons_published_idx",
  "lesson_sections_lesson_id_idx",
  "observations_lesson_id_idx",
  "quiz_questions_lesson_id_idx",
  "quiz_options_question_id_idx",
  "favorites_artwork_id_idx",
  "user_progress_user_id_idx",
  "user_progress_lesson_id_idx",
  "quiz_attempts_user_id_idx",
  "quiz_attempts_lesson_id_idx",
  "quiz_attempts_user_lesson_idx",
];

const UNIQUE_CONSTRAINTS = [
  "artists_slug_key",
  "art_movements_slug_key",
  "artworks_slug_key",
  "lessons_slug_key",
  "lesson_sections_unique_order",
  "observations_unique_order",
  "quiz_questions_unique_order",
  "quiz_options_unique_order",
  "user_progress_unique_user_lesson",
];

/** Expected number of policies per table and command. */
const POLICIES: Record<string, string[]> = {
  artists: ["SELECT"],
  art_movements: ["SELECT"],
  artworks: ["SELECT"],
  lessons: ["SELECT"],
  lesson_sections: ["SELECT"],
  observations: ["SELECT"],
  quiz_questions: ["SELECT"],
  quiz_options: ["SELECT"],
  user_profiles: ["SELECT", "UPDATE"],
  favorites: ["DELETE", "INSERT", "SELECT"],
  user_progress: ["DELETE", "INSERT", "SELECT", "UPDATE"],
  quiz_attempts: ["DELETE", "INSERT", "SELECT", "UPDATE"],
};

let db!: PGlite;

beforeAll(async () => {
  db = await createDatabase();
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("schema integrity", () => {
  it("enables row level security on every table", async () => {
    const result = await db.query<{ name: string; enabled: boolean }>(
      `select c.relname as name, c.relrowsecurity as enabled
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r'`,
    );

    const state = Object.fromEntries(
      result.rows.map((row) => [row.name, row.enabled]),
    );

    for (const table of TABLES) {
      expect(state[table], `RLS missing on ${table}`).toBe(true);
    }
  });

  it("wires every foreign key with the documented delete rule", async () => {
    const result = await db.query<{ name: string; rule: string }>(
      `select conname as name, confdeltype as rule
       from pg_constraint
       where contype = 'f'`,
    );

    const rules = Object.fromEntries(
      result.rows.map((row) => [row.name, row.rule]),
    );

    for (const [name, rule] of Object.entries(FOREIGN_KEYS)) {
      expect(rules[name], `foreign key ${name}`).toBe(rule);
    }

    expect(Object.keys(rules)).toHaveLength(Object.keys(FOREIGN_KEYS).length);
  });

  it("creates the indexes the queries rely on", async () => {
    const result = await db.query<{ name: string }>(
      `select indexname as name from pg_indexes where schemaname = 'public'`,
    );

    const names = new Set(result.rows.map((row) => row.name));

    for (const index of INDEXES) {
      expect(names.has(index), `missing index ${index}`).toBe(true);
    }
  });

  it("keeps the unique constraints that protect content", async () => {
    const result = await db.query<{ name: string }>(
      `select conname as name from pg_constraint where contype = 'u'`,
    );

    const names = new Set(result.rows.map((row) => row.name));

    for (const constraint of UNIQUE_CONSTRAINTS) {
      expect(names.has(constraint), `missing constraint ${constraint}`).toBe(
        true,
      );
    }
  });

  it("defines exactly the expected policies per table", async () => {
    const result = await db.query<{ table: string; command: string }>(
      `select tablename as table, cmd as command
       from pg_policies
       where schemaname = 'public'`,
    );

    const actual: Record<string, string[]> = {};

    for (const row of result.rows) {
      actual[row.table] ??= [];
      actual[row.table].push(row.command);
    }

    for (const [table, commands] of Object.entries(POLICIES)) {
      expect((actual[table] ?? []).sort(), `policies on ${table}`).toEqual(
        commands.sort(),
      );
    }
  });
});
