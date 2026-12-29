import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { resolveAuthRedirect } from "@/lib/auth/redirect";
import type { Database } from "@/types/database.types";

import { getSupabaseEnv } from "./env";

/**
 * Refresh the Supabase session on every request and apply the route rules:
 * guests are sent to `/login` from account-only pages, and signed-in users are
 * sent away from the login and sign-up pages.
 */
export async function updateSession(
  request: NextRequest,
): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const { url, publishableKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() validates the token with the Auth service; do not trust
  // getSession() for access decisions.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const redirectTo = resolveAuthRedirect({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    isAuthenticated: Boolean(user),
  });

  if (redirectTo) {
    const redirectResponse = NextResponse.redirect(
      new URL(redirectTo, request.url),
    );

    // Keep any refreshed auth cookies on the redirect response.
    response.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));

    return redirectResponse;
  }

  return response;
}
