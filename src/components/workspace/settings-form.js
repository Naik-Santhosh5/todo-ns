"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/app/settings/actions";

const THEMES = [
  { id: "dark", label: "Dark", detail: "Forest green and emerald" },
  { id: "light", label: "Light", detail: "Bright, calm surfaces" },
  { id: "system", label: "System", detail: "Follow your device setting" },
];

export function SettingsForm({ displayName, theme }) {
  const [selectedTheme, setSelectedTheme] = useState(theme);
  const [message, setMessage] = useState(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await saveSettings(data);
      setMessage(result.error ? { error: result.error } : { success: "Settings saved." });
      if (result.success) router.refresh();
    });
  }

  return <form className="settings-form" onSubmit={submit}>
    <section className="surface-card settings-section"><div className="settings-section-heading"><h2>Profile</h2><p>Choose how your name appears in Todo NS.</p></div><label className="workspace-field">Display name<input name="displayName" defaultValue={displayName} maxLength={80} required autoComplete="name" /></label></section>
    <fieldset className="surface-card settings-section"><legend>Appearance</legend><p className="settings-help">Your theme is saved to your account and follows you across devices.</p><div className="theme-options">{THEMES.map((option) => <label className={`theme-choice${selectedTheme === option.id ? " is-selected" : ""}`} key={option.id}><input type="radio" name="theme" value={option.id} checked={selectedTheme === option.id} onChange={() => setSelectedTheme(option.id)} /><span className={`theme-swatch theme-swatch-${option.id}`} aria-hidden="true" /><span><strong>{option.label}</strong><small>{option.detail}</small></span></label>)}</div></fieldset>
    <div className="settings-footer"><p className={message?.error ? "settings-message is-error" : "settings-message"} role="status" aria-live="polite">{message?.error || message?.success || ""}</p><button className="button settings-save" type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button></div>
  </form>;
}
