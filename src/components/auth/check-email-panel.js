"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { FormNotice } from "@/components/auth/auth-frame";

function subscribeClock(onChange) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

function getClientTime() {
  return Math.floor(Date.now() / 1000);
}

function getServerTime() {
  return 0;
}

function getSentAt() {
  return sessionStorage.getItem("todo-ns-verification-sent-at") || "0";
}

function getPendingEmail() {
  return sessionStorage.getItem("todo-ns-pending-email") || "";
}

function maskEmail(value) {
  const [name, domain] = value.split("@");
  if (!name || !domain) return "your email address";
  const visible = name.length < 3 ? name[0] : name.slice(0, 2);
  return `${visible}${"•".repeat(Math.min(Math.max(name.length - visible.length, 2), 6))}@${domain}`;
}

export function CheckEmailPanel({ expired = false }) {
  const email = useSyncExternalStore(subscribeClock, getPendingEmail, () => "");
  const [notice, setNotice] = useState(expired ? "That verification link has expired or was already used. You can request another one below." : "");
  const [noticeKind, setNoticeKind] = useState(expired ? "error" : "success");
  const sentAt = Number(useSyncExternalStore(subscribeClock, getSentAt, () => "0"));
  const now = useSyncExternalStore(subscribeClock, getClientTime, getServerTime);
  const [sentNow, setSentNow] = useState(0);
  const seconds = Math.max(0, Math.ceil((Math.max(sentAt, sentNow) + 60 - now)));
  const [busy, setBusy] = useState(false);

  async function resend() {
    if (!email || seconds > 0 || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) {
        setNoticeKind("error");
        setNotice(error.status === 429 ? "Too many requests. Wait a few minutes before trying again." : "We couldn't send a new link right now. Check your connection and try again.");
        return;
      }
      const timestamp = Math.floor(Date.now() / 1000);
      try { sessionStorage.setItem("todo-ns-verification-sent-at", String(timestamp)); } catch { /* Auth enforces request limits even if the local cooldown cannot persist. */ }
      setSentNow(timestamp);
      setNoticeKind("success");
      setNotice("If this address can receive a verification message, a new link is on its way.");
    } catch {
      setNoticeKind("error");
      setNotice("We couldn't reach the account service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-form">
      <div className="email-check-icon" aria-hidden="true">✉</div>
      <p className="email-check-copy">We sent a verification link to <strong>{email ? maskEmail(email) : "your email address"}</strong>. Open it to confirm your address before logging in.</p>
      <FormNotice kind={noticeKind}>{notice}</FormNotice>
      <button className="button auth-submit" type="button" disabled={!email || busy || seconds > 0} onClick={resend}>
        {busy ? "Sending…" : seconds > 0 ? `Resend link in ${seconds}s` : "Resend verification email"}
      </button>
      {!email ? <p className="auth-helper">To request another link, <Link href="/signup">return to sign-up</Link> in this browser.</p> : null}
      <p className="auth-switch">Already verified? <Link href="/login">Log in</Link></p>
      <Link className="auth-home-link" href="/">← Back to home</Link>
    </div>
  );
}
