import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/constants/site";

export default function Home() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28">
      <p className="mb-4 text-sm font-medium tracking-[0.25em] text-primary uppercase">
        Art Appreciation, Made Simple
      </p>

      <h1 className="mb-6 font-serif text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
        {SITE.name}
      </h1>

      <p className="mb-4 text-lg leading-relaxed text-muted-foreground">
        {SITE.tagline}
      </p>

      <p className="mb-10 max-w-xl text-base leading-7">
        Discover famous artworks, learn how to look at them, and develop your
        own appreciation of art.
      </p>

      <Badge variant="secondary" className="px-4 py-1.5 text-sm">
        Coming soon
      </Badge>
    </section>
  );
}
