"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTask, updateTask } from "@/app/app/tasks/actions";

export function TaskForm({ task, lists, categories, defaultListId, defaultCategoryId, onCancel }) {
  const formRef = useRef(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState(null);
  const [dirty, setDirty] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!task || !dirty) return undefined;
    function confirmNavigation(event) {
      const anchor = event.target.closest?.("a[href]");
      if (anchor && !anchor.target && !anchor.hasAttribute("download") && !window.confirm("Discard your unsaved task changes?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    function warnBeforeExit(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    document.addEventListener("click", confirmNavigation, true);
    window.addEventListener("beforeunload", warnBeforeExit);
    return () => {
      document.removeEventListener("click", confirmNavigation, true);
      window.removeEventListener("beforeunload", warnBeforeExit);
    };
  }, [dirty, task]);

  function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = task ? await updateTask(task.id, formData) : await createTask(formData);
      setMessage(result.error ? { text: result.error, error: true } : { text: result.success, error: false });
      if (result.success) {
        setDirty(false);
        if (!task) formRef.current?.reset();
        router.refresh();
        if (task) onCancel?.();
      }
    });
  }

  return <form ref={formRef} className="task-form" onChange={() => setDirty(true)} onSubmit={submit}>
    <label className="workspace-field">Task title<input name="title" defaultValue={task?.title || ""} maxLength={200} required placeholder="What needs to get done?" /></label>
    <label className="workspace-field">Notes <span className="field-optional">Optional</span><textarea name="notes" defaultValue={task?.notes || ""} maxLength={10000} rows={4} placeholder="Add details or context" /></label>
    <div className="task-form-grid">
      <label className="workspace-field">Due date <span className="field-optional">Optional</span><input name="dueDate" type="date" defaultValue={task?.due_date || ""} /></label>
      <label className="workspace-field">Priority<select name="priority" defaultValue={task?.priority || "medium"}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
      <label className="workspace-field">List<select name="listId" defaultValue={task?.list_id || defaultListId || lists[0]?.id || ""} required>{lists.map((list) => <option value={list.id} key={list.id}>{list.name}{list.is_inbox ? " (Inbox)" : ""}</option>)}</select></label>
      <label className="workspace-field">Category <span className="field-optional">Optional</span><select name="categoryId" defaultValue={task?.category_id || defaultCategoryId || ""}><option value="">No category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
    </div>
    <div className="task-form-footer"><p className={`task-form-message${message?.error ? " is-error" : ""}`} role={message?.error ? "alert" : "status"} aria-live="polite">{message?.text || ""}</p><div className="task-form-actions">{onCancel ? <button type="button" className="workspace-button workspace-button-quiet" onClick={onCancel}>Cancel</button> : null}<button className="workspace-button workspace-button-primary" type="submit" disabled={pending}>{pending ? "Saving…" : task ? "Save changes" : "Add task"}</button></div></div>
  </form>;
}
