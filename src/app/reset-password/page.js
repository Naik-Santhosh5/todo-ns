import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthFrame } from "@/components/auth/auth-frame";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  const cookieStore = await cookies();
  const recoveryUserId = cookieStore.get("todo-ns-recovery")?.value;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || recoveryUserId !== user.id || !(user.email_confirmed_at || user.confirmed_at)) {
    redirect("/forgot-password?error=expired");
  }

  return <AuthFrame eyebrow="Account recovery" title="Choose a new password" description="Use at least 8 characters. You’ll be asked to log in again after saving."><ResetPasswordForm /></AuthFrame>;
}
