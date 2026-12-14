import { z } from "zod";

/**
 * Primitive schemas shared by forms, services, and route handlers.
 */

export const uuidSchema = z.uuid("Expected a valid identifier");

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(120, "Slug is too long")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens",
  );

export const emailSchema = z
  .email("Enter a valid email address")
  .max(254, "Email is too long");

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters");

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Display name is required")
  .max(60, "Display name is too long");

export const shortTextSchema = z
  .string()
  .trim()
  .min(1, "This field is required")
  .max(500, "Use at most 500 characters");

export const longTextSchema = z
  .string()
  .trim()
  .min(1, "This field is required")
  .max(5000, "Use at most 5000 characters");

/** The first human-readable message from a failed parse. */
export function issueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}
