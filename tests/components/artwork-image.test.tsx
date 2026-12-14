// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ArtworkImage } from "@/components/artwork/artwork-image";

afterEach(cleanup);

describe("ArtworkImage", () => {
  it("renders the image with its alt text", () => {
    render(
      <ArtworkImage src="https://example.test/mona-lisa.jpg" alt="Portrait" />,
    );

    expect(screen.getByRole("img")).toHaveAccessibleName("Portrait");
  });

  it("shows a placeholder when there is no source", () => {
    render(<ArtworkImage src={null} alt="Portrait" />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Image unavailable")).toBeInTheDocument();
  });

  it("falls back to the placeholder when the image fails to load", () => {
    render(
      <ArtworkImage src="https://example.test/broken.jpg" alt="Portrait" />,
    );

    fireEvent.error(screen.getByRole("img"));

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Image unavailable")).toBeInTheDocument();
  });

  it("accepts a custom fallback label", () => {
    render(
      <ArtworkImage
        src={null}
        alt="Portrait"
        fallbackLabel="This painting could not be shown"
      />,
    );

    expect(
      screen.getByText("This painting could not be shown"),
    ).toBeInTheDocument();
  });
});
