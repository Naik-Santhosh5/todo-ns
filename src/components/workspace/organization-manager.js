"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { WorkspaceDialog } from "@/components/workspace/ui";
import { createCategory, createList, deleteCategory, deleteList, renameList, updateCategory } from "@/app/app/settings/organization-actions";

const PALETTE = [
  { key: "emerald", label: "Emerald" },
  { key: "blue", label: "Blue" },
  { key: "amber", label: "Amber" },
  { key: "violet", label: "Violet" },
];

export function OrganizationManager({ lists, categories }) {
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef(null);
  const router = useRouter();
  const isCategory = dialog?.kind === "category";
  const title = !dialog ? "" : dialog.mode === "create" ? `Create ${dialog.kind}` : `Rename ${dialog.kind}`;

  function save(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      let result;
      if (dialog.kind === "list") result = dialog.mode === "create" ? await createList(formData) : await renameList(dialog.entity.id, formData);
      else result = dialog.mode === "create" ? await createCategory(formData) : await updateCategory(dialog.entity.id, formData);
      if (result.error) setNotice({ text: result.error, error: true });
      else {
        setNotice({ text: result.success, error: false });
        formRef.current?.reset();
        setDialog(null);
        router.refresh();
      }
    });
  }

  function remove(entity, kind) {
    const warning = kind === "list"
      ? `Delete “${entity.name}”? Its tasks, including completed and trashed tasks, will move to Inbox. Their completion and Trash status will be preserved.`
      : `Delete “${entity.name}”? Tasks assigned to this category, including trashed tasks, will remain and lose this category.`;
    if (!window.confirm(warning)) return;
    startTransition(async () => {
      const result = kind === "list" ? await deleteList(entity.id) : await deleteCategory(entity.id);
      setNotice(result.error ? { text: result.error, error: true } : { text: result.success, error: false });
      if (result.success) router.refresh();
    });
  }

  return <section className="organization-manager surface-card">
    <div className="settings-section-heading"><div><h2>Organization</h2><p>Manage your lists and categories. Inbox is the protected home for new tasks.</p></div></div>
    {notice ? <p className={`organization-notice${notice.error ? " is-error" : ""}`} role={notice.error ? "alert" : "status"} aria-live="polite">{notice.text}</p> : null}
    <section className="organization-group" aria-labelledby="lists-heading">
      <div className="organization-heading"><h3 id="lists-heading">Lists</h3><button type="button" className="workspace-button workspace-button-quiet" onClick={() => { setNotice(null); setDialog({ kind: "list", mode: "create" }); }}>Create list</button></div>
      <ul className="organization-items">{lists.map((list) => <li className="organization-item" key={list.id}><div className="organization-identity"><span className="organization-icon"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span></span><span><strong>{list.name}</strong>{list.is_inbox ? <small>Default list · protected</small> : null}</span></div>{list.is_inbox ? <span className="protected-label">Inbox</span> : <div className="organization-actions"><button type="button" className="text-action" disabled={pending} onClick={() => { setNotice(null); setDialog({ kind: "list", mode: "edit", entity: list }); }}>Rename</button><button type="button" className="text-action danger" disabled={pending} onClick={() => remove(list, "list")}>Delete</button></div>}</li>)}</ul>
    </section>
    <section className="organization-group" aria-labelledby="categories-heading">
      <div className="organization-heading"><h3 id="categories-heading">Categories</h3><button type="button" className="workspace-button workspace-button-quiet" onClick={() => { setNotice(null); setDialog({ kind: "category", mode: "create" }); }}>Create category</button></div>
      {categories.length ? <ul className="organization-items">{categories.map((category) => <li className="organization-item" key={category.id}><div className="organization-identity"><span className={`category-color category-color-${category.color_key || "emerald"}`} aria-hidden="true" /><span><strong>{category.name}</strong></span></div><div className="organization-actions"><button type="button" className="text-action" disabled={pending} onClick={() => { setNotice(null); setDialog({ kind: "category", mode: "edit", entity: category }); }}>Edit</button><button type="button" className="text-action danger" disabled={pending} onClick={() => remove(category, "category")}>Delete</button></div></li>)}</ul> : <p className="organization-empty">No categories yet.</p>}
    </section>
    <WorkspaceDialog open={Boolean(dialog)} title={title} onClose={() => setDialog(null)}>
      <form ref={formRef} className="organization-form" onSubmit={save} key={`${dialog?.kind || "none"}-${dialog?.mode || "none"}-${dialog?.entity?.id || "new"}`}>
        <label className="workspace-field">Name<input name="name" defaultValue={dialog?.entity?.name || ""} required maxLength={80} autoComplete="off" /></label>
        {isCategory ? <label className="workspace-field">Color<select name="colorKey" defaultValue={dialog?.entity?.color_key || "emerald"}>{PALETTE.map((color) => <option key={color.key} value={color.key}>{color.label}</option>)}</select></label> : null}
        <div className="organization-form-actions"><button type="button" className="workspace-button workspace-button-quiet" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="workspace-button workspace-button-primary" disabled={pending}>{pending ? "Saving…" : dialog?.mode === "create" ? "Create" : "Save changes"}</button></div>
      </form>
    </WorkspaceDialog>
  </section>;
}
