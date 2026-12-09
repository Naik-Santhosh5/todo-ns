import { AuthFrame } from "@/components/auth/auth-frame";
import { LoginForm } from "@/components/auth/login-form";
import { safeReturnTo } from "@/lib/auth/safe-return-to";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return (
    <AuthFrame eyebrow="Welcome back" title="Pick up where you left off." description="Log in to return to your personal workspace.">
      <LoginForm
        returnTo={safeReturnTo(params?.returnTo)}
        verified={params?.verified === "1"}
        passwordUpdated={params?.passwordUpdated === "1"}
        authError={params?.error || ""}
      />
    </AuthFrame>
  );
}
