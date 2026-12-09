"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormNotice } from "@/components/auth/auth-frame";
import { PasswordField } from "@/components/auth/password-field";
import { saveNewPassword } from "@/app/reset-password/actions";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");
    const nextErrors = {};
    if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "The passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      const result = await saveNewPassword(password);
      if (result.error) {
        setNotice(result.error);
        return;
      }
      router.replace("/login?passwordUpdated=1");
      router.refresh();
    } catch {
      setNotice("We couldn't update your password. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <PasswordField id="reset-password" label="New password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} autoComplete="new-password" />
      <PasswordField id="reset-confirm-password" label="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} error={errors.confirmPassword} autoComplete="new-password" name="confirm-password" />
      <p className="auth-helper">Use at least 8 characters.</p>
      <FormNotice>{notice}</FormNotice>
      <button className="button auth-submit" type="submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}<span aria-hidden="true">→</span></button>
      <Link className="auth-home-link" href="/login">← Return to login</Link>
    </form>
  );
}
