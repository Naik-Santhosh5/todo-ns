import { NextResponse } from "next/server";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const requestedDestination = safeReturnTo(requestUrl.searchParams.get("next"));
  const destination = requestedDestination === "/app" || requestedDestination.startsWith("/app/")
    ? requestedDestination
    : "/app";
  const code = requestUrl.searchParams.get("code");
  const failurePath = "/signup/check-email?error=expired";

  if (!code) return NextResponse.redirect(new URL(failurePath, request.url));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL(failurePath, request.url));

  return NextResponse.redirect(new URL(destination, request.url));
}
