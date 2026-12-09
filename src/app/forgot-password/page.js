import { AuthFrame } from "@/components/auth/auth-frame";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = { title: "Reset your password" };

export default async function ForgotPasswordPage({ searchParams }) {
  const params = await searchParams;
  return (
    <AuthFrame eyebrow="Account recovery" title="Forgot your password?" description="Enter the email address you use for Todo NS. We’ll send a reset link if an account matches.">
      <ForgotPasswordForm expired={params?.error === "expired"} />
    </AuthFrame>
  );
}
