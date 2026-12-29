"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { getBrowserStorage, recordGuestCompletion } from "@/lib/guest/storage";
import { recordLessonCompletionAction } from "@/lib/progress/actions";
import { cn } from "@/lib/utils/cn";
import { gradeQuiz, type QuizAnswer } from "@/services/quiz";
import type { LessonQuizQuestion } from "@/types/domain";

export type QuizPlayerProps = {
  lessonId: string;
  lessonTitle: string;
  questions: LessonQuizQuestion[];
  /** Guests keep their result in local storage; signed-in users save it to their account. */
  isGuest: boolean;
};

type OptionState = "idle" | "selected" | "correct" | "wrong";

/**
 * One question at a time, with immediate feedback and an explanation, matching
 * the interactive quiz described in the product design.
 */
export function QuizPlayer({
  lessonId,
  lessonTitle,
  questions,
  isGuest,
}: QuizPlayerProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const question = questions[index];

  if (!question) {
    return null;
  }

  const correctOption = question.options.find((option) => option.isCorrect);
  const isCorrect = checked && selected === correctOption?.id;
  const isLast = index + 1 >= questions.length;

  function checkAnswer() {
    if (!selected) {
      return;
    }

    setChecked(true);
    setAnswers((previous) => [
      ...previous,
      { questionId: question.id, optionId: selected },
    ]);
  }

  async function goNext() {
    if (!isLast) {
      setIndex((current) => current + 1);
      setSelected(null);
      setChecked(false);
      return;
    }

    const grade = gradeQuiz(questions, answers);

    if (isGuest) {
      const storage = getBrowserStorage();

      if (storage) {
        recordGuestCompletion(storage, {
          lessonId,
          lessonTitle,
          score: grade.score,
          questionsCorrect: grade.questionsCorrect,
          questionsTotal: grade.questionsTotal,
        });
      }
    } else {
      setError(null);
      setSaving(true);

      try {
        const result = await recordLessonCompletionAction({ lessonId, grade });

        if (!result.ok) {
          setSaving(false);
          setError(result.error);
          return;
        }
      } catch {
        setSaving(false);
        setError("Could not save your progress. Please try again.");
        return;
      }
    }

    const query = new URLSearchParams({
      score: String(grade.score),
      correct: String(grade.questionsCorrect),
      total: String(grade.questionsTotal),
    });

    router.push(`/lessons/${lessonId}/complete?${query.toString()}`);
  }

  function optionState(optionId: string): OptionState {
    if (!checked) {
      return selected === optionId ? "selected" : "idle";
    }

    if (optionId === correctOption?.id) {
      return "correct";
    }

    return optionId === selected ? "wrong" : "idle";
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        Question {index + 1} of {questions.length}
      </p>

      <h2 className="mt-2 font-serif text-2xl font-semibold text-balance">
        {question.question}
      </h2>

      <fieldset className="mt-6 space-y-3" disabled={checked}>
        <legend className="sr-only">{question.question}</legend>

        {question.options.map((option) => {
          const state = optionState(option.id);

          return (
            <label
              key={option.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors",
                state === "idle" && "border-border hover:bg-muted/60",
                state === "selected" && "border-primary bg-primary/5",
                state === "correct" && "border-green-600 bg-green-50",
                state === "wrong" && "border-red-500 bg-red-50",
              )}
            >
              <input
                type="radio"
                name="quiz-option"
                value={option.id}
                checked={selected === option.id}
                onChange={() => setSelected(option.id)}
                className="sr-only"
              />

              <span
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 rounded-full border",
                  state === "idle" && "border-border",
                  state === "selected" && "border-primary bg-primary",
                  state === "correct" && "border-green-600 bg-green-600",
                  state === "wrong" && "border-red-500 bg-red-500",
                )}
              />

              <span>{option.text}</span>
            </label>
          );
        })}
      </fieldset>

      <div aria-live="polite" className="mt-4 min-h-6">
        {checked ? (
          <p
            className={cn(
              "text-sm font-medium",
              isCorrect ? "text-green-700" : "text-red-700",
            )}
          >
            {isCorrect ? "Correct." : "Not quite."}
            {question.explanation ? ` ${question.explanation}` : ""}
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        {checked ? (
          <Button onClick={goNext} disabled={saving}>
            {saving ? "Saving..." : isLast ? "See results" : "Next question"}
          </Button>
        ) : (
          <Button onClick={checkAnswer} disabled={!selected}>
            Check answer
          </Button>
        )}

        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
