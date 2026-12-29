import { beforeEach, describe, expect, it, vi } from "vitest";

import type { FavoriteActionState } from "@/lib/favorites/action-types";
import { setFavoriteAction } from "@/lib/favorites/actions";

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  createAdminClient: vi.fn(
    async (): Promise<{ client: boolean } | null> => ({ client: true }),
  ),
  addFavorite: vi.fn(),
  removeFavorite: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ getCurrentUser: mocks.getCurrentUser }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: mocks.createAdminClient,
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/services/favorites", () => ({
  addFavorite: mocks.addFavorite,
  removeFavorite: mocks.removeFavorite,
}));

const artworkId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const initial: FavoriteActionState = { status: "idle" };

function form(favorite: string, id = artworkId): FormData {
  const data = new FormData();
  data.set("artworkId", id);
  data.set("favorite", favorite);
  return data;
}

beforeEach(() => {
  mocks.getCurrentUser.mockReset();
  mocks.createAdminClient.mockReset();
  mocks.createAdminClient.mockResolvedValue({ client: true });
  mocks.addFavorite.mockReset();
  mocks.removeFavorite.mockReset();
  mocks.revalidatePath.mockReset();
});

describe("setFavoriteAction", () => {
  it("rejects a malformed artwork id before checking the session", async () => {
    const result = await setFavoriteAction(initial, form("true", "not-a-uuid"));

    expect(result).toEqual({
      status: "error",
      message: "Invalid favourite request",
    });
    expect(mocks.getCurrentUser).not.toHaveBeenCalled();
  });

  it("asks guests to log in", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);

    const result = await setFavoriteAction(initial, form("true"));

    expect(result).toEqual({
      status: "error",
      message: "Log in to save artworks.",
    });
    expect(mocks.addFavorite).not.toHaveBeenCalled();
  });

  it("saves an artwork for the signed-in user", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.addFavorite.mockResolvedValue({ ok: true, data: {} });

    const result = await setFavoriteAction(initial, form("true"));

    expect(result).toEqual({ status: "success", favorite: true });
    expect(mocks.createAdminClient).toHaveBeenCalledOnce();
    expect(mocks.addFavorite).toHaveBeenCalledWith(
      { client: true },
      { userId: "user-1", artworkId },
    );
    expect(mocks.removeFavorite).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith(`/artworks/${artworkId}`);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/collection");
  });

  it("returns an error when the admin client is unavailable", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.createAdminClient.mockResolvedValue(null);

    const result = await setFavoriteAction(initial, form("true"));

    expect(result).toEqual({
      status: "error",
      message: "Saving artworks is temporarily unavailable.",
    });
    expect(mocks.addFavorite).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("removes an artwork for the signed-in user", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.removeFavorite.mockResolvedValue({ ok: true, data: true });

    const result = await setFavoriteAction(initial, form("false"));

    expect(result).toEqual({ status: "success", favorite: false });
    expect(mocks.removeFavorite).toHaveBeenCalledWith(
      { client: true },
      { userId: "user-1", artworkId },
    );
    expect(mocks.addFavorite).not.toHaveBeenCalled();
  });

  it("surfaces a service error", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.addFavorite.mockResolvedValue({
      ok: false,
      error: "permission denied for table favorites",
    });

    const result = await setFavoriteAction(initial, form("true"));

    expect(result).toEqual({
      status: "error",
      message: "permission denied for table favorites",
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
