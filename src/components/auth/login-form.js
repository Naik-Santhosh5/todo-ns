"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { safeReturnTo } from "@/lib/auth/safe-return-to";
import { FormNotice } from "@/components/auth/auth-frame";
import { PasswordField } from "@/components/auth/password-field";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({ returnTo = "/app", verified = false, passwordUpdated = false, authError = "" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const destination = safeReturnTo(returnTo);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");
    const nextErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) {
        const isUnconfirmed = error.code === "email_not_confirmed" || /email not confirmed/i.test(error.message);
        const isBadCredentials = error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message);
        const isKeyProblem = !isBadCredentials && (error.status === 401 || error.status === 403 || /api key|jwt|apikey/i.test(error.message));
        if (isUnconfirmed) {
          try { sessionStorage.setItem("todo-ns-pending-email", normalizedEmail); } catch { /* Optional convenience for the resend screen. */ }
          setNotice("Please verify your email before logging in. You can resend the verification link here.");
        } else if (error.status === 429) {
          setNotice("Too many attempts. Wait a little while, then try again.");
        } else if (isBadCredentials) {
          setNotice("We couldn't log you in with those details. Check your email and password, then try again.");
        } else if (isKeyProblem) {
          console.error("[auth] Supabase rejected the browser key:", error.status, error.code, error.message);
          setNotice("Login is unavailable because the app's account service is misconfigured. Please try again later.");
        } else {
          console.error("[auth] Unexpected login error:", error.status, error.code, error.message);
          setNotice("Something went wrong while logging you in. Please try again in a moment.");
        }
        return;
      }
      router.replace(destination);
      router.refresh();
    } catch {
      setNotice("We couldn't reach the account service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {verified ? <FormNotice kind="success">Your email is verified. You can log in now.</FormNotice> : null}
      {passwordUpdated ? <FormNotice kind="success">Your password has been updated. Log in with the new password.</FormNotice> : null}
      {authError === "unverified" ? <FormNotice>Please verify your email before opening your workspace.</FormNotice> : null}
      <label className="auth-field" htmlFor="login-email">
        <span>Email address</span>
        <input id="login-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined} />
        {errors.email ? <span className="field-error" id="login-email-error">{errors.email}</span> : null}
      </label>
      <PasswordField id="login-password" label="Password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} autoComplete="current-password" />
      <div className="auth-forgot-row"><Link href="/forgot-password">Forgot password?</Link></div>
      <FormNotice>{notice}</FormNotice>
      {notice.includes("verify your email") ? <p className="auth-inline-action"><Link href="/signup/check-email">Open verification options →</Link></p> : null}
      <button className="button auth-submit" type="submit" disabled={busy}>{busy ? "Logging in…" : "Log in"}<span aria-hidden="true">→</span></button>
      <p className="auth-switch">New to Todo NS? <Link href="/signup">Create an account</Link></p>
      <Link className="auth-home-link" href="/">← Back to home</Link>
    </form>
  );
}
