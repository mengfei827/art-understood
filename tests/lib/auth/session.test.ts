import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: mocks.createClient,
}));

import { getCurrentUser } from "@/lib/auth/session";

afterEach(() => {
  vi.clearAllMocks();
});

describe("getCurrentUser", () => {
  it("returns the authenticated user", async () => {
    const getUser = vi.fn().mockResolvedValue({
      data: { user: { id: "user-1" } },
      error: null,
    });
    mocks.createClient.mockResolvedValue({ auth: { getUser } });

    await expect(getCurrentUser()).resolves.toEqual({ id: "user-1" });
    expect(getUser).toHaveBeenCalledOnce();
  });

  it("returns null when Supabase rejects the session", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        getUser: async () => ({
          data: { user: null },
          error: new Error("invalid session"),
        }),
      },
    });

    await expect(getCurrentUser()).resolves.toBeNull();
  });
});
