// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LessonLayout } from "@/components/lesson/lesson-layout";
import type { LessonBundle } from "@/types/domain";

afterEach(cleanup);

function makeLesson(overrides: Partial<LessonBundle> = {}): LessonBundle {
  return {
    id: "lesson-1",
    title: "Learn about Mona Lisa",
    slug: "mona-lisa-introduction",
    introduction: "A calm portrait.",
    significance: "It changed portraiture.",
    estimatedMinutes: 5,
    difficulty: "beginner",
    artwork: {
      id: "artwork-1",
      title: "Mona Lisa",
      imageUrl: "https://example.test/mona-lisa.jpg",
      artistName: "Leonardo da Vinci",
    },
    steps: [],
    observations: [],
    questions: [],
    ...overrides,
  };
}

describe("LessonLayout", () => {
  it("displays the artwork image with the artwork title as alt text", () => {
    render(
      <LessonLayout lesson={makeLesson()} step="discover">
        <p>Lesson body</p>
      </LessonLayout>,
    );

    const image = screen.getByRole("img");

    expect(image).toHaveAccessibleName("Mona Lisa");
    expect(image).toHaveAttribute("src", expect.stringContaining("mona-lisa"));
    expect(
      screen.getByText("Mona Lisa · Leonardo da Vinci"),
    ).toBeInTheDocument();
  });

  it("shows a placeholder when the artwork has no image", () => {
    render(
      <LessonLayout
        lesson={makeLesson({
          artwork: {
            id: "artwork-1",
            title: "Mona Lisa",
            imageUrl: null,
            artistName: "Leonardo da Vinci",
          },
        })}
        step="observe"
      >
        <p>Lesson body</p>
      </LessonLayout>,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Image unavailable")).toBeInTheDocument();
  });

  it("renders the lesson title, step indicator, and children", () => {
    render(
      <LessonLayout lesson={makeLesson()} step="understand">
        <p>Lesson body</p>
      </LessonLayout>,
    );

    expect(
      screen.getByRole("heading", { name: "Learn about Mona Lisa", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Understand")).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Lesson body")).toBeInTheDocument();
  });
});
