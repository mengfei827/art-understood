import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type NavTarget = { href: string; label: string };

export type LessonNavProps = {
  next?: NavTarget;
  back?: NavTarget;
};

/** Forward and backward navigation at the bottom of a lesson screen. */
export function LessonNav({ next, back }: LessonNavProps) {
  return (
    <nav
      aria-label="Lesson navigation"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
    >
      {back ? (
        <Link
          href={back.href}
          className={cn(buttonVariants({ variant: "ghost" }), "-ml-4")}
        >
          {back.label}
        </Link>
      ) : (
        <span />
      )}

      {next ? (
        <Link href={next.href} className={buttonVariants()}>
          {next.label}
        </Link>
      ) : null}
    </nav>
  );
}
