"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { z } from "zod";

import type { AuthFieldErrors, AuthFormState } from "@/lib/auth/form-state";
import { sanitizeNextPath } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validation/auth";

async function getOrigin(): Promise<string> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1")
      ? "http"
      : "https");

  if (host) {
    return `${protocol}://${host}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function fieldErrorsFrom(error: z.ZodError): AuthFieldErrors {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];

    if (typeof key === "string" && !(key in errors)) {
      errors[key] = issue.message;
    }
  }

  return errors as AuthFieldErrors;
}

function nextFrom(formData: FormData): string {
  const value = formData.get("next");

  return sanitizeNextPath(typeof value === "string" ? value : null);
}

function signInErrorMessage(code: string | undefined): string {
  if (code === "email_not_confirmed") {
    return "Confirm your email address before logging in. Check your inbox.";
  }

  if (code === "invalid_credentials") {
    return "Incorrect email or password.";
  }

  return "Could not log in. Please try again.";
}

/**
 * Create an account. Supabase requires email confirmation on this project, so
 * a successful sign-up usually returns a user but no session; the person is
 * told to check their inbox and the confirmation link returns through
 * `/auth/callback`.
 */
export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const next = nextFrom(formData);
  const supabase = await createClient();
  const origin = await getOrigin();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  if (data.session) {
    redirect(next);
  }

  return {
    status: "success",
    message: "Check your inbox for a confirmation link, then log in.",
  };
}

/** Sign in with email and password, then return to the requested page. */
export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: signInErrorMessage(error.code) };
  }

  redirect(nextFrom(formData));
}

/** Sign out and return to the home page. */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
