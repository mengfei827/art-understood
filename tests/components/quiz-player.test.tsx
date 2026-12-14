// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QuizPlayer } from "@/components/lesson/quiz-player";
import type { LessonQuizQuestion } from "@/types/domain";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const questions: LessonQuizQuestion[] = [
  {
    id: "q-1",
    question: "Who painted the Mona Lisa?",
    explanation: "Leonardo painted it.",
    options: [
      { id: "o-1", text: "Leonardo da Vinci", isCorrect: true },
      { id: "o-2", text: "Michelangelo", isCorrect: false },
    ],
  },
  {
    id: "q-2",
    question: "Where is it displayed?",
    explanation: "It hangs in the Louvre.",
    options: [
      { id: "o-3", text: "The Louvre", isCorrect: true },
      { id: "o-4", text: "The Prado", isCorrect: false },
    ],
  },
];

beforeEach(() => {
  router.push.mockClear();
});

afterEach(cleanup);

describe("QuizPlayer", () => {
  it("shows the first question and disables checking until an answer is chosen", () => {
    render(<QuizPlayer lessonId="lesson-1" questions={questions} />);

    expect(screen.getByText("Question 1 of 2")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Who painted the Mona Lisa?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Leonardo da Vinci" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: "Leonardo da Vinci" }));

    expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  });

  it("confirms a correct answer and explains it", () => {
    render(<QuizPlayer lessonId="lesson-1" questions={questions} />);

    fireEvent.click(screen.getByRole("radio", { name: "Leonardo da Vinci" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByText(/Correct\./)).toBeInTheDocument();
    expect(screen.getByText(/Leonardo painted it\./)).toBeInTheDocument();
  });

  it("explains a wrong answer", () => {
    render(<QuizPlayer lessonId="lesson-1" questions={questions} />);

    fireEvent.click(screen.getByRole("radio", { name: "Michelangelo" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByText(/Not quite\./)).toBeInTheDocument();
    expect(screen.getByText(/Leonardo painted it\./)).toBeInTheDocument();
  });

  it("locks the answers once the question has been checked", () => {
    render(<QuizPlayer lessonId="lesson-1" questions={questions} />);

    fireEvent.click(screen.getByRole("radio", { name: "Leonardo da Vinci" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByRole("radio", { name: "Michelangelo" })).toBeDisabled();
  });

  it("walks through every question and reports the score on completion", () => {
    render(<QuizPlayer lessonId="lesson-1" questions={questions} />);

    fireEvent.click(screen.getByRole("radio", { name: "Leonardo da Vinci" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Next question" }));

    expect(screen.getByText("Question 2 of 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "The Prado" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(screen.getByRole("button", { name: "See results" }));

    expect(router.push).toHaveBeenCalledWith(
      "/lessons/lesson-1/complete?score=50&correct=1&total=2",
    );
  });

  it("reports a perfect score", () => {
    render(<QuizPlayer lessonId="lesson-2" questions={[questions[0]]} />);

    fireEvent.click(screen.getByRole("radio", { name: "Leonardo da Vinci" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(screen.getByRole("button", { name: "See results" }));

    expect(router.push).toHaveBeenCalledWith(
      "/lessons/lesson-2/complete?score=100&correct=1&total=1",
    );
  });
});
