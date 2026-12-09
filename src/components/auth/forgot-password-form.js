"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FormNotice } from "@/components/auth/auth-frame";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm({ expired = false }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(expired ? "That reset link expired or was already used. Request a fresh link to continue." : "");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const redirectTo = new URL("/auth/recovery-callback", window.location.origin).toString();
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo });
      if (requestError) {
        if (requestError.status === 429) {
          setNotice("Too many requests. Wait a little while before trying again.");
        } else {
          setNotice("We couldn't reach the account service. Check your connection and try again.");
        }
        return;
      }
      setSent(true);
      setNotice("If an account matches that address, a password reset link will arrive shortly. Check your spam folder too.");
    } catch {
      setNotice("We couldn't reach the account service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {sent ? <div className="email-check-icon" aria-hidden="true">✉</div> : null}
      <label className="auth-field" htmlFor="forgot-email">
        <span>Email address</span>
        <input id="forgot-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required aria-invalid={Boolean(error)} aria-describedby={error ? "forgot-email-error" : undefined} />
        {error ? <span className="field-error" id="forgot-email-error">{error}</span> : null}
      </label>
      <FormNotice kind={sent ? "success" : "error"}>{notice}</FormNotice>
      <button className="button auth-submit" type="submit" disabled={busy}>{busy ? "Sending…" : sent ? "Send another link" : "Send reset link"}<span aria-hidden="true">→</span></button>
      <Link className="auth-home-link" href="/login">← Back to login</Link>
    </form>
  );
}
