import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import type { PGlite } from "@electric-sql/pglite";

import { actAs, actAsOwner, createDatabase, createUser } from "./harness";

let db!: PGlite;
let alice: string;
let bob: string;
let artworkId: string;

beforeAll(async () => {
  db = await createDatabase({ seed: true });

  alice = await createUser(db, "Alice");
  bob = await createUser(db, "Bob");

  const artwork = await db.query<{ id: string }>(
    `select id from public.artworks limit 1`,
  );

  artworkId = artwork.rows[0].id;
}, 60_000);

afterEach(async () => {
  await actAsOwner(db);
});

afterAll(async () => {
  await db.close();
});

describe("public content access (T03.19)", () => {
  it("lets guests read published lessons and their content", async () => {
    await actAs(db, "anon");

    const lessons = await db.query(`select id from public.lessons`);
    const observations = await db.query(`select id from public.observations`);

    expect(lessons.rows.length).toBeGreaterThan(0);
    expect(observations.rows.length).toBeGreaterThan(0);
  });

  it("hides unpublished lessons from guests", async () => {
    const hidden = await db.query<{ id: string }>(
      `insert into public.lessons
         (artwork_id, title, slug, introduction, significance, is_published)
       values ($1, 'Hidden lesson', 'hidden-lesson', 'Intro', 'Why', false)
       returning id`,
      [artworkId],
    );

    await actAs(db, "anon");

    const visible = await db.query(
      `select id from public.lessons where id = $1`,
      [hidden.rows[0].id],
    );

    expect(visible.rows).toHaveLength(0);
  });

  it("prevents guests from reading user-owned tables", async () => {
    await actAs(db, "anon");

    await expect(db.query(`select * from public.favorites`)).rejects.toThrow(
      /permission denied/i,
    );
    await expect(
      db.query(`select * from public.user_progress`),
    ).rejects.toThrow(/permission denied/i);
    await expect(
      db.query(`select * from public.quiz_attempts`),
    ).rejects.toThrow(/permission denied/i);
  });
});

describe("user data access (T03.16, T03.17)", () => {
  it("shows a user only their own favourites", async () => {
    await actAs(db, "authenticated", alice);
    await db.query(
      `insert into public.favorites (user_id, artwork_id) values ($1, $2)`,
      [alice, artworkId],
    );

    await actAs(db, "authenticated", bob);
    await db.query(
      `insert into public.favorites (user_id, artwork_id) values ($1, $2)`,
      [bob, artworkId],
    );

    await actAs(db, "authenticated", alice);
    const visible = await db.query<{ user_id: string }>(
      `select user_id from public.favorites`,
    );

    expect(visible.rows).toHaveLength(1);
    expect(visible.rows[0].user_id).toBe(alice);
  });

  it("shows a user only their own progress", async () => {
    const lesson = await db.query<{ id: string }>(
      `select id from public.lessons limit 1`,
    );

    for (const userId of [alice, bob]) {
      await db.query(
        `insert into public.user_progress (user_id, lesson_id, is_completed)
         values ($1, $2, true)
         on conflict (user_id, lesson_id) do nothing`,
        [userId, lesson.rows[0].id],
      );
    }

    await actAs(db, "authenticated", alice);
    const visible = await db.query<{ user_id: string }>(
      `select user_id from public.user_progress`,
    );

    expect(visible.rows.every((row) => row.user_id === alice)).toBe(true);
  });

  it("hides other users' quiz attempts", async () => {
    const lesson = await db.query<{ id: string }>(
      `select id from public.lessons limit 1`,
    );

    await db.query(
      `insert into public.quiz_attempts
         (user_id, lesson_id, score, questions_total, questions_correct)
       values ($1, $2, 100, 3, 3)`,
      [bob, lesson.rows[0].id],
    );

    await actAs(db, "authenticated", alice);
    const visible = await db.query(`select id from public.quiz_attempts`);

    expect(visible.rows).toHaveLength(0);
  });
});

describe("cross-user write protection (T03.18)", () => {
  it("rejects a favourite written for another user", async () => {
    await actAs(db, "authenticated", alice);

    await expect(
      db.query(
        `insert into public.favorites (user_id, artwork_id) values ($1, $2)`,
        [bob, artworkId],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("rejects progress written for another user", async () => {
    const lesson = await db.query<{ id: string }>(
      `select id from public.lessons limit 1`,
    );

    await actAs(db, "authenticated", alice);

    await expect(
      db.query(
        `insert into public.user_progress (user_id, lesson_id)
         values ($1, $2)`,
        [bob, lesson.rows[0].id],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("rejects a quiz attempt written for another user", async () => {
    const lesson = await db.query<{ id: string }>(
      `select id from public.lessons limit 1`,
    );

    await actAs(db, "authenticated", alice);

    await expect(
      db.query(
        `insert into public.quiz_attempts
           (user_id, lesson_id, score, questions_total, questions_correct)
         values ($1, $2, 100, 3, 3)`,
        [bob, lesson.rows[0].id],
      ),
    ).rejects.toThrow(/row-level security/i);
  });

  it("does not let signed-in users modify shared content", async () => {
    await actAs(db, "authenticated", alice);

    await expect(
      db.query(
        `insert into public.artworks (title, slug) values ('Injected', 'injected')`,
      ),
    ).rejects.toThrow(/permission denied/i);
  });
});
