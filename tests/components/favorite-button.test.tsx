// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({ setFavoriteAction: vi.fn() }));
const router = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("@/lib/favorites/actions", () => actions);
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { FavoriteButton } from "@/components/artwork/favorite-button";

const artworkId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";

beforeEach(() => {
  actions.setFavoriteAction.mockReset();
  router.refresh.mockReset();
});

afterEach(cleanup);

describe("FavoriteButton", () => {
  it("links guests to the login page and back to the artwork", () => {
    render(
      <FavoriteButton
        artworkId={artworkId}
        isFavorite={false}
        isAuthenticated={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Log in to save" }),
    ).toHaveAttribute(
      "href",
      `/login?next=${encodeURIComponent(`/artworks/${artworkId}`)}`,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows Save for a signed-in user without the artwork saved", () => {
    render(
      <FavoriteButton
        artworkId={artworkId}
        isFavorite={false}
        isAuthenticated
      />,
    );

    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();

    const form = screen.getByRole("button", { name: "Save" }).closest("form");
    const favoriteInput = form?.querySelector<HTMLInputElement>(
      'input[name="favorite"]',
    );
    expect(favoriteInput?.value).toBe("true");
  });

  it("shows Saved and asks to remove when the artwork is already saved", () => {
    render(<FavoriteButton artworkId={artworkId} isFavorite isAuthenticated />);

    const button = screen.getByRole("button", { name: "Saved" });
    const form = button.closest("form");
    const favoriteInput = form?.querySelector<HTMLInputElement>(
      'input[name="favorite"]',
    );

    expect(favoriteInput?.value).toBe("false");
  });

  it("submits the form and flips to Saved after the action succeeds", async () => {
    actions.setFavoriteAction.mockResolvedValue({
      status: "success",
      favorite: true,
    });

    render(
      <FavoriteButton
        artworkId={artworkId}
        isFavorite={false}
        isAuthenticated
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByRole("button", { name: "Saved" }),
    ).toBeInTheDocument();
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  });

  it("shows the error returned by the action", async () => {
    actions.setFavoriteAction.mockResolvedValue({
      status: "error",
      message: "permission denied for table favorites",
    });

    render(
      <FavoriteButton
        artworkId={artworkId}
        isFavorite={false}
        isAuthenticated
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "permission denied for table favorites",
    );
  });
});
