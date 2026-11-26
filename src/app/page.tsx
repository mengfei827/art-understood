import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F4ED] px-6 text-center">
      <div className="max-w-2xl">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-[#A67C52]">
          Art Appreciation, Made Simple
        </p>

        <h1 className="mb-6 font-serif text-5xl font-semibold tracking-tight text-[#25251F] sm:text-6xl">
          Art, Understood.
        </h1>

        <p className="mb-8 text-lg leading-relaxed text-[#637568]">
          A little art. A deeper perspective.
        </p>

        <p className="text-base leading-7 text-[#25251F]">
          Discover famous artworks, learn how to look at them,
          and develop your own appreciation of art.
        </p>

        <div className="mt-10">
          <span className="rounded-full bg-[#A67C52] px-8 py-3 text-sm font-medium text-white">
            Coming Soon
          </span>
        </div>
      </div>
    </main>
  );
}
