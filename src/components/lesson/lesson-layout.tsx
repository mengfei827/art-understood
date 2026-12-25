import Link from "next/link";
import type { ReactNode } from "react";

import { ArtworkImage } from "@/components/artwork/artwork-image";
import { ErrorState } from "@/components/common/error-state";
import { LessonStepIndicator } from "@/components/lesson/lesson-step-indicator";
import type { LessonBundle, LessonSectionType } from "@/types/domain";

export type LessonLayoutProps = {
  lesson: LessonBundle;
  /** Which of the five lesson steps this screen represents. */
  step: LessonSectionType;
  children: ReactNode;
};

/** Shared frame for the five lesson screens. */
export function LessonLayout({ lesson, step, children }: LessonLayoutProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link
          href="/explore"
          className="text-muted-foreground hover:text-foreground"
        >
          Explore
        </Link>
        {lesson.artwork ? (
          <>
            <span aria-hidden="true" className="mx-2 text-muted-foreground">
              /
            </span>
            <Link
              href={`/artworks/${lesson.artwork.id}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {lesson.artwork.title}
            </Link>
          </>
        ) : null}
        <span aria-hidden="true" className="mx-2 text-muted-foreground">
          /
        </span>
        <span aria-current="page">{lesson.title}</span>
      </nav>

      <header className="mb-6">
        {lesson.artwork ? (
          <figure className="mb-6 overflow-hidden rounded-lg border border-border bg-muted">
            <div className="relative aspect-[16/9] w-full">
              <ArtworkImage
                src={lesson.artwork.imageUrl}
                alt={lesson.artwork.title}
                sizes="(min-width: 768px) 768px, 100vw"
                priority
              />
            </div>
            <figcaption className="px-4 py-2 text-xs text-muted-foreground">
              {lesson.artwork.title}
              {lesson.artwork.artistName
                ? ` · ${lesson.artwork.artistName}`
                : ""}
            </figcaption>
          </figure>
        ) : null}

        <p className="text-xs font-medium tracking-wider text-primary uppercase">
          Lesson · {lesson.estimatedMinutes} min
        </p>
        <h1 className="mt-1 font-serif text-2xl leading-tight font-semibold sm:text-3xl">
          {lesson.title}
        </h1>
      </header>

      <LessonStepIndicator current={step} className="mb-8" />

      <div className="space-y-8">{children}</div>
    </div>
  );
}

/** Error screen for a lesson page, with a way back to Explore. */
export function LessonError({ message }: { message: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <ErrorState
        title="Could not load this lesson"
        message={message}
        action={
          <Link
            href="/explore"
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Back to Explore
          </Link>
        }
      />
    </div>
  );
}
