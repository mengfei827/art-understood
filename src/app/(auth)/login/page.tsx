import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { sanitizeNextPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Log in",
};

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const safeNext = sanitizeNextPath(next);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">
        Log in
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Log in to save artworks and track your learning.
      </p>

      <LoginForm
        next={safeNext}
        notice={safeNext !== "/" ? "Log in to continue." : undefined}
      />
    </div>
  );
}
