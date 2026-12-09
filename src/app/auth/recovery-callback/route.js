import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/forgot-password?error=expired", request.url));

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) return NextResponse.redirect(new URL("/forgot-password?error=expired", request.url));

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user || !(user.email_confirmed_at || user.confirmed_at)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/forgot-password?error=expired", request.url));
  }

  const response = NextResponse.redirect(new URL("/reset-password", request.url));
  response.cookies.set("todo-ns-recovery", user.id, {
    httpOnly: true,
    secure: requestUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
