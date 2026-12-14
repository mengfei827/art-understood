// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";

afterEach(cleanup);

describe("LoadingState", () => {
  it("announces itself as a polite status", () => {
    render(<LoadingState label="Loading artworks" />);

    const status = screen.getByRole("status");

    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Loading artworks");
  });

  it("falls back to a generic label", () => {
    render(<LoadingState />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
  });
});

describe("EmptyState", () => {
  it("shows the title, description, and action", () => {
    render(
      <EmptyState
        title="Nothing saved yet"
        description="Save an artwork to see it here."
        action={<button type="button">Explore artworks</button>}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Nothing saved yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Save an artwork to see it here."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Explore artworks" }),
    ).toBeInTheDocument();
  });

  it("works without a description or action", () => {
    render(<EmptyState title="No results" />);

    expect(
      screen.getByRole("heading", { name: "No results" }),
    ).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("is announced as an alert carrying the service message", () => {
    render(<ErrorState message="permission denied for table favorites" />);

    const alert = screen.getByRole("alert");

    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveTextContent("permission denied for table favorites");
  });

  it("accepts a custom title", () => {
    render(<ErrorState title="Could not load artwork" message="Not found" />);

    expect(
      screen.getByRole("heading", { name: "Could not load artwork" }),
    ).toBeInTheDocument();
  });
});
