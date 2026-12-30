import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createClient } from "@/lib/supabase/server";

const mocks = vi.hoisted(() => {
  const cookieStore = {
    getAll: vi.fn(() => [{ name: "sb-access-token", value: "session-value" }]),
    set: vi.fn(),
  };

  return {
    cookieStore,
    io: vi.fn(async () => undefined),
    cookies: vi.fn(async () => cookieStore),
    createServerClient: vi.fn(
      (url: string, publishableKey: string, options: unknown) => ({
        kind: "server-client" as const,
        url,
        publishableKey,
        options,
      }),
    ),
  };
});

vi.mock("next/cache", () => ({ io: mocks.io }));
vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: mocks.createServerClient,
}));

type CookieToSet = {
  name: string;
  value: string;
  options?: Record<string, unknown>;
};

type ServerClientOptions = {
  cookies: {
    getAll: () => unknown;
    setAll: (cookies: CookieToSet[]) => void;
  };
};

function optionsFromLastCall(): ServerClientOptions {
  const call = mocks.createServerClient.mock.calls.at(-1);

  if (!call) {
    throw new Error("createServerClient was not called");
  }

  return call[2] as ServerClientOptions;
}

describe("createClient (server)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  });

  afterEach(() => {
    mocks.io.mockClear();
    mocks.cookies.mockClear();
    mocks.createServerClient.mockClear();
    mocks.cookieStore.getAll.mockClear();
    mocks.cookieStore.set.mockReset();
    vi.unstubAllEnvs();
  });

  it("waits for request-time IO before creating the Supabase client", async () => {
    const order: string[] = [];
    mocks.io.mockImplementationOnce(async () => {
      order.push("io");
    });
    mocks.cookies.mockImplementationOnce(async () => {
      order.push("cookies");
      return mocks.cookieStore;
    });
    mocks.createServerClient.mockImplementationOnce((url, key, options) => {
      order.push("createServerClient");
      return {
        kind: "server-client" as const,
        url,
        publishableKey: key,
        options,
      };
    });

    await createClient();

    expect(order).toEqual(["io", "cookies", "createServerClient"]);
  });

  it("builds a client from the public environment variables", async () => {
    const client = await createClient();

    expect(mocks.createServerClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "sb_publishable_test",
      expect.objectContaining({
        cookies: expect.objectContaining({
          getAll: expect.any(Function),
          setAll: expect.any(Function),
        }),
      }),
    );
    expect(client).toMatchObject({ kind: "server-client" });
  });

  it("reads cookies from the current request", async () => {
    await createClient();

    const options = optionsFromLastCall();

    expect(options.cookies.getAll()).toEqual([
      { name: "sb-access-token", value: "session-value" },
    ]);
  });

  it("writes refreshed auth cookies back to the response", async () => {
    await createClient();

    const options = optionsFromLastCall();

    options.cookies.setAll([
      { name: "sb-access-token", value: "new-value", options: { path: "/" } },
    ]);

    expect(mocks.cookieStore.set).toHaveBeenCalledWith(
      "sb-access-token",
      "new-value",
      { path: "/" },
    );
  });

  it("ignores the read-only cookie store of a Server Component", async () => {
    mocks.cookieStore.set.mockImplementationOnce(() => {
      throw new Error("Cookies can only be modified in a Server Action");
    });

    await createClient();

    const options = optionsFromLastCall();

    expect(() =>
      options.cookies.setAll([{ name: "sb-access-token", value: "new-value" }]),
    ).not.toThrow();
  });
});
