import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { safeReturnTo } from "@/lib/auth/safe-return-to";

export async function updateSession(request) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase URL and publishable key must be set in .env.local.");
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const isWorkspace = request.nextUrl.pathname === "/app" || request.nextUrl.pathname.startsWith("/app/");
  const isRecoveryPage = request.nextUrl.pathname === "/reset-password";
  const claims = error ? null : data?.claims;
  const recoveryUserId = request.cookies.get("todo-ns-recovery")?.value;

  if ((isWorkspace && !claims?.sub) || (isRecoveryPage && !recoveryUserId)) {
    const destination = isRecoveryPage ? new URL("/forgot-password?error=expired", request.url) : new URL("/login", request.url);
    if (isWorkspace) {
      const returnTo = safeReturnTo(`${request.nextUrl.pathname}${request.nextUrl.search}`);
      destination.searchParams.set("returnTo", returnTo);
    }
    const redirectResponse = NextResponse.redirect(destination);
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return response;
}
