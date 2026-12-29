// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/actions", () => ({ signOutAction: vi.fn() }));

import { AuthMenuView } from "@/components/layout/auth-menu-view";

afterEach(cleanup);

describe("AuthMenuView", () => {
  it("shows log in and sign up links for guests", () => {
    render(<AuthMenuView user={null} />);

    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute(
      "href",
      "/signup",
    );
    expect(
      screen.queryByRole("button", { name: "Log out" }),
    ).not.toBeInTheDocument();
  });

  it("shows the display name and a log out button for a signed-in user", () => {
    render(
      <AuthMenuView
        user={{
          email: "ada@example.com",
          user_metadata: { display_name: "Ada Lovelace" },
        }}
      />,
    );

    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Log in" }),
    ).not.toBeInTheDocument();
  });

  it("falls back to the email when no display name is set", () => {
    render(
      <AuthMenuView user={{ email: "ada@example.com", user_metadata: {} }} />,
    );

    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
  });
});
