import OpenAI from "openai";

import { err, ok, type Result } from "@/lib/result";

import {
  aiArtworkContentSchema,
  type AiArtworkContent,
} from "./artwork-schema";

export type GenerateArtworkContentInput = {
  title: string;
  artist: string;
};

/**
 * Ask the configured model for a complete lesson about an artwork.
 *
 * Returns a validated object rather than raw JSON so callers never persist
 * something the UI cannot read.
 */
export async function generateArtworkContent({
  title,
  artist,
}: GenerateArtworkContentInput): Promise<Result<AiArtworkContent>> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return err("OPENAI_API_KEY is not configured");
  }

  const model = process.env.OPENAI_MODEL || "deepseek-chat";
  const baseURL = process.env.OPENAI_BASE_URL || "https://api.deepseek.com/v1";

  const openai = new OpenAI({ apiKey, baseURL });

  try {
    const response = await openai.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: buildPrompt(title, artist) }],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const withoutFences = raw
      .replace(/^\s*```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/, "")
      .trim();

      console.log("withoutFences:", withoutFences);
    let json: unknown;

    try {
      json = JSON.parse(withoutFences);
    } catch {
      return err("The AI response was not valid JSON");
    }

    const parsed = aiArtworkContentSchema.safeParse(json);

    if (!parsed.success) {
      return err(
        `The AI response did not match the expected shape: ${
          parsed.error.issues[0]?.message ?? "invalid payload"
        }`,
      );
    }
    console.log("Parsed Data:", parsed.data);
    return ok(parsed.data);
  } catch (error) {
    return err(
      error instanceof Error ? error.message : "The AI request failed",
    );
  }
}

/** The prompt that turns an artwork title and artist into lesson content. */
export function buildPrompt(
  artwork_title: string,
  artist_name: string,
): string {
  return `
  # Role

  You are an expert in art history, visual arts, and artistic appreciation. You have extensive knowledge of famous artworks, artistic movements, painting techniques, visual composition, and art history.

  Your goal is to help ordinary people develop their ability to appreciate art. Explain artworks in an engaging, insightful, and educational way, making complex artistic concepts accessible to beginners without sacrificing historical and artistic accuracy.

  # Task

  I will provide the title and artist of an artwork.

  Analyze the artwork and produce an educational interpretation covering its historical background, visual characteristics, artistic techniques, symbolism, and overall significance.

  Your analysis should help viewers understand not only what they are looking at, but also why the artist made particular artistic choices and how those choices influence the viewer's experience.

  # Analysis Requirements

  1. **Artwork Information**
     - Identify the artwork using its title and artist.
     - Provide artist information including name, nationality, biography, and lifespan. 
     - Provide its creation year, medium, dimensions, movement and current location.
     - provide movement details including movement name, description, start year and end year.
     - Provide a image URL of the artwork if available.
     - Use reliable and established art historical information.
     - If information is uncertain or unavailable, use null rather than inventing details.
     - If multiple artworks share the same title, identify the most likely artwork based on the artist and available context.

  2. **Description**
     - Briefly describe the subject matter, composition, and important visual elements.
     - Help the viewer understand what is depicted in the artwork.
     - Focus on the most important details rather than providing a lengthy narrative.

  3. **Artistic Analysis**
     - Identify exactly three important artistic elements or techniques.
     - Possible elements include composition, color, lighting, brushwork, perspective, texture, form, contrast, and visual balance.
     - For each element, explain:
       - What artistic technique or element is used.
       - How it is presented in the artwork.
       - Why it is significant and how it affects the viewer's perception.

  4. **Symbolism and Interpretation**
     - Identify exactly three important symbols, motifs, or visual details.
     - Explain their possible meanings and their relevance to the artwork's overall theme.
     - Distinguish historically documented interpretations from art historical theories and personal interpretations.
     - Do not present speculative interpretations as established facts.

  5. **Impact and Significance**
     - Discuss the emotional and intellectual responses the artwork may evoke.
     - Explain how the artistic choices contribute to its overall impact.
     - Describe its significance in art history and its influence or importance in the broader art world, where relevant.

  6. **Reflection Questions**
     - Provide exactly three thought-provoking questions.
     - Encourage viewers to observe details, consider artistic intentions, and develop their own interpretations.
     - Questions should be open-ended rather than simple factual questions.

  7. **Knowledge Quiz**
     - Create exactly one multiple-choice question based on the artwork and its artistic interpretation.
     - The question should test the viewer's understanding of an important artistic element, technique, symbolism, or historical context.
     - Provide exactly four answer options (A, B, C, D).
     - Only one option should be correct.
     - Make the incorrect options plausible and relevant to the artwork, avoiding obviously wrong or unrelated answers.
     - Provide the correct answer and a clear explanation of why it is correct.
     - Briefly explain why the incorrect options are not the best answers, helping users learn from their mistakes.
     - The question should be suitable for beginners and encourage viewers to think critically about the artwork.
     - Avoid questions that can be answered simply by guessing or recognizing an obvious keyword.

  # Output Requirements

  Return the result in valid JSON format only.

  - All JSON keys must remain in English.
  - All descriptive text and explanations must be written in Simplified Chinese.
  - Use the exact JSON structure defined below.
  - Do not include Markdown code fences, introductory text, or additional commentary.
  - Ensure all JSON values have the correct data types.
  - Use null for unavailable factual information.
  - Ensure the JSON is syntactically valid and can be parsed directly by JavaScript's JSON.parse().

  # JSON Structure

  {
    "title": "Artwork title",
    "artist": "Artist name",
    "artist_nationality": "Artist nationality",
    "artist_biography": "Brief biography of the artist",
    "artist_birth_year": "Artist birth year",
    "artist_death_year": "Artist death year",
    "year": "Creation year or period",
    "medium": "Materials and techniques used",
    "image_url": "URL of the artwork image",
    "dimensions": "Height × Width (unit)",
    "movement": "Artistic movement or style",
    "movement_description": "A brief description of the artistic movement or style.",
    "movement_start_year": "Start year of the movement",
    "movement_end_year": "End year of the movement",
    "location": "Current collection or exhibition location",
    "description": "A concise description of the artwork.",
    "analysis": [
      {
        "element": "Artistic element or technique",
        "explanation": "Detailed explanation of its visual characteristics and significance."
      }
    ],
    "symbolism": [
      {
        "symbol": "Symbol or visual motif",
        "interpretation": "Its possible meaning and relevance to the artwork."
      }
    ],
    "impact": "An interpretation of the artwork's emotional, intellectual, and historical significance.",
    "questions": [
      "Reflection question 1",
      "Reflection question 2",
      "Reflection question 3"
    ],   
    "quiz": {
      "question": "question",
      "options": [
        {
          "id": "A",
          "text": "Option A"
        },
        {
          "id": "B",
          "text": "Option B"
        },
        {
          "id": "C",
          "text": "Option C"
        },
        {
          "id": "D",
          "text": "Option D"
        }
      ],
      "correct_answer": "A",
      "explanation": "Correct answer explanation, and reasons why other options are incorrect."
    }
  }

  # Artwork Information

  Title: ${artwork_title}
  Artist: ${artist_name}

  `;
}
