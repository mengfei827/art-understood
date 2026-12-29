const PROTECTED_PREFIXES = ["/collection", "/learning"];

/**
 * Only allow same-origin, path-relative redirect targets. Anything that could
 * bounce the browser to another host (`https://…`, `//host`, `/\host`) becomes
 * the home page.
 */
export function sanitizeNextPath(value: string | null | undefined): string {
  if (!value) {
    return "/";
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  if (value.includes("\\")) {
    return "/";
  }

  return value;
}

/** Routes that require a signed-in user. */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export type AuthRedirectInput = {
  pathname: string;
  /** Including the leading `?` when present. */
  search?: string;
  isAuthenticated: boolean;
};

/**
 * Decide whether the proxy should redirect before rendering a route.
 * Returns the target path, or null to continue.
 */
export function resolveAuthRedirect({
  pathname,
  search = "",
  isAuthenticated,
}: AuthRedirectInput): string | null {
  if (!isAuthenticated && isProtectedPath(pathname)) {
    return `/login?next=${encodeURIComponent(`${pathname}${search}`)}`;
  }

  if (isAuthenticated && (pathname === "/login" || pathname === "/signup")) {
    const query = new URLSearchParams(search);
    return sanitizeNextPath(query.get("next"));
  }

  return null;
}
