import { WorkspacePage } from "@/components/workspace/workspace-page";
import { SettingsForm } from "@/components/workspace/settings-form";
import { OrganizationManager } from "@/components/workspace/organization-manager";
import { createClient } from "@/lib/supabase/server";
export const metadata = { title: "Settings | Todo NS" };
export default async function SettingsPage() { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); const [{ data: profile }, { data: lists }, { data: categories }] = await Promise.all([supabase.from("profiles").select("display_name, theme_preference").eq("id", user.id).maybeSingle(), supabase.from("task_lists").select("id, name, is_inbox, position").order("position"), supabase.from("categories").select("id, name, color_key").order("name")]); return <WorkspacePage title="Settings" description="Make Todo NS feel like yours."><SettingsForm displayName={profile?.display_name || ""} theme={profile?.theme_preference || "dark"} /><OrganizationManager lists={lists || []} categories={categories || []} /></WorkspacePage>; }
