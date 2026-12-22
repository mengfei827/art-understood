import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArtworkImage } from "@/components/artwork/artwork-image";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { getArtworkById } from "@/services/artworks";
import OpenAI from "openai";

type ArtworkPageProps = {
  params: Promise<{ id: string }>;
};

/**
 * The page and its metadata both need the artwork id and the user's cookies, so
 * there is nothing meaningful to prerender without them. Opting out of instant
 * navigation lets the route block on its data instead of failing prerender.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: ArtworkPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const result = await getArtworkById(supabase, id);

  if (!result.ok) {
    return { title: "Artwork not found" };
  }

  // Resolved before the response starts streaming, so a missing artwork gets a
  // real 404 status as well as the not-found screen.
  if (!result.data) {
    notFound();
  }

  return {
    title: result.data.title,
    description: result.data.description ?? undefined,
  };
}

async function connectToOpenAI(artwork_title: string, artist_name: string) {
  const openai_api_key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "deepseek-chat";
  const base_url = process.env.OPENAI_BASE_URL || "https://api.deepseek.com/v1";
  const openai = new OpenAI({
    apiKey: openai_api_key,
    baseURL: base_url,
  });
  //const user_prompt = "What is the capital of France?";
  const user_prompt = `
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
     - Provide its creation year, medium, dimensions, movement and current location.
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
    "year": "Creation year or period",
    "medium": "Materials and techniques used",
    "dimensions": "Height × Width (unit)",
    "movement": "Artistic movement or style",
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

  try {
    const response = await openai.chat.completions.create({
      model: model,
      response_format: {"type": "json_object"},
      messages: [
        { role: "user", content: user_prompt }
      ]
    });
    console.log(response.choices[0].message.content);
    return response.choices[0].message.content;
  } catch (error) {
    console.error("Error testing OpenAI:", error);
    return "";
  }
}

export default async function ArtworkDetailPage({ params }: ArtworkPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const result = await getArtworkById(supabase, id);

  if (!result.ok) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState title="Could not load artwork" message={result.error} />
      </div>
    );
  }

  if (!result.data) {
    notFound();
  }

  const artwork = result.data;
  const openaiResponse = await connectToOpenAI(artwork.title, artwork.artist?.name ?? "Unknown artist");
  const artwork_detail_from_ai = openaiResponse ? JSON.parse(openaiResponse) : null;
  console.log(artwork_detail_from_ai);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link
          href="/explore"
          className="text-muted-foreground hover:text-foreground"
        >
          Explore
        </Link>
        <span aria-hidden="true" className="mx-2 text-muted-foreground">
          /
        </span>
        <span aria-current="page">{artwork_detail_from_ai.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.imageAltText ?? artwork.title}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
          />
        </div>

        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {artwork_detail_from_ai.title}
          </h1>

          <p className="mt-3 text-lg text-muted-foreground">
            {artwork_detail_from_ai.artist}
            {artwork_detail_from_ai.year ? ` · ${artwork_detail_from_ai.year}` : ""}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            {artwork_detail_from_ai.medium ? (
              <div>
                <dt className="text-muted-foreground">Medium</dt>
                <dd>{artwork_detail_from_ai.medium}</dd>
              </div>
            ) : null}

            {artwork_detail_from_ai.dimensions ? (
              <div>
                <dt className="text-muted-foreground">Dimensions</dt>
                <dd>{artwork_detail_from_ai.dimensions}</dd>
              </div>
            ) : null}

            {artwork_detail_from_ai.movement ? (
              <div>
                <dt className="text-muted-foreground">Movement</dt>
                <dd>{artwork_detail_from_ai.movement}</dd>
              </div>
            ) : null}

            {artwork_detail_from_ai.location ? (
              <div>
                <dt className="text-muted-foreground">Collection</dt>
                <dd>
                  {artwork.museumUrl ? (
                    <a
                      href={artwork.museumUrl}
                      className="underline underline-offset-4 hover:text-primary"
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      {artwork_detail_from_ai.location}
                    </a>
                  ) : (
                    artwork_detail_from_ai.location
                  )}
                </dd>
              </div>
            ) : null}
          </dl>

          {artwork_detail_from_ai.description ? (
            <p className="mt-6 leading-7">{artwork_detail_from_ai.description}</p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {artwork.lesson ? (
              <Link
                href={`/lessons/${artwork.lesson.id}/intro`}
                className={buttonVariants()}
              >
                Start the lesson · {artwork.lesson.estimatedMinutes} min
              </Link>
            ) : (
              <Badge variant="secondary">Lesson coming soon</Badge>
            )}
          </div>

          {artwork.artist?.biography ? (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="font-serif text-lg font-semibold">
                About {artwork.artist.name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {artwork.artist.biography}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {artwork.imageLicense ||
      artwork.imageAttribution ||
      artwork.imageSource ? (
        <footer className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          {artwork.imageAttribution ? <p>{artwork.imageAttribution}</p> : null}
          {artwork.imageSource ? <p>Source: {artwork.imageSource}</p> : null}
          {artwork.imageLicense ? <p>Rights: {artwork.imageLicense}</p> : null}
        </footer>
      ) : null}
    </div>
  );
}
