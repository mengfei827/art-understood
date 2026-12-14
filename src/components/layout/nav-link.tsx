"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

export type NavLinkProps = {
  href: string;
  label: string;
};

/** Main navigation link that marks itself as the current page. */
export function NavLink({ href, label }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors hover:bg-muted hover:text-foreground",
        isActive
          ? "bg-muted font-medium text-foreground"
          : "text-muted-foreground",
      )}
    >
      {label}
    </Link>
  );
}
