import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { PGlite } from "@electric-sql/pglite";

import { applySeed, createDatabase } from "./harness";

let db!: PGlite;

async function count(table: string): Promise<number> {
  const result = await db.query<{ count: number }>(
    `select count(*)::int as count from public.${table}`,
  );

  return result.rows[0].count;
}

beforeAll(async () => {
  db = await createDatabase({ seed: true });
}, 60_000);

afterAll(async () => {
  await db.close();
});

describe("seed data", () => {
  it("provides the initial artwork collection", async () => {
    expect(await count("artworks")).toBeGreaterThanOrEqual(10);
    expect(await count("artists")).toBeGreaterThanOrEqual(5);
  });

  it("publishes a lesson for every artwork", async () => {
    const result = await db.query<{ missing: number }>(
      `select count(*)::int as missing
       from public.artworks a
       where not exists (
         select 1 from public.lessons l
         where l.artwork_id = a.id and l.is_published
       )`,
    );

    expect(result.rows[0].missing).toBe(0);
  });

  it("gives every lesson exactly three visual observations", async () => {
    const result = await db.query<{ lesson_id: string; total: number }>(
      `select lesson_id, count(*)::int as total
       from public.observations
       group by lesson_id`,
    );

    expect(result.rows.length).toBeGreaterThan(0);

    for (const row of result.rows) {
      expect(row.total, `lesson ${row.lesson_id}`).toBe(3);
    }
  });

  it("gives every quiz question exactly one correct option", async () => {
    const result = await db.query<{
      question_id: string;
      total: number;
      correct: number;
    }>(
      `select q.id as question_id,
              count(o.id)::int as total,
              count(*) filter (where o.is_correct)::int as correct
       from public.quiz_questions q
       join public.quiz_options o on o.question_id = q.id
       group by q.id`,
    );

    expect(result.rows.length).toBeGreaterThan(0);

    for (const row of result.rows) {
      expect(row.total, `question ${row.question_id} options`).toBeGreaterThan(
        1,
      );
      expect(row.correct, `question ${row.question_id} correct options`).toBe(
        1,
      );
    }
  });

  it("records image provenance for every artwork", async () => {
    const result = await db.query<{ incomplete: number }>(
      `select count(*)::int as incomplete
       from public.artworks
       where artist_id is null
          or image_url is null
          or image_source is null
          or image_attribution is null`,
    );

    expect(result.rows[0].incomplete).toBe(0);
  });

  it("can be applied more than once without duplicating rows", async () => {
    const before = {
      artworks: await count("artworks"),
      lessons: await count("lessons"),
      observations: await count("observations"),
      quiz_questions: await count("quiz_questions"),
    };

    await applySeed(db);

    expect(await count("artworks")).toBe(before.artworks);
    expect(await count("lessons")).toBe(before.lessons);
    expect(await count("observations")).toBe(before.observations);
    expect(await count("quiz_questions")).toBe(before.quiz_questions);
  });
});
