import { afterEach, describe, expect, it, vi } from "vitest";

import { getSupabaseEnv, MissingSupabaseEnvError } from "@/lib/supabase/env";

const URL_VAR = "NEXT_PUBLIC_SUPABASE_URL";
const KEY_VAR = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";

function missingFromThrow(): readonly string[] {
  try {
    getSupabaseEnv();
  } catch (error) {
    expect(error).toBeInstanceOf(MissingSupabaseEnvError);
    return (error as MissingSupabaseEnvError).missing;
  }

  throw new Error("Expected getSupabaseEnv to throw");
}

describe("getSupabaseEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the configured URL and publishable key", () => {
    vi.stubEnv(URL_VAR, "https://example.supabase.co");
    vi.stubEnv(KEY_VAR, "sb_publishable_test");

    expect(getSupabaseEnv()).toEqual({
      url: "https://example.supabase.co",
      publishableKey: "sb_publishable_test",
    });
  });

  it("reports both variables when neither is configured", () => {
    vi.stubEnv(URL_VAR, "");
    vi.stubEnv(KEY_VAR, "");

    expect(missingFromThrow()).toEqual([URL_VAR, KEY_VAR]);
  });

  it("names the single variable that is missing", () => {
    vi.stubEnv(URL_VAR, "https://example.supabase.co");
    vi.stubEnv(KEY_VAR, "");

    expect(missingFromThrow()).toEqual([KEY_VAR]);
  });

  it("includes setup instructions in the error message", () => {
    vi.stubEnv(URL_VAR, "");
    vi.stubEnv(KEY_VAR, "");

    expect(() => getSupabaseEnv()).toThrow(
      /Copy \.env\.example to \.env\.local/,
    );
  });

  it("does not fall back to Expo-style variable names", () => {
    vi.stubEnv(URL_VAR, "");
    vi.stubEnv(KEY_VAR, "");
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");

    expect(missingFromThrow()).toEqual([URL_VAR, KEY_VAR]);
  });
});
