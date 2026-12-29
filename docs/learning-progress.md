# Favorites and Learning Progress

**Scope:** Phase 10 — signed-in users' saved artworks and lesson records.

---

## 1. Learning progress states (T10.08)

Progress lives in `user_progress`, one row per `(user_id, lesson_id)`.

| State | How it is represented |
| --- | --- |
| **Not started** | No row exists for the user and lesson |
| **In progress** | A row with `is_completed = false`; `last_section` holds the furthest section reached (`discover`, `observe`, `understand`, `interact`, `reflect`) |
| **Completed** | `is_completed = true`, `score` holds the quiz percentage (0–100), `completed_at` is set |

Supporting fields: `started_at` (default `now()`), `updated_at` (set on every
write), and `score` nullable while in progress. The completion screen's quiz
result is stored as a `quiz_attempts` row (history) and summarised by the
progress `score`.

**How a user moves between states:**

- Finishing the quiz while signed in calls `recordLessonCompletionAction`
  (`src/lib/progress/actions.ts`), which writes the quiz attempt and marks the
  lesson complete with the score.
- A guest's local progress is merged into `user_progress` on login; see
  [guest-progress.md](guest-progress.md).
- Section-by-section updates for signed-in users are not written on every
  lesson screen yet. `last_section` is populated by guest migration; completed
  rows get `completed_at`/`score`. The schema and `saveProgress` already accept
  mid-lesson updates when that is added.

## 2. Reading progress (T10.09)

`getProgressForUser` (`src/services/progress.ts`) returns the current user's
rows joined with their lesson title and slug, newest first. Every query filters
on `user_id` and Row Level Security enforces ownership, so a user can never read
another user's progress.

## 3. Writing progress (T10.10)

`recordLessonCompletionAction` validates the payload (lesson id and a graded
quiz result), requires a session, then:

1. `saveQuizAttempt` inserts a `quiz_attempts` row;
2. `markLessonComplete` upserts `user_progress` with `is_completed = true` and
   the percentage score (the unique `(user_id, lesson_id)` constraint keeps one
   row per lesson);
3. revalidates `/learning` so the list is fresh.

## 4. Learning page (T10.11–T10.13)

`/learning` is protected by the proxy and by `requireUser`. It shows:

- **In progress** records with the label of the furthest section and a
  **Continue** link to that section;
- **Completed** records with `Score: N%` and a **Review** link to the
  completion screen;
- a loading state while the query runs, an empty state linking to Explore when
  there are no rows, and an error state with the service message.

## 5. Favorites (T10.01–T10.07)

| Concern | Implementation |
| --- | --- |
| Retrieval | `listFavoriteArtworks` joins `favorites` with `artworks`/`artists` for the current user |
| Add / remove | `addFavorite` upserts on `(user_id, artwork_id)`; `removeFavorite` deletes that exact pair |
| Status display | The artwork page loads `isFavorited` for the signed-in user and passes it to `FavoriteButton`, which shows **Save** or **Saved** |
| Actions | `setFavoriteAction` takes the desired end state from the form, checks the session, calls the service, and revalidates the artwork page and `/collection` |
| Guests | `FavoriteButton` shows **Log in to save**, linking to `/login?next=/artworks/{id}` |
| Collection page | `/collection` lists saved artworks in the shared card grid, each with **Saved** to remove it, plus loading, empty, and error states |

Duplicate protection comes from the `favorites` primary key `(user_id,
artwork_id)`; the RLS policies allow users to read, insert, and delete only
their own rows. The artwork's `Save` button and the collection page share
`FavoriteButton`, so both paths go through the same server action.
