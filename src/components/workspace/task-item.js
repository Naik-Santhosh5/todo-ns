"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { moveTaskToTrash, permanentlyDeleteTask, restoreTask, setTaskCompleted } from "@/app/app/tasks/actions";

function formatDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

export function TaskItem({ task, view = "active", listName, categoryName }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  const isTrash = view === "trash";

  function run(action, successText) {
    startTransition(async () => {
      const result = await action(task.id);
      setMessage(result.error || result.success || successText);
      if (result.success) {
        router.refresh();
        window.dispatchEvent(new Event("todo-ns-tasks-changed"));
      }
    });
  }

  function deleteForever() {
    if (window.confirm(`Permanently delete “${task.title}”? This cannot be undone.`)) run(permanentlyDeleteTask);
  }

  const metadata = [listName, categoryName, task.due_date ? `Due ${formatDate(task.due_date)}` : null].filter(Boolean);

  return <article className={`task-card${task.completed_at ? " is-completed" : ""}${isTrash ? " is-trashed" : ""}`}>
    {!isTrash ? <button type="button" className={`task-complete${task.completed_at ? " is-checked" : ""}`} aria-label={task.completed_at ? `Reopen ${task.title}` : `Complete ${task.title}`} disabled={pending} onClick={() => run((id) => setTaskCompleted(id, !task.completed_at))}>{task.completed_at ? "✓" : ""}</button> : <span className="task-trash-mark" aria-hidden="true">⌫</span>}
    <div className="task-card-copy"><Link className="task-card-title" href={isTrash ? "/app/trash" : `/app/tasks/${task.id}`}>{task.title}</Link>{task.notes ? <p className="task-notes-preview">{task.notes}</p> : null}<div className="task-meta">{metadata.map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}<span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>{task.completed_at && view !== "completed" ? <span>Completed</span> : null}</div>{message ? <p className="task-action-message" role="status" aria-live="polite">{message}</p> : null}</div>
    <div className="task-card-actions">{isTrash ? <><button className="task-action-button" type="button" disabled={pending} onClick={() => run(restoreTask)}>Restore</button><button className="task-action-button danger" type="button" disabled={pending} onClick={deleteForever}>Delete forever</button></> : <><button className="task-action-button" type="button" disabled={pending} onClick={() => run(moveTaskToTrash)}>Move to Trash</button><Link className="task-action-button" href={`/app/tasks/${task.id}`}>Edit</Link></>}</div>
  </article>;
}
