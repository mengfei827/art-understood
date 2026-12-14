import { describe, expect, it } from "vitest";

import { getLessonById, listPublishedLessons } from "@/services/lessons";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const summaryRow = {
  id: "lesson-1",
  title: "Learn about Mona Lisa",
  slug: "mona-lisa-introduction",
  introduction: "A calm portrait.",
  estimated_minutes: 5,
  difficulty: "beginner",
  artworks: {
    id: "artwork-1",
    title: "Mona Lisa",
    image_url: "https://example.test/mona-lisa.jpg",
    artists: { id: "artist-1", name: "Leonardo da Vinci" },
  },
};

const bundleRow = {
  ...summaryRow,
  significance: "It changed portraiture.",
  is_published: true,
  artworks: {
    id: "artwork-1",
    title: "Mona Lisa",
    image_url: "https://example.test/mona-lisa.jpg",
    image_alt_text: "Portrait of a woman",
    artists: { id: "artist-1", name: "Leonardo da Vinci" },
  },
  lesson_sections: [
    {
      id: "section-2",
      section_type: "understand",
      title: "Context",
      content: "Painted in Florence.",
      sort_order: 2,
    },
    {
      id: "section-1",
      section_type: "discover",
      title: "Introduction",
      content: "Start here.",
      sort_order: 1,
    },
  ],
  observations: [
    {
      id: "obs-2",
      title: "The smile",
      content: "Look at the mouth.",
      sort_order: 2,
    },
    {
      id: "obs-1",
      title: "The hands",
      content: "Look at the hands.",
      sort_order: 1,
    },
    {
      id: "obs-3",
      title: "The background",
      content: "Look behind.",
      sort_order: 3,
    },
  ],
  quiz_questions: [
    {
      id: "q-1",
      question: "Who painted it?",
      explanation: "Leonardo.",
      sort_order: 1,
      quiz_options: [
        {
          id: "o-2",
          option_text: "Michelangelo",
          is_correct: false,
          sort_order: 2,
        },
        {
          id: "o-1",
          option_text: "Leonardo da Vinci",
          is_correct: true,
          sort_order: 1,
        },
      ],
    },
  ],
};

describe("listPublishedLessons", () => {
  it("maps lessons and only asks for published rows", async () => {
    const { client, calls } = createFakeClient({
      data: [summaryRow],
      error: null,
    });

    const result = await listPublishedLessons(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data[0]).toMatchObject({
      id: "lesson-1",
      estimatedMinutes: 5,
      artwork: { title: "Mona Lisa", artistName: "Leonardo da Vinci" },
    });
    expect(callsTo(calls, "eq")).toEqual([["is_published", true]]);
  });

  it("returns a failure when the query fails", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied" },
    });

    await expect(listPublishedLessons(client)).resolves.toEqual({
      ok: false,
      error: "permission denied",
    });
  });
});

describe("getLessonById", () => {
  it("orders steps, observations, and options by sort_order", async () => {
    const { client } = createFakeClient({ data: bundleRow, error: null });

    const result = await getLessonById(client, "lesson-1");

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data.steps.map((step) => step.type)).toEqual([
      "discover",
      "understand",
    ]);
    expect(result.data.observations.map((o) => o.id)).toEqual([
      "obs-1",
      "obs-2",
      "obs-3",
    ]);
    expect(result.data.questions[0].options.map((o) => o.id)).toEqual([
      "o-1",
      "o-2",
    ]);
  });

  it("exposes the artwork and significance for the intro screen", async () => {
    const { client } = createFakeClient({ data: bundleRow, error: null });

    const result = await getLessonById(client, "lesson-1");

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data.significance).toBe("It changed portraiture.");
    expect(result.data.artwork).toEqual({
      id: "artwork-1",
      title: "Mona Lisa",
      imageUrl: "https://example.test/mona-lisa.jpg",
      artistName: "Leonardo da Vinci",
    });
  });
});
