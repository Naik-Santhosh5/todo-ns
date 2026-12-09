import { TaskForm } from "@/components/workspace/task-form";

export function TaskComposer({ lists, categories, defaultListId, defaultCategoryId, defaultOpen = false }) {
  return <details className="task-composer" id="task-composer" open={defaultOpen}><summary><span className="composer-plus" aria-hidden="true">+</span><span>Add a task</span></summary><div className="task-composer-panel"><TaskForm lists={lists} categories={categories} defaultListId={defaultListId} defaultCategoryId={defaultCategoryId} /></div></details>;
}
