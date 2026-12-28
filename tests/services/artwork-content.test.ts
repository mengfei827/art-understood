import { describe, expect, it, vi } from "vitest";

import { ok, err } from "@/lib/result";
import {
  ensureArtworkContent,
  persistArtworkContent,
  slugify,
} from "@/services/artwork-content";

import { aiContentFixture } from "../fixtures/ai-content";
import {
  callsOn,
  createScriptedClient,
  type ScriptedResponse,
} from "../lib/scripted-supabase";

const artworkRow = {
  id: "artwork-1",
  title: "Mona Lisa",
  slug: "mona-lisa",
  artist_id: null,
  movement_id: null,
  artists: { name: "Leonardo da Vinci" },
};

function happyAdminScript(): Record<string, ScriptedResponse[]> {
  return {
    artists: [
      { data: null, error: null },
      { data: { id: "artist-1" }, error: null },
    ],
    art_movements: [
      { data: null, error: null },
      { data: { id: "movement-1" }, error: null },
    ],
    artworks: [{ data: null, error: null }],
    lessons: [{ data: { id: "lesson-1" }, error: null }],
    lesson_sections: [{ data: null, error: null }],
    observations: [{ data: null, error: null }],
    quiz_questions: [{ data: { id: "question-1" }, error: null }],
    quiz_options: [{ data: null, error: null }],
  };
}

describe("slugify", () => {
  it("lowercases, strips accents, and hyphenates", () => {
    expect(slugify("Vincent van Gogh")).toBe("vincent-van-gogh");
    expect(slugify("Édouard Manet")).toBe("edouard-manet");
    expect(slugify("  Post-Impressionism  ")).toBe("post-impressionism");
  });
});

