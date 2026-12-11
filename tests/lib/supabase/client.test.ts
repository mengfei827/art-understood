import { afterEach, describe, expect, it, vi } from "vitest";

import { createClient } from "@/lib/supabase/client";
import { MissingSupabaseEnvError } from "@/lib/supabase/env";

const mocks = vi.hoisted(() => ({
  createBrowserClient: vi.fn((url: string, publishableKey: string) => ({
    kind: "browser-client" as const,
    url,
    publishableKey,
  })),
}));

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: mocks.createBrowserClient,
}));

describe("createClient (browser)", () => {
  afterEach(() => {
    mocks.createBrowserClient.mockClear();
    vi.unstubAllEnvs();
  });

  it("builds a client from the public environment variables", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");

    const client = createClient();

    expect(mocks.createBrowserClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "sb_publishable_test",
    );
    expect(client).toEqual({
      kind: "browser-client",
      url: "https://example.supabase.co",
      publishableKey: "sb_publishable_test",
    });
  });

  it("does not create a client when the configuration is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");

    expect(() => createClient()).toThrow(MissingSupabaseEnvError);
    expect(mocks.createBrowserClient).not.toHaveBeenCalled();
  });
});
