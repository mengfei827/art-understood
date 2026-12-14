import { LESSON_STEPS } from "@/lib/constants/site";
import { cn } from "@/lib/utils/cn";
import type { LessonSectionType } from "@/types/domain";

export type LessonStepIndicatorProps = {
  current: LessonSectionType;
  className?: string;
};

/**
 * Discover -> Observe -> Understand -> Interact -> Reflect.
 *
 * A list rather than a progress bar so the order is available to screen
 * readers, and wraps on narrow screens instead of overflowing.
 */
export function LessonStepIndicator({
  current,
  className,
}: LessonStepIndicatorProps) {
  const currentIndex = LESSON_STEPS.findIndex((step) => step.type === current);

  return (
    <ol
      aria-label="Lesson progress"
      className={cn("flex flex-wrap items-center gap-2 text-xs", className)}
    >
      {LESSON_STEPS.map((step, index) => {
        const state =
          index < currentIndex
            ? "complete"
            : index === currentIndex
              ? "current"
              : "upcoming";

        return (
          <li
            key={step.type}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "rounded-full border px-3 py-1",
              state === "current" &&
                "border-primary bg-primary font-medium text-primary-foreground",
              state === "complete" && "border-primary/40 text-primary",
              state === "upcoming" && "border-border text-muted-foreground",
            )}
          >
            {step.label}
          </li>
        );
      })}
    </ol>
  );
}
