"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function saveNewPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Use a password with at least 8 characters." };
  }

  const cookieStore = await cookies();
  const recoveryUserId = cookieStore.get("todo-ns-recovery")?.value;
  if (!recoveryUserId) {
    return { error: "Your reset session has expired. Request a new reset link." };
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user || recoveryUserId !== user.id || !(user.email_confirmed_at || user.confirmed_at)) {
    cookieStore.delete("todo-ns-recovery");
    return { error: "Your reset session has expired. Request a new reset link." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    const isWeak = /weak|length|password/i.test(error.message);
    return { error: isWeak ? "Choose a different password with at least 8 characters." : "We couldn't update your password. Check your connection and try again." };
  }

  await supabase.auth.signOut();
  cookieStore.delete("todo-ns-recovery");
  return { success: true };
}
