import type { AiArtworkContent } from "@/lib/ai/artwork-schema";

export const aiContentFixture: AiArtworkContent = {
  title: "Mona Lisa",
  artist: "Leonardo da Vinci",
  artist_nationality: "Italian",
  artist_biography: "Italian Renaissance painter and inventor.",
  artist_birth_year: 1452,
  artist_death_year: 1519,
  year: "c. 1503–1519",
  medium: "Oil on poplar panel",
  dimensions: "77 × 53 cm",
  movement: "High Renaissance",
  movement_description: "A flourishing of art in Italy.",
  movement_start_year: 1490,
  movement_end_year: 1527,
  location: "Musée du Louvre",
  description: "A portrait of a seated woman.",
  analysis: [
    { element: "Sfumato", explanation: "Tones blend without hard outlines." },
    { element: "Composition", explanation: "The figure forms a pyramid." },
    { element: "Light", explanation: "Soft modelling across the face." },
  ],
  symbolism: [
    { symbol: "The smile", interpretation: "An ambiguous expression." },
    { symbol: "The landscape", interpretation: "A vast, imagined distance." },
    { symbol: "The hands", interpretation: "A calm, composed gesture." },
  ],
  impact: "It changed the history of portraiture.",
  questions: [
    "What did you notice first?",
    "How does the artist guide your attention?",
    "What feeling does the painting leave with you?",
  ],
  quiz: {
    question: "Which technique blends tones softly without hard outlines?",
    options: [
      { id: "A", text: "Sfumato" },
      { id: "B", text: "Impasto" },
      { id: "C", text: "Fresco" },
      { id: "D", text: "Collage" },
    ],
    correct_answer: "A",
    explanation:
      "Sfumato is a soft blending technique; the others are painting or art techniques with different effects.",
  },
};
