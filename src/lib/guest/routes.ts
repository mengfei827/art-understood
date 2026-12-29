import type { GuestProgressEntry, GuestSection } from "./progress";

const SECTION_ROUTES: Record<GuestSection, string> = {
  discover: "intro",
  observe: "observe",
  understand: "understand",
  interact: "quiz",
  reflect: "complete",
};

/** The lesson page that shows a given section. */
export function lessonSectionHref(
  lessonId: string,
  section: GuestSection,
): string {
  return `/lessons/${lessonId}/${SECTION_ROUTES[section]}`;
}

/** Where "Continue" should go for a guest entry. */
export function resumeHref(entry: GuestProgressEntry): string {
  return lessonSectionHref(
    entry.lessonId,
    entry.isCompleted ? "reflect" : entry.lastSection,
  );
}