describe("ensureArtworkContent", () => {
  it("skips the AI call when the artwork already has a lesson", async () => {
    const readClient = createScriptedClient({
      artworks: [{ data: artworkRow, error: null }],
      lessons: [{ data: [{ id: "lesson-existing" }], error: null }],
    });
    const adminClient = createScriptedClient({});
    const generate = vi.fn();

    const result = await ensureArtworkContent({
      artworkId: "artwork-1",
      readClient: readClient.client,
      adminClient: adminClient.client,
      generate,
    });

    expect(result).toEqual({ status: "skipped" });
    expect(generate).not.toHaveBeenCalled();
    expect(adminClient.calls).toEqual([]);
  });

  it("generates and stores all related rows when the artwork has no lesson", async () => {
    const readClient = createScriptedClient({
      artworks: [{ data: artworkRow, error: null }],
      lessons: [{ data: [], error: null }],
    });
    const adminClient = createScriptedClient(happyAdminScript());
    const generate = vi.fn().mockResolvedValue(ok(aiContentFixture));

    const result = await ensureArtworkContent({
      artworkId: "artwork-1",
      readClient: readClient.client,
      adminClient: adminClient.client,
      generate,
    });

    expect(result).toEqual({ status: "generated", lessonId: "lesson-1" });
    expect(generate).toHaveBeenCalledWith({
      title: "Mona Lisa",
      artist: "Leonardo da Vinci",
    });

    const lessonInsert = callsOn(adminClient.calls, "lessons", "insert")[0]
      .args[0] as Record<string, unknown>;
    expect(lessonInsert).toMatchObject({
      artwork_id: "artwork-1",
      slug: "mona-lisa-introduction",
      title: "Learn about Mona Lisa",
      introduction: "A portrait of a seated woman.",
      significance: "It changed the history of portraiture.",
      is_published: true,
    });

    const artworkUpdate = callsOn(adminClient.calls, "artworks", "update")[0]
      .args[0] as Record<string, unknown>;
    expect(artworkUpdate).toMatchObject({
      artist_id: "artist-1",
      movement_id: "movement-1",
      year_created: "c. 1503–1519",
      medium: "Oil on poplar panel",
      dimensions: "77 × 53 cm",
      museum_name: "Musée du Louvre",
      description: "A portrait of a seated woman.",
    });

    const sections = callsOn(adminClient.calls, "lesson_sections", "insert")[0]
      .args[0] as Array<Record<string, unknown>>;
    expect(sections.map((section) => section.section_type)).toEqual([
      "discover",
      "observe",
      "understand",
      "reflect",
    ]);
    expect(sections.every((section) => section.lesson_id === "lesson-1")).toBe(
      true,
    );

    const observations = callsOn(adminClient.calls, "observations", "insert")[0]
      .args[0] as Array<Record<string, unknown>>;
    expect(observations).toHaveLength(3);
    expect(observations[0]).toMatchObject({
      title: "Sfumato",
      content: "Tones blend without hard outlines.",
      sort_order: 1,
    });

    const questionInsert = callsOn(
      adminClient.calls,
      "quiz_questions",
      "insert",
    )[0].args[0] as Record<string, unknown>;
    expect(questionInsert).toMatchObject({
      lesson_id: "lesson-1",
      question: aiContentFixture.quiz.question,
    });

    const options = callsOn(adminClient.calls, "quiz_options", "insert")[0]
      .args[0] as Array<Record<string, unknown>>;
    expect(options).toHaveLength(4);
    expect(options.filter((option) => option.is_correct)).toEqual([
      expect.objectContaining({ option_text: "Sfumato", is_correct: true }),
    ]);
  });

  it("reuses an artist already linked to the artwork without touching the artists table", async () => {
    const readClient = createScriptedClient({
      artworks: [
        { data: { ...artworkRow, artist_id: "artist-existing" }, error: null },
      ],
      lessons: [{ data: [], error: null }],
    });
    const adminClient = createScriptedClient({
      ...happyAdminScript(),
      artists: [],
    });
    const generate = vi.fn().mockResolvedValue(ok(aiContentFixture));

    const result = await ensureArtworkContent({
      artworkId: "artwork-1",
      readClient: readClient.client,
      adminClient: adminClient.client,
      generate,
    });

    expect(result.status).toBe("generated");
    expect(callsOn(adminClient.calls, "artists")).toEqual([]);

    const artworkUpdate = callsOn(adminClient.calls, "artworks", "update")[0]
      .args[0] as Record<string, unknown>;
    expect(artworkUpdate.artist_id).toBe("artist-existing");
  });

  it("reports an AI failure without writing anything", async () => {
    const readClient = createScriptedClient({
      artworks: [{ data: artworkRow, error: null }],
      lessons: [{ data: [], error: null }],
    });
    const adminClient = createScriptedClient({});
    const generate = vi.fn().mockResolvedValue(err("rate limited"));

    const result = await ensureArtworkContent({
      artworkId: "artwork-1",
      readClient: readClient.client,
      adminClient: adminClient.client,
      generate,
    });

    expect(result).toEqual({ status: "failed", error: "rate limited" });
    expect(adminClient.calls).toEqual([]);
  });

  it("reports a missing artwork", async () => {
    const readClient = createScriptedClient({
      artworks: [{ data: null, error: null }],
    });
    const adminClient = createScriptedClient({});

    const result = await ensureArtworkContent({
      artworkId: "missing",
      readClient: readClient.client,
      adminClient: adminClient.client,
      generate: vi.fn(),
    });

    expect(result).toEqual({ status: "failed", error: "Artwork not found" });
  });
});

describe("persistArtworkContent", () => {
  const artwork = {
    id: "artwork-1",
    title: "Mona Lisa",
    slug: "mona-lisa",
    artistId: "artist-existing",
    movementId: "movement-existing",
  };

  it("rejects a quiz whose correct answer matches no option before writing", async () => {
    const adminClient = createScriptedClient({});

    const result = await persistArtworkContent(adminClient.client, artwork, {
      ...aiContentFixture,
      quiz: { ...aiContentFixture.quiz, correct_answer: "Z" },
    });

    expect(result).toEqual({
      ok: false,
      error: "The AI quiz has no option matching its correct answer",
    });
    expect(adminClient.calls).toEqual([]);
  });

  it("deletes the lesson again when saving its sections fails", async () => {
    const adminClient = createScriptedClient({
      artworks: [{ data: null, error: null }],
      lessons: [
        { data: { id: "lesson-1" }, error: null },
        { data: null, error: null },
      ],
      lesson_sections: [{ data: null, error: { message: "insert failed" } }],
    });

    const result = await persistArtworkContent(
      adminClient.client,
      artwork,
      aiContentFixture,
    );

    expect(result).toEqual({ ok: false, error: "insert failed" });
    expect(callsOn(adminClient.calls, "lessons", "delete")).toHaveLength(1);
  });
});
