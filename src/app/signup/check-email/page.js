import { AuthFrame } from "@/components/auth/auth-frame";
import { CheckEmailPanel } from "@/components/auth/check-email-panel";

export const metadata = { title: "Check your email" };

export default async function CheckEmailPage({ searchParams }) {
  const params = await searchParams;
  return (
    <AuthFrame eyebrow="One quick step" title="Check your email" description="Verify your address to keep your Todo NS workspace yours.">
      <CheckEmailPanel expired={params?.error === "expired"} />
    </AuthFrame>
  );
}
