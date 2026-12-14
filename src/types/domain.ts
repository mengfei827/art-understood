import type { Database } from "./database.types";

/**
 * Row types generated from the database. Use these when you need the exact
 * shape of a table row (for example in an insert payload).
 */
type Tables = Database["public"]["Tables"];

export type Artist = Tables["artists"]["Row"];
export type ArtMovement = Tables["art_movements"]["Row"];
export type Artwork = Tables["artworks"]["Row"];
export type Lesson = Tables["lessons"]["Row"];
export type LessonSection = Tables["lesson_sections"]["Row"];
export type Observation = Tables["observations"]["Row"];
export type QuizQuestion = Tables["quiz_questions"]["Row"];
export type QuizOption = Tables["quiz_options"]["Row"];
export type Profile = Tables["user_profiles"]["Row"];
export type Favorite = Tables["favorites"]["Row"];
export type UserProgress = Tables["user_progress"]["Row"];
export type QuizAttempt = Tables["quiz_attempts"]["Row"];

export type LessonSectionType = LessonSection["section_type"];

/**
 * Shapes returned by the service layer.
 *
 * These are deliberately flatter and camelCased rather than exposing raw
 * PostgREST rows, so components never depend on column names or on how a join
 * happens to be nested.
 */

export type ArtworkCard = {
  id: string;
  title: string;
  slug: string;
  yearCreated: string | null;
  imageUrl: string | null;
  imageAltText: string | null;
  imageSource: string | null;
  isFeatured: boolean;
  artist: { id: string; name: string } | null;
};

export type ArtworkDetail = {
  id: string;
  title: string;
  slug: string;
  yearCreated: string | null;
  medium: string | null;
  dimensions: string | null;
  description: string | null;
  imageUrl: string | null;
  imageAltText: string | null;
  imageSource: string | null;
  imageLicense: string | null;
  imageAttribution: string | null;
  museumName: string | null;
  museumUrl: string | null;
  isFeatured: boolean;
  artist: {
    id: string;
    name: string;
    biography: string | null;
  } | null;
  movement: { id: string; name: string } | null;
  lesson: {
    id: string;
    title: string;
    slug: string;
    estimatedMinutes: number;
  } | null;
};

export type LessonStep = {
  id: string;
  type: LessonSectionType;
  title: string;
  content: string;
};

export type LessonObservation = {
  id: string;
  title: string;
  content: string;
};

export type LessonQuizOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type LessonQuizQuestion = {
  id: string;
  question: string;
  explanation: string | null;
  options: LessonQuizOption[];
};

export type LessonSummary = {
  id: string;
  title: string;
  slug: string;
  introduction: string;
  estimatedMinutes: number;
  difficulty: string;
  artwork: {
    id: string;
    title: string;
    imageUrl: string | null;
    artistName: string | null;
  } | null;
};

export type LessonBundle = LessonSummary & {
  significance: string;
  steps: LessonStep[];
  observations: LessonObservation[];
  questions: LessonQuizQuestion[];
};

export type FavoriteArtwork = ArtworkCard;

export type ProgressWithLesson = {
  id: string;
  lessonId: string;
  isCompleted: boolean;
  score: number | null;
  lastSection: string | null;
  completedAt: string | null;
  updatedAt: string;
  lesson: { id: string; title: string; slug: string } | null;
};
