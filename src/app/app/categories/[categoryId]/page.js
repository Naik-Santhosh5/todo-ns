import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export default async function CategoryPage({ params }) { const { categoryId } = await params; const supabase = await createClient(); const { data } = await supabase.from("categories").select("name").eq("id", categoryId).maybeSingle(); if (!data) notFound(); return <WorkspacePage title={data.name} description="Tasks in this category." ><TaskBoard view="active" categoryId={categoryId} /></WorkspacePage>; }
