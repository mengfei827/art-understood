"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpAction } from "@/lib/auth/actions";
import { INITIAL_AUTH_STATE } from "@/lib/auth/form-state";

export type SignUpFormProps = {
  /** Where to go after confirming the email and logging in. */
  next?: string;
};

export function SignUpForm({ next = "/" }: SignUpFormProps) {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    INITIAL_AUTH_STATE,
  );

  const loginHref =
    next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login";

  if (state.status === "success") {
    return (
      <div role="status" className="space-y-4 text-center">
        <p className="font-medium">Almost there</p>
        <p className="text-sm text-muted-foreground">{state.message}</p>
        <Link
          href={loginHref}
          className="text-sm font-medium text-primary underline underline-offset-4"
        >
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="displayName">Display name</Label>
        <Input
          id="displayName"
          name="displayName"
          type="text"
          autoComplete="name"
          required
          aria-invalid={Boolean(state.fieldErrors?.displayName)}
          aria-describedby={
            state.fieldErrors?.displayName ? "displayName-error" : undefined
          }
        />
        {state.fieldErrors?.displayName ? (
          <p id="displayName-error" className="text-sm text-red-600">
            {state.fieldErrors.displayName}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "email-error" : undefined
          }
        />
        {state.fieldErrors?.email ? (
          <p id="email-error" className="text-sm text-red-600">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={
            state.fieldErrors?.password ? "password-error" : undefined
          }
        />
        {state.fieldErrors?.password ? (
          <p id="password-error" className="text-sm text-red-600">
            {state.fieldErrors.password}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            At least 8 characters.
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-primary underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
