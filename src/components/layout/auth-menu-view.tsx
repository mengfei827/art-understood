import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import { getUserDisplayName } from "@/lib/auth/session";

export type AuthMenuViewProps = {
  user: {
    email?: string | null;
    user_metadata?: Record<string, unknown> | null;
  } | null;
};

/** Presentation for the header account area, independent of how the user is loaded. */
export function AuthMenuView({ user }: AuthMenuViewProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-1">
        <Link
          href="/login"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Log in
        </Link>
        <Link href="/signup" className={buttonVariants({ size: "sm" })}>
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-32 truncate text-sm text-muted-foreground sm:inline">
        {getUserDisplayName(user)}
      </span>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" size="sm">
          Log out
        </Button>
      </form>
    </div>
  );
}
