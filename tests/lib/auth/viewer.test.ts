import { describe, expect, it, vi } from "vitest";

import { getViewer } from "@/lib/auth/viewer";

const session = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: session.getCurrentUser,
}));

describe("getViewer", () => {
  it("identifies a visitor without a session as a guest", async () => {
    session.getCurrentUser.mockResolvedValue(null);

    await expect(getViewer()).resolves.toEqual({ user: null, isGuest: true });
  });

  it("identifies a signed-in user as not a guest", async () => {
    const user = { id: "user-1", email: "ada@example.com" };
    session.getCurrentUser.mockResolvedValue(user);

    await expect(getViewer()).resolves.toEqual({ user, isGuest: false });
  });
});
