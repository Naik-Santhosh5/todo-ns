"use client";

import { useState } from "react";
import { FieldError } from "@/components/auth/auth-frame";

export function PasswordField({ id, label, value, onChange, error, autoComplete, name = "password" }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="auth-field" htmlFor={id}>
      <span>{label}</span>
      <span className="password-input-wrap">
        <input id={id} name={name} type={visible ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete} required minLength={8} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
        <button className="password-toggle" type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"}>{visible ? "Hide" : "Show"}</button>
      </span>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </label>
  );
}
