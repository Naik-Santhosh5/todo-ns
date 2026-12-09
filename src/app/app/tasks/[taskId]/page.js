import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskForm } from "@/components/workspace/task-form";
export default async function TaskDetailPage({ params }) { const { taskId } = await params; const supabase = await createClient(); const [{ data: task }, { data: lists }, { data: categories }] = await Promise.all([supabase.from("tasks").select("*").eq("id", taskId).is("deleted_at", null).maybeSingle(), supabase.from("task_lists").select("id, name, is_inbox").order("position"), supabase.from("categories").select("id, name")]); if (!task) notFound(); return <WorkspacePage title="Edit task" description="Update the details and save your changes."><section className="surface-card task-edit-panel"><TaskForm task={task} lists={lists || []} categories={categories || []} /></section></WorkspacePage>; }
