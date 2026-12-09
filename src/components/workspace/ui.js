"use client";

import { useEffect, useRef } from "react";

export function Button({ children, variant = "primary", className = "", ...props }) {
  return <button className={`workspace-button workspace-button-${variant} ${className}`.trim()} {...props}>{children}</button>;
}

export function TaskRow({ title, meta, children }) {
  return <article className="task-row"><span className="task-row-checkbox" aria-hidden="true" /><div className="task-row-copy"><strong>{title}</strong>{meta ? <small>{meta}</small> : null}</div>{children}</article>;
}

export function StatusToast({ message, tone = "success", onDismiss }) {
  if (!message) return null;
  return <div className={`status-toast status-toast-${tone}`} role={tone === "error" ? "alert" : "status"}><span>{message}</span>{onDismiss ? <button type="button" aria-label="Dismiss message" onClick={onDismiss}>×</button> : null}</div>;
}

export function WorkspaceDialog({ open, title, children, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog ref={dialogRef} className="workspace-dialog" onClose={onClose} onClick={(event) => { if (event.target === dialogRef.current) onClose?.(); }}><div className="dialog-heading"><h2>{title}</h2><button type="button" className="dialog-close" aria-label="Close dialog" onClick={onClose}>×</button></div>{children}</dialog>;
}
