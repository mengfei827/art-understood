import Link from "next/link";

import { NavLink } from "@/components/layout/nav-link";
import { MAIN_NAV, SITE } from "@/lib/constants/site";

/**
 * Application header.
 *
 * Responsive by layout rather than by script: one row on `sm` and up, brand
 * above a horizontally scrollable nav on narrow screens.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-serif text-lg font-semibold tracking-tight text-foreground"
        >
          {SITE.name}
        </Link>

        <nav
          aria-label="Main navigation"
          className="-mx-1 flex items-center gap-1 overflow-x-auto"
        >
          {MAIN_NAV.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>
      </div>
    </header>
  );
}
