import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDatabase, createLesson, createUser } from "./harness";

import type { PGlite } from "@electric-sql/pglite";

const EXPECTED_TABLES = [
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

let db!: PGlite;

async function tableExists(name: string): Promise<boolean> {
  const result = await db.query<{ present: boolean }>(
    `select exists (
       select 1
       from information_schema.tables
       where table_schema = 'public' and table_name = $1
     ) as present`,
    [name],
  );

  return result.rows[0]?.present ?? false;
}

beforeAll(async () => {
  db = await createDatabase();
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("migrations", () => {
  it("creates every table the design requires", async () => {
    for (const name of EXPECTED_TABLES) {
      expect(await tableExists(name), `missing table ${name}`).toBe(true);
    }
  });

  it("renames profiles to user_profiles", async () => {
    expect(await tableExists("profiles")).toBe(false);
    expect(await tableExists("user_profiles")).toBe(true);
  });

  it("creates a profile when a user signs up", async () => {
    const userId = await createUser(db, "Ada");

    const profile = await db.query<{ display_name: string }>(
      `select display_name from public.user_profiles where id = $1`,
      [userId],
    );

    expect(profile.rows).toEqual([{ display_name: "Ada" }]);
  });

  it("accepts the interact section type and rejects unknown ones", async () => {
    const { lessonId } = await createLesson(db);

    await db.query(
      `insert into public.lesson_sections (lesson_id, section_type, title, content, sort_order)
       values ($1, 'interact', 'Label this detail', 'Body', 1)`,
      [lessonId],
    );

    await expect(
      db.query(
        `insert into public.lesson_sections (lesson_id, section_type, title, content, sort_order)
         values ($1, 'nonsense', 'Title', 'Body', 2)`,
        [lessonId],
      ),
    ).rejects.toThrow(/lesson_sections_valid_type/);
  });

  it("stores a quiz attempt within the allowed bounds", async () => {
    const userId = await createUser(db, "Grace");
    const { lessonId } = await createLesson(db);

    await db.query(
      `insert into public.quiz_attempts
         (user_id, lesson_id, score, questions_total, questions_correct, answers)
       values ($1, $2, 67, 3, 2, $3)`,
      [
        userId,
        lessonId,
        JSON.stringify([
          { question_id: "q1", option_id: "o2", is_correct: true },
        ]),
      ],
    );

    const stored = await db.query<{ score: number; questions_correct: number }>(
      `select score, questions_correct from public.quiz_attempts where user_id = $1`,
      [userId],
    );

    expect(stored.rows).toEqual([{ score: 67, questions_correct: 2 }]);
  });

  it("rejects a quiz score outside 0-100", async () => {
    const userId = await createUser(db, "Linus");
    const { lessonId } = await createLesson(db);

    await expect(
      db.query(
        `insert into public.quiz_attempts
           (user_id, lesson_id, score, questions_total, questions_correct)
         values ($1, $2, 101, 3, 3)`,
        [userId, lessonId],
      ),
    ).rejects.toThrow(/quiz_attempts_valid_score/);
  });

  it("rejects more correct answers than questions", async () => {
    const userId = await createUser(db, "Barbara");
    const { lessonId } = await createLesson(db);

    await expect(
      db.query(
        `insert into public.quiz_attempts
           (user_id, lesson_id, score, questions_total, questions_correct)
         values ($1, $2, 100, 2, 3)`,
        [userId, lessonId],
      ),
    ).rejects.toThrow(/quiz_attempts_valid_correct/);
  });

  it("prevents the same user from favouriting an artwork twice", async () => {
    const userId = await createUser(db, "Katherine");
    const { artworkId } = await createLesson(db);

    const insert = () =>
      db.query(
        `insert into public.favorites (user_id, artwork_id) values ($1, $2)`,
        [userId, artworkId],
      );

    await insert();

    await expect(insert()).rejects.toThrow(/favorites_pkey|duplicate key/);
  });

  it("deletes a lesson's content when the lesson is deleted", async () => {
    const { lessonId } = await createLesson(db);

    await db.query(
      `insert into public.observations (lesson_id, title, content, sort_order)
       values ($1, 'First detail', 'Look at the hands', 1)`,
      [lessonId],
    );

    await db.query(`delete from public.lessons where id = $1`, [lessonId]);

    const remaining = await db.query<{ count: number }>(
      `select count(*)::int as count from public.observations where lesson_id = $1`,
      [lessonId],
    );

    expect(remaining.rows[0].count).toBe(0);
  });
});
