// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({ migrateGuestProgressAction: vi.fn() }));

vi.mock("@/lib/guest/actions", () => ({
  migrateGuestProgressAction: actions.migrateGuestProgressAction,
}));

import { GuestProgressMigrator } from "@/components/guest/guest-progress-migrator";
import { GuestContinueLearning } from "@/components/home/guest-continue";
import { GuestProgressNotice } from "@/components/lesson/guest-progress-notice";
import { LessonProgressTracker } from "@/components/lesson/lesson-progress-tracker";
import {
  readGuestProgress,
  recordGuestCompletion,
  recordGuestSection,
} from "@/lib/guest/storage";

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const lessonTitle = "Learn about Mona Lisa";

beforeEach(() => {
  window.localStorage.clear();
  actions.migrateGuestProgressAction.mockReset();
});

afterEach(cleanup);

describe("LessonProgressTracker", () => {
  it("records the section reached in local storage", () => {
    render(
      <LessonProgressTracker
        lessonId={lessonId}
        lessonTitle={lessonTitle}
        section="observe"
      />,
    );

    expect(readGuestProgress(window.localStorage).entries[0]).toMatchObject({
      lessonId,
      lessonTitle,
      lastSection: "observe",
      isCompleted: false,
    });
  });
});

describe("GuestProgressNotice", () => {
  it("renders nothing when there is no saved progress", () => {
    render(<GuestProgressNotice lessonId={lessonId} />);

    expect(
      screen.queryByRole("region", { name: "Your progress on this device" }),
    ).not.toBeInTheDocument();
  });

  it("shows the section reached and a link to continue", async () => {
    recordGuestSection(window.localStorage, {
      lessonId,
      lessonTitle,
      section: "understand",
    });

    render(<GuestProgressNotice lessonId={lessonId} />);

    expect(
      await screen.findByText(/You reached Understand on this device/),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute(
      "href",
      `/lessons/${lessonId}/understand`,
    );
  });

  it("shows the completed score", async () => {
    recordGuestCompletion(window.localStorage, {
      lessonId,
      lessonTitle,
      score: 67,
      questionsCorrect: 2,
      questionsTotal: 3,
    });

    render(<GuestProgressNotice lessonId={lessonId} />);

    expect(
      await screen.findByText(
        /You completed this lesson on this device with 67%/,
      ),
    ).toBeInTheDocument();
  });
});

describe("GuestContinueLearning", () => {
  it("lists saved lessons with a resume link", async () => {
    const otherLesson = "11111111-2222-4333-8444-555555555555";
    recordGuestSection(window.localStorage, {
      lessonId,
      lessonTitle,
      section: "observe",
    });
    recordGuestCompletion(window.localStorage, {
      lessonId: otherLesson,
      lessonTitle: "Learn about The Scream",
      score: 80,
      questionsCorrect: 4,
      questionsTotal: 5,
    });

    render(<GuestContinueLearning />);

    expect(
      await screen.findByRole("heading", { name: "Continue learning" }),
    ).toBeInTheDocument();
    expect(screen.getByText(lessonTitle)).toBeInTheDocument();
    expect(screen.getByText("Learn about The Scream")).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(
      expect.arrayContaining(["Continue", "Review"]),
    );
    expect(
      screen.getByRole("link", { name: "Continue" }).getAttribute("href"),
    ).toContain(`/lessons/${lessonId}/observe`);
    expect(
      screen.getByRole("link", { name: "Review" }).getAttribute("href"),
    ).toContain(`/lessons/${otherLesson}/complete`);
  });

  it("renders nothing when there are no saved lessons", () => {
    render(<GuestContinueLearning />);

    expect(
      screen.queryByRole("heading", { name: "Continue learning" }),
    ).not.toBeInTheDocument();
  });
});

describe("GuestProgressMigrator", () => {
  it("sends local progress to the action and clears it on success", async () => {
    recordGuestSection(window.localStorage, {
      lessonId,
      lessonTitle,
      section: "observe",
    });
    actions.migrateGuestProgressAction.mockResolvedValue({
      status: "migrated",
      migratedLessonIds: [lessonId],
    });

    render(<GuestProgressMigrator />);

    await waitFor(() =>
      expect(readGuestProgress(window.localStorage).entries).toEqual([]),
    );
    expect(actions.migrateGuestProgressAction).toHaveBeenCalledWith(
      expect.objectContaining({ version: 1 }),
    );
  });

  it("keeps local progress when the migration fails or the user is signed out", async () => {
    recordGuestSection(window.localStorage, {
      lessonId,
      lessonTitle,
      section: "observe",
    });
    actions.migrateGuestProgressAction.mockResolvedValue({
      status: "error",
      message: "permission denied",
    });

    render(<GuestProgressMigrator />);

    await waitFor(() =>
      expect(actions.migrateGuestProgressAction).toHaveBeenCalled(),
    );
    expect(readGuestProgress(window.localStorage).entries).toHaveLength(1);
  });

  it("does not call the action when there is nothing stored", () => {
    render(<GuestProgressMigrator />);

    expect(actions.migrateGuestProgressAction).not.toHaveBeenCalled();
  });
});
