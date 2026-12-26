"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormNotice } from "@/components/auth/auth-frame";
import { PasswordField } from "@/components/auth/password-field";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [noticeKind, setNoticeKind] = useState("error");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");
    const nextErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = "Enter a valid email address.";
    if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "The passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      const supabase = createClient();
      const redirectTo = new URL("/auth/callback?next=%2Fapp%3Fverified%3D1", window.location.origin).toString();
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { emailRedirectTo: redirectTo },
      });

      if (error) {
        if (/already registered|already exists/i.test(error.message)) {
          setNoticeKind("info");
          setNotice("An account may already exist for this address. Try logging in or resetting your password.");
          return;
        }
        setNoticeKind("error");
        if (error.status === 429) {
          setNotice("Too many attempts. Wait a little while, then try again.");
        } else if (error.status === 401 || error.status === 403 || /api key|jwt|apikey/i.test(error.message)) {
          console.error("[auth] Supabase rejected the browser key:", error.status, error.code, error.message);
          setNotice("Sign-up is unavailable because the app's account service is misconfigured. Please try again later.");
        } else {
          console.error("[auth] Unexpected sign-up error:", error.status, error.code, error.message);
          setNotice("We couldn't create your account right now. Check your connection and try again.");
        }
        return;
      }

      if (data.session && !data.user?.email_confirmed_at && !data.user?.confirmed_at) {
        await supabase.auth.signOut();
      }
      try {
        sessionStorage.setItem("todo-ns-pending-email", normalizedEmail);
        sessionStorage.setItem("todo-ns-verification-sent-at", String(Math.floor(Date.now() / 1000)));
      } catch {
        // Session storage only prefills the verification screen.
      }
      router.push("/signup/check-email");
    } catch {
      setNoticeKind("error");
      setNotice("We couldn't reach the account service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label className="auth-field" htmlFor="signup-email">
        <span>Email address</span>
        <input id="signup-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "signup-email-error" : undefined} />
        {errors.email ? <span className="field-error" id="signup-email-error">{errors.email}</span> : null}
      </label>
      <PasswordField id="signup-password" label="Password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} autoComplete="new-password" />
      <PasswordField id="signup-confirm-password" label="Confirm password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} error={errors.confirmPassword} autoComplete="new-password" name="confirm-password" />
      <p className="auth-helper">Use at least 8 characters. We’ll ask you to verify your email before opening your workspace.</p>
      <FormNotice kind={noticeKind}>{notice}</FormNotice>
      {noticeKind === "info" ? <p className="auth-inline-action"><Link href="/login">Log in</Link> · <Link href="/forgot-password">Reset your password</Link></p> : null}
      <button className="button auth-submit" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}<span aria-hidden="true">→</span></button>
      <p className="auth-switch">Already have an account? <Link href="/login">Log in</Link></p>
      <Link className="auth-home-link" href="/">← Back to home</Link>
    </form>
  );
}
