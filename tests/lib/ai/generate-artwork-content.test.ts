import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildPrompt,
  generateArtworkContent,
} from "@/lib/ai/generate-artwork-content";

import { aiContentFixture } from "../../fixtures/ai-content";

const openai = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create: openai.create } };
  },
}));

function completion(content: string) {
  return { choices: [{ message: { content } }] };
}

beforeEach(() => {
  vi.stubEnv("OPENAI_API_KEY", "test-key");
  vi.stubEnv("OPENAI_MODEL", "test-model");
  vi.stubEnv("OPENAI_BASE_URL", "https://example.test/v1");
  openai.create.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("generateArtworkContent", () => {
  it("returns the parsed artwork content", async () => {
    openai.create.mockResolvedValue(
      completion(JSON.stringify(aiContentFixture)),
    );

    const result = await generateArtworkContent({
      title: "Mona Lisa",
      artist: "Leonardo da Vinci",
    });

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data.title).toBe("Mona Lisa");
    expect(result.data.quiz.correct_answer).toBe("A");
    expect(openai.create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "test-model",
        response_format: { type: "json_object" },
      }),
    );
  });

  it("strips Markdown code fences around the JSON", async () => {
    openai.create.mockResolvedValue(
      completion("```json\n" + JSON.stringify(aiContentFixture) + "\n```"),
    );

    const result = await generateArtworkContent({
      title: "Mona Lisa",
      artist: "Leonardo da Vinci",
    });

    expect(result.ok).toBe(true);
  });

  it("reports invalid JSON without throwing", async () => {
    openai.create.mockResolvedValue(completion("this is not json"));

    await expect(
      generateArtworkContent({ title: "Mona Lisa", artist: "Leonardo" }),
    ).resolves.toEqual({
      ok: false,
      error: "The AI response was not valid JSON",
    });
  });

  it("reports a response that does not match the schema", async () => {
    openai.create.mockResolvedValue(completion(JSON.stringify({ title: "x" })));

    const result = await generateArtworkContent({
      title: "Mona Lisa",
      artist: "Leonardo",
    });

    expect(result.ok).toBe(false);
  });

  it("reports a network error from the SDK", async () => {
    openai.create.mockRejectedValue(new Error("connection refused"));

    await expect(
      generateArtworkContent({ title: "Mona Lisa", artist: "Leonardo" }),
    ).resolves.toEqual({ ok: false, error: "connection refused" });
  });

  it("fails clearly when the API key is not configured", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");

    const result = await generateArtworkContent({
      title: "Mona Lisa",
      artist: "Leonardo",
    });

    expect(result).toEqual({
      ok: false,
      error: "OPENAI_API_KEY is not configured",
    });
    expect(openai.create).not.toHaveBeenCalled();
  });
});

describe("buildPrompt", () => {
  it("includes the artwork title and artist", () => {
    const prompt = buildPrompt("The Starry Night", "Vincent van Gogh");

    expect(prompt).toContain("Title: The Starry Night");
    expect(prompt).toContain("Artist: Vincent van Gogh");
  });
});
