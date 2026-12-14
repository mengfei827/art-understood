import { createClient } from "@/lib/supabase/server";
import { getLessonById } from "@/services/lessons";

/**
 * Load a lesson for a lesson page.
 *
 * Kept in the route folder rather than in `src/services` because it creates the
 * request-scoped Supabase client; the service itself stays client-agnostic.
 */
export async function loadLesson(id: string) {
  const supabase = await createClient();

  return getLessonById(supabase, id);
}
