# Guest Mode and Guest Progress

**Scope:** Phase 9 — visitors who use the app without an account.

A **guest** is a visitor without a Supabase session. Guests can browse all
public content and complete lessons; their learning progress is kept in the
browser on that device and copied into their account if they later sign up or
log in.

---

## 1. Identifying a guest (T09.01)

- Server code calls `getViewer()` from `src/lib/auth/viewer.ts`, which wraps
  `getCurrentUser()` and returns `{ user, isGuest }`. A missing session means
  `isGuest: true`.
- The header account menu shows **Log in / Sign up** to guests and the display
  name plus **Log out** to signed-in users.
- Guest-only tracking components are mounted only when `isGuest` is true, so a
  signed-in user never writes guest progress.

## 2. Public access (T09.02, T09.03)

Guests can open Home, Explore, artwork detail, and every lesson screen. The
proxy's guard list (`src/lib/auth/redirect.ts`) contains only `/collection` and
`/learning`; every other route is public.

## 3. Guest progress data structure (T09.04)

Stored under the localStorage key **`art-understood:guest-progress`** as JSON:

```json
{
  "version": 1,
  "entries": [
    {
      "lessonId": "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f",
      "lessonTitle": "Learn about Mona Lisa",
      "lastSection": "understand",
      "isCompleted": false,
      "score": null,
      "questionsCorrect": null,
      "questionsTotal": null,
      "updatedAt": "2026-12-29T10:00:00.000Z"
    }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `lessonId` | The lesson the entry belongs to (UUID); one entry per lesson |
| `lessonTitle` | Shown in the "Continue learning" list |
| `lastSection` | The furthest section reached: `discover`, `observe`, `understand`, `interact`, `reflect` |
| `isCompleted` | Set once the quiz has been finished at least once |
| `score` / `questionsCorrect` / `questionsTotal` | Best completed quiz result, or null |
| `updatedAt` | ISO timestamp of the last activity |

The schema lives in `src/lib/guest/progress.ts` and is validated with Zod on
every read and again on the server during migration. A corrupt value, an
unknown section, or a different `version` is treated as an empty store — the
data structure is deliberately versioned so a future format change can migrate
or discard old data safely.

## 4. Storage, retrieval, and updates (T09.05–T09.07)

The browser-storage layer is `src/lib/guest/storage.ts`. It takes a
`localStorage`-like object, so it is unit-tested with an in-memory store and
works when storage is blocked or full (writes are best-effort).

- **Write** — every lesson screen mounts `LessonProgressTracker`, which calls
  `recordGuestSection` with the current section. Finishing the quiz calls
  `recordGuestCompletion` with the graded result.
- **Retrieve** — the introduction screen reads the lesson's entry and shows
  `GuestProgressNotice` ("You reached Understand on this device. Continue" or
  "You completed this lesson on this device with 67%"). The home page shows
  `GuestContinueLearning` with up to three saved lessons.
- **Update rules** (`mergeGuestProgressEntries`): the furthest section wins,
  completion sticks, the best quiz score is kept, the later `updatedAt` wins.
  Revisiting an earlier section therefore never moves progress backwards.

Guest progress never contains personal data beyond lesson titles and scores,
and it is only readable on the same browser profile.

## 5. Migration rules (T09.08)

When a signed-in user loads any page, the root layout mounts
`GuestProgressMigration`. It does nothing for guests. For a signed-in user it
renders `GuestProgressMigrator`, which:

1. reads the local store; stops if it is empty;
2. calls the server action `migrateGuestProgressAction` with the store;
3. clears the local store **only** after the action reports success.

The server action (`src/lib/guest/actions.ts`):

1. validates the payload with the same Zod schema;
2. requires a session — if there is none it returns `unauthenticated` and
   leaves the local copy alone;
3. calls `migrateGuestProgress` (`src/services/progress-migration.ts`), which
   reads any existing `user_progress` row for the lesson, merges, and upserts
   through `saveProgress`.

### Duplicate and conflict handling

- One server row per `(user_id, lesson_id)` — the existing unique constraint and
  the upsert mean running the migration twice cannot create duplicates.
- **Completion is sticky:** `isCompleted = server.isCompleted || guest.isCompleted`.
- **Section never goes backwards:** the further of the two sections is kept.
- **Score keeps the best:** when both sides completed the lesson the higher
  score wins; a server score is never lowered by a lower guest score.
- The migration is per entry; a failure stops at that entry and the client keeps
  the whole local store. A later retry re-merges, so already-migrated entries
  are harmless.

### What is not migrated

The guest store keeps only the summary score, not per-question answers, so
`quiz_attempts` rows are not reconstructed. Migrated results appear as
`user_progress.score`. Individual quiz history starts once a signed-in user
takes a quiz.

## 6. Cleanup (T09.10)

`clearGuestProgress` removes the storage key after a successful migration. If
the migration fails, or the user is not signed in, nothing is removed and the
next page load retries. Local progress is the source of truth until the server
confirms persistence.
