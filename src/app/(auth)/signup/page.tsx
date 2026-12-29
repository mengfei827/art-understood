import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth/signup-form";
import { sanitizeNextPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Create an account",
};

export const instant = false;

type SignUpPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">
        Create an account
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Save artworks, track lessons, and keep your progress in one place.
      </p>

      <SignUpForm next={sanitizeNextPath(next)} />
    </div>
  );
}
