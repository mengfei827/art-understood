import { SITE } from "@/lib/constants/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>{SITE.name}</p>
        <p>{SITE.tagline}</p>
      </div>
    </footer>
  );
}
