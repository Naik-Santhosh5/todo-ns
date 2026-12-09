import { AuthFrame } from "@/components/auth/auth-frame";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <AuthFrame eyebrow="Start with a clear mind" title="Your next chapter starts here." description="Create your private Todo NS workspace. It only takes a moment.">
      <SignupForm />
    </AuthFrame>
  );
}
