import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { signInAction, signOutAction, signUpAction } from "@/lib/auth/actions";
import { INITIAL_AUTH_STATE } from "@/lib/auth/form-state";

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  redirect: vi.fn((url: string): never => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  headers: vi.fn(
    async () =>
      new Headers({
        host: "localhost:3000",
        "x-forwarded-proto": "http",
      }),
  ),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      signUp: mocks.signUp,
      signInWithPassword: mocks.signInWithPassword,
      signOut: mocks.signOut,
    },
  }),
}));

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }
  return data;
}

beforeEach(() => {
  mocks.signUp.mockReset();
  mocks.signInWithPassword.mockReset();
  mocks.signOut.mockReset();
  mocks.redirect.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("signUpAction", () => {
  it("returns field errors and does not call Supabase for invalid input", async () => {
    const result = await signUpAction(
      INITIAL_AUTH_STATE,
      form({ displayName: "Ada", email: "not-an-email", password: "short" }),
    );

    expect(result.status).toBe("error");
    expect(result.fieldErrors?.email).toBeTruthy();
    expect(result.fieldErrors?.password).toBeTruthy();
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("passes the display name as metadata and asks for email confirmation", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });

    const result = await signUpAction(
      INITIAL_AUTH_STATE,
      form({
        displayName: "Ada Lovelace",
        email: "ada@example.com",
        password: "correct horse",
        next: "/learning",
      }),
    );

    expect(mocks.signUp).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "correct horse",
      options: {
        data: { display_name: "Ada Lovelace" },
        emailRedirectTo: "http://localhost:3000/auth/callback?next=%2Flearning",
      },
    });
    expect(result.status).toBe("success");
    expect(result.message).toMatch(/confirmation link/);
  });

  it("redirects straight away when Supabase returns a session", async () => {
    mocks.signUp.mockResolvedValue({
      data: { session: { access_token: "token" } },
      error: null,
    });

    await expect(
      signUpAction(
        INITIAL_AUTH_STATE,
        form({
          displayName: "Ada",
          email: "ada@example.com",
          password: "correct horse",
          next: "/learning",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/learning");
  });

  it("surfaces a Supabase error", async () => {
    mocks.signUp.mockResolvedValue({
      data: { session: null },
      error: { message: "User already registered" },
    });

    const result = await signUpAction(
      INITIAL_AUTH_STATE,
      form({
        displayName: "Ada",
        email: "ada@example.com",
        password: "correct horse",
      }),
    );

    expect(result).toEqual({
      status: "error",
      message: "User already registered",
    });
  });
});

describe("signInAction", () => {
  it("maps invalid credentials to a friendly message", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials" },
    });

    const result = await signInAction(
      INITIAL_AUTH_STATE,
      form({ email: "ada@example.com", password: "wrong password" }),
    );

    expect(result).toEqual({
      status: "error",
      message: "Incorrect email or password.",
    });
  });

  it("asks the user to confirm their email when that is why login failed", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: { code: "email_not_confirmed" },
    });

    const result = await signInAction(
      INITIAL_AUTH_STATE,
      form({ email: "ada@example.com", password: "correct horse" }),
    );

    expect(result.message).toMatch(/Confirm your email address/);
  });

  it("redirects to next after a successful login", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });

    await expect(
      signInAction(
        INITIAL_AUTH_STATE,
        form({
          email: "ada@example.com",
          password: "correct horse",
          next: "/collection",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/collection");
  });

  it("rejects an off-site next target and redirects home instead", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });

    await expect(
      signInAction(
        INITIAL_AUTH_STATE,
        form({
          email: "ada@example.com",
          password: "correct horse",
          next: "https://evil.example",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/");
  });

  it("validates the form before calling Supabase", async () => {
    const result = await signInAction(
      INITIAL_AUTH_STATE,
      form({ email: "bad", password: "" }),
    );

    expect(result.fieldErrors?.email).toBeTruthy();
    expect(result.fieldErrors?.password).toBeTruthy();
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });
});

describe("signOutAction", () => {
  it("signs out and returns home", async () => {
    mocks.signOut.mockResolvedValue({ error: null });

    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/");
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
  });
});
