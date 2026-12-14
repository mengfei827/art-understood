import { describe, expect, it } from "vitest";

import { signInSchema, signUpSchema } from "@/lib/validation/auth";
import {
  favoriteInputSchema,
  progressInputSchema,
  quizSubmissionSchema,
} from "@/lib/validation/learning";
import {
  emailSchema,
  passwordSchema,
  slugSchema,
  uuidSchema,
} from "@/lib/validation/primitives";

const uuid = "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d";

describe("primitives", () => {
  it("accepts a UUID and rejects anything else", () => {
    expect(uuidSchema.safeParse(uuid).success).toBe(true);
    expect(uuidSchema.safeParse("123").success).toBe(false);
  });

  it("accepts a lowercase hyphenated slug", () => {
    expect(slugSchema.safeParse("the-starry-night").success).toBe(true);
  });

  it("rejects slugs with capitals, spaces, or trailing hyphens", () => {
    for (const value of ["The-Starry-Night", "the starry night", "starry-"]) {
      expect(slugSchema.safeParse(value).success, value).toBe(false);
    }
  });

  it("validates email addresses", () => {
    expect(emailSchema.safeParse("ada@example.com").success).toBe(true);
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
  });

  it("requires a password of at least 8 characters", () => {
    expect(passwordSchema.safeParse("1234567").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(true);
  });
});

describe("auth schemas", () => {
  it("accepts a valid sign-up and trims the display name", () => {
    const parsed = signUpSchema.parse({
      displayName: "  Ada  ",
      email: "ada@example.com",
      password: "correct horse",
    });

    expect(parsed.displayName).toBe("Ada");
  });

  it("reports the missing field on an invalid sign-up", () => {
    const result = signUpSchema.safeParse({
      displayName: "",
      email: "ada@example.com",
      password: "correct horse",
    });

    expect(result.success).toBe(false);
  });

  it("requires a password on sign-in but not a length", () => {
    expect(
      signInSchema.safeParse({ email: "ada@example.com", password: "x" })
        .success,
    ).toBe(true);
    expect(
      signInSchema.safeParse({ email: "ada@example.com", password: "" })
        .success,
    ).toBe(false);
  });
});

describe("learning schemas", () => {
  it("validates a favourite pair", () => {
    expect(
      favoriteInputSchema.safeParse({ userId: uuid, artworkId: uuid }).success,
    ).toBe(true);
    expect(
      favoriteInputSchema.safeParse({ userId: uuid, artworkId: "x" }).success,
    ).toBe(false);
  });

  it("limits progress section names to the lesson steps", () => {
    expect(
      progressInputSchema.safeParse({
        userId: uuid,
        lessonId: uuid,
        lastSection: "interact",
      }).success,
    ).toBe(true);
    expect(
      progressInputSchema.safeParse({
        userId: uuid,
        lessonId: uuid,
        lastSection: "quiz",
      }).success,
    ).toBe(false);
  });

  it("requires at least one quiz answer", () => {
    expect(
      quizSubmissionSchema.safeParse({
        userId: uuid,
        lessonId: uuid,
        answers: [],
      }).success,
    ).toBe(false);

    expect(
      quizSubmissionSchema.safeParse({
        userId: uuid,
        lessonId: uuid,
        answers: [{ questionId: uuid, optionId: uuid }],
      }).success,
    ).toBe(true);
  });
});
