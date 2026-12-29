export type GuestMigrationResult =
  | { status: "migrated"; migratedLessonIds: string[] }
  | { status: "skipped" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };
