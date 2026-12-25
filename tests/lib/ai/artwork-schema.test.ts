import { describe, expect, it } from "vitest";

import { aiArtworkContentSchema } from "@/lib/ai/artwork-schema";

import { aiContentFixture } from "../../fixtures/ai-content";

describe("aiArtworkContentSchema", () => {
  it("accepts the documented payload", () => {
    const parsed = aiArtworkContentSchema.safeParse(aiContentFixture);

    expect(parsed.success).toBe(true);
  });

  it("normalises empty strings and blanks to null", () => {
    const parsed = aiArtworkContentSchema.parse({
      ...aiContentFixture,
      location: "   ",
      medium: "",
    });

    expect(parsed.location).toBeNull();
    expect(parsed.medium).toBeNull();
  });

  it("coerces numeric strings in year fields", () => {
    const parsed = aiArtworkContentSchema.parse({
      ...aiContentFixture,
      artist_birth_year: "1452",
      movement_start_year: "1490",
    });

    expect(parsed.artist_birth_year).toBe(1452);
    expect(parsed.movement_start_year).toBe(1490);
  });

  it("turns unparseable years into null instead of failing", () => {
    const parsed = aiArtworkContentSchema.parse({
      ...aiContentFixture,
      artist_birth_year: "unknown",
      movement_end_year: "c. 1520s",
    });

    expect(parsed.artist_birth_year).toBeNull();
    expect(parsed.movement_end_year).toBeNull();
  });

  it("defaults missing optional arrays", () => {
    const { analysis, symbolism, questions, ...rest } = aiContentFixture;

    void analysis;
    void symbolism;
    void questions;

    const parsed = aiArtworkContentSchema.parse(rest);

    expect(parsed.analysis).toEqual([]);
    expect(parsed.symbolism).toEqual([]);
    expect(parsed.questions).toEqual([]);
  });

  it("rejects a payload without a quiz", () => {
    const { quiz, ...rest } = aiContentFixture;

    void quiz;

    expect(aiArtworkContentSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects a quiz with fewer than two options", () => {
    const result = aiArtworkContentSchema.safeParse({
      ...aiContentFixture,
      quiz: {
        ...aiContentFixture.quiz,
        options: [{ id: "A", text: "Only option" }],
      },
    });

    expect(result.success).toBe(false);
  });
});
