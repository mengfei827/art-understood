export const SITE = {
  name: "Art, Understood.",
  tagline: "A little art. A deeper perspective.",
  description:
    "Learn to look at famous paintings through short, guided lessons.",
} as const;

export const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/collection", label: "Collection" },
  { href: "/learning", label: "Learning" },
] as const;

export const LESSON_STEPS = [
  { type: "discover", label: "Discover" },
  { type: "observe", label: "Observe" },
  { type: "understand", label: "Understand" },
  { type: "interact", label: "Interact" },
  { type: "reflect", label: "Reflect" },
] as const;

/** Breakpoint reminder for the responsive foundation (Tailwind defaults). */
export const LAYOUT = {
  contentMaxWidth: "max-w-5xl",
  gutter: "px-4 sm:px-6 lg:px-8",
} as const;
