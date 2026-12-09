import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export default async function ListPage({ params }) { const { listId } = await params; const supabase = await createClient(); const { data } = await supabase.from("task_lists").select("name").eq("id", listId).maybeSingle(); if (!data) notFound(); return <WorkspacePage title={data.name} description="Tasks in this list." ><TaskBoard view="active" listId={listId} /></WorkspacePage>; }
