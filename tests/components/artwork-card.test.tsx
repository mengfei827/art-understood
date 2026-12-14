// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ArtworkCard } from "@/components/artwork/artwork-card";
import type { ArtworkCard as ArtworkCardData } from "@/types/domain";

afterEach(cleanup);

const artwork: ArtworkCardData = {
  id: "artwork-1",
  title: "Mona Lisa",
  slug: "mona-lisa",
  yearCreated: "c. 1503–1519",
  imageUrl: "https://example.test/mona-lisa.jpg",
  imageAltText: "Portrait of a woman with an enigmatic smile",
  imageSource: "Musée du Louvre",
  isFeatured: false,
  artist: { id: "artist-1", name: "Leonardo da Vinci" },
};

describe("ArtworkCard", () => {
  it("links to the artwork detail page", () => {
    render(<ArtworkCard artwork={artwork} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/artworks/artwork-1",
    );
  });

  it("shows the title, artist, and year", () => {
    render(<ArtworkCard artwork={artwork} />);

    expect(
      screen.getByRole("heading", { name: "Mona Lisa" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Leonardo da Vinci · c. 1503–1519"),
    ).toBeInTheDocument();
  });

  it("uses the alt text for the image", () => {
    render(<ArtworkCard artwork={artwork} />);

    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Portrait of a woman with an enigmatic smile",
    );
  });

  it("falls back to the title when there is no alt text", () => {
    render(<ArtworkCard artwork={{ ...artwork, imageAltText: null }} />);

    expect(screen.getByRole("img")).toHaveAccessibleName("Mona Lisa");
  });

  it("shows a placeholder when the artwork has no image", () => {
    render(<ArtworkCard artwork={{ ...artwork, imageUrl: null }} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Image unavailable")).toBeInTheDocument();
  });

  it("handles a missing artist and year", () => {
    render(
      <ArtworkCard artwork={{ ...artwork, artist: null, yearCreated: null }} />,
    );

    expect(screen.getByText("Unknown artist")).toBeInTheDocument();
  });
});
