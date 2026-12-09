import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/workspace/app-shell";

export default async function ProtectedWorkspaceLayout({ children }) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) redirect("/login?returnTo=%2Fapp");

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user || !(user.email_confirmed_at || user.confirmed_at)) {
    await supabase.auth.signOut();
    redirect("/login?returnTo=%2Fapp&error=unverified");
  }

  const [profileResult, listsResult, categoriesResult] = await Promise.all([
    supabase.from("profiles").select("display_name, theme_preference").eq("id", user.id).maybeSingle(),
    supabase.from("task_lists").select("id, name, is_inbox, position").order("position").order("created_at"),
    supabase.from("categories").select("id, name, color_key").order("name"),
  ]);

  const theme = ["dark", "light", "system"].includes(profileResult.data?.theme_preference)
    ? profileResult.data.theme_preference
    : "dark";

  return (
    <AppShell
      user={{ email: user.email || "", displayName: profileResult.data?.display_name || "" }}
      theme={theme}
      lists={listsResult.data || []}
      categories={categoriesResult.data || []}
    >
      {children}
    </AppShell>
  );
}
