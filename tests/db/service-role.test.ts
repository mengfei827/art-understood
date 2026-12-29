import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import type { PGlite } from "@electric-sql/pglite";

import { actAs, actAsOwner, createDatabase } from "./harness";

const CONTENT_TABLES = [
  "artists",
  "art_movements",
  "artworks",
  "lessons",
  "lesson_sections",
  "observations",
  "quiz_questions",
  "quiz_options",
];

const USER_TABLES = [
  "user_profiles",
  "favorites",
  "user_progress",
  "quiz_attempts",
];

let db!: PGlite;

beforeAll(async () => {
  db = await createDatabase({ seed: true });
}, 60_000);

afterEach(async () => {
  await actAsOwner(db);
});

afterAll(async () => {
  await db.close();
});

describe("service role content access", () => {
  it("grants every content table the privileges the admin client needs", async () => {
    for (const table of CONTENT_TABLES) {
      const result = await db.query<{
        select: boolean;
        insert: boolean;
        update: boolean;
        delete: boolean;
      }>(
        `select
           has_table_privilege('service_role', $1, 'SELECT') as select,
           has_table_privilege('service_role', $1, 'INSERT') as insert,
           has_table_privilege('service_role', $1, 'UPDATE') as update,
           has_table_privilege('service_role', $1, 'DELETE') as delete`,
        [`public.${table}`],
      );

      expect(result.rows[0], `privileges on ${table}`).toEqual({
        select: true,
        insert: true,
        update: true,
        delete: true,
      });
    }
  });

  it("grants the service role privileges on the user tables too", async () => {
    for (const table of USER_TABLES) {
      const result = await db.query<{
        select: boolean;
        insert: boolean;
        update: boolean;
        delete: boolean;
      }>(
        `select
           has_table_privilege('service_role', $1, 'SELECT') as select,
           has_table_privilege('service_role', $1, 'INSERT') as insert,
           has_table_privilege('service_role', $1, 'UPDATE') as update,
           has_table_privilege('service_role', $1, 'DELETE') as delete`,
        [`public.${table}`],
      );

      expect(result.rows[0], `privileges on ${table}`).toEqual({
        select: true,
        insert: true,
        update: true,
        delete: true,
      });
    }
  });

  it("bypasses RLS to read and update artworks", async () => {
    await actAs(db, "service_role");

    const artwork = await db.query<{ id: string }>(
      `select id from public.artworks limit 1`,
    );

    expect(artwork.rows).toHaveLength(1);

    const updated = await db.query<{ id: string }>(
      `update public.artworks
       set description = 'Updated by the service role'
       where id = $1
       returning id`,
      [artwork.rows[0].id],
    );

    expect(updated.rows).toEqual([{ id: artwork.rows[0].id }]);
  });
});
