import { describe, expect, it } from "vitest";

import {
  isProtectedPath,
  resolveAuthRedirect,
  sanitizeNextPath,
} from "@/lib/auth/redirect";

describe("sanitizeNextPath", () => {
  it("keeps a same-origin path", () => {
    expect(sanitizeNextPath("/collection")).toBe("/collection");
    expect(sanitizeNextPath("/learning?filter=in-progress")).toBe(
      "/learning?filter=in-progress",
    );
  });

  it("falls back to home for absolute and protocol-relative URLs", () => {
    expect(sanitizeNextPath("https://evil.example/steal")).toBe("/");
    expect(sanitizeNextPath("//evil.example/steal")).toBe("/");
    expect(sanitizeNextPath("/\\evil.example")).toBe("/");
  });

  it("falls back to home for empty or missing values", () => {
    expect(sanitizeNextPath(null)).toBe("/");
    expect(sanitizeNextPath(undefined)).toBe("/");
    expect(sanitizeNextPath("")).toBe("/");
  });
});

describe("isProtectedPath", () => {
  it("matches the collection and learning routes", () => {
    expect(isProtectedPath("/collection")).toBe(true);
    expect(isProtectedPath("/learning")).toBe(true);
    expect(isProtectedPath("/learning/abc")).toBe(true);
  });

  it("does not match public pages or partial name collisions", () => {
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/explore")).toBe(false);
    expect(isProtectedPath("/collection-guide")).toBe(false);
  });
});

describe("resolveAuthRedirect", () => {
  it("sends a guest to login with the requested path as next", () => {
    expect(
      resolveAuthRedirect({
        pathname: "/collection",
        search: "?tab=saved",
        isAuthenticated: false,
      }),
    ).toBe(`/login?next=${encodeURIComponent("/collection?tab=saved")}`);
  });

  it("lets a guest browse public pages", () => {
    expect(
      resolveAuthRedirect({
        pathname: "/explore",
        isAuthenticated: false,
      }),
    ).toBeNull();
  });

  it("lets a guest open artwork and lesson pages", () => {
    expect(
      resolveAuthRedirect({
        pathname: "/artworks/abc",
        isAuthenticated: false,
      }),
    ).toBeNull();
    expect(
      resolveAuthRedirect({
        pathname: "/lessons/abc/intro",
        isAuthenticated: false,
      }),
    ).toBeNull();
  });

  it("lets a signed-in user open protected pages", () => {
    expect(
      resolveAuthRedirect({ pathname: "/learning", isAuthenticated: true }),
    ).toBeNull();
  });

  it("sends a signed-in user away from login to the next page", () => {
    expect(
      resolveAuthRedirect({
        pathname: "/login",
        search: "?next=%2Fcollection",
        isAuthenticated: true,
      }),
    ).toBe("/collection");
  });

  it("ignores an unsafe next value for a signed-in user", () => {
    expect(
      resolveAuthRedirect({
        pathname: "/signup",
        search: "?next=https%3A%2F%2Fevil.example",
        isAuthenticated: true,
      }),
    ).toBe("/");
  });
});
