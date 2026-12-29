// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SiteHeader } from "@/components/layout/site-header";
import { LessonStepIndicator } from "@/components/lesson/lesson-step-indicator";

const routing = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => routing.pathname,
}));

// The session-reading menu is covered by auth-menu-view.test.tsx; keep the
// header tests synchronous.
vi.mock("@/components/layout/auth-menu", () => ({
  AuthMenu: () => null,
}));

beforeEach(() => {
  routing.pathname = "/";
});

afterEach(cleanup);

describe("SiteHeader", () => {
  it("renders the brand link and every main navigation item", () => {
    render(<SiteHeader />);

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = within(nav).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "Explore",
      "Collection",
      "Learning",
    ]);
    expect(
      screen.getByRole("link", { name: "Art, Understood." }),
    ).toHaveAttribute("href", "/");
  });

  it("marks the current page with aria-current", () => {
    routing.pathname = "/explore";

    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("keeps a parent section active on a nested route", () => {
    routing.pathname = "/learning/lesson-1";

    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Learning" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("only marks Home active on the exact root path", () => {
    routing.pathname = "/explore";

    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("LessonStepIndicator", () => {
  it("lists the five lesson steps in order", () => {
    render(<LessonStepIndicator current="discover" />);

    const items = within(
      screen.getByRole("list", { name: "Lesson progress" }),
    ).getAllByRole("listitem");

    expect(items.map((item) => item.textContent)).toEqual([
      "Discover",
      "Observe",
      "Understand",
      "Interact",
      "Reflect",
    ]);
  });

  it("marks the current step for assistive technology", () => {
    render(<LessonStepIndicator current="understand" />);

    expect(screen.getByText("Understand")).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.getByText("Observe")).not.toHaveAttribute("aria-current");
  });
});
