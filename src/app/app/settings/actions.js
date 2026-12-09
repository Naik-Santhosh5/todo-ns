"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveSettings(formData) {
  const displayName = String(formData.get("displayName") || "").trim();
  const theme = String(formData.get("theme") || "");
  if (!displayName || displayName.length > 80) return { error: "Enter a name between 1 and 80 characters." };
  if (!["dark", "light", "system"].includes(theme)) return { error: "Choose a valid theme." };
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || !(user.email_confirmed_at || user.confirmed_at)) return { error: "Your session has expired. Sign in again." };
  const { error } = await supabase.from("profiles").update({ display_name: displayName, theme_preference: theme }).eq("id", user.id);
  if (error) return { error: "We couldn't save your settings. Please try again." };
  revalidatePath("/app", "layout");
  return { success: true };
}
