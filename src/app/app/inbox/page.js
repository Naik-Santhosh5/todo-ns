import { WorkspacePage, EmptyState } from "@/components/workspace/workspace-page";
import { createClient } from "@/lib/supabase/server";
import { TaskBoard } from "@/components/workspace/task-board";
export const metadata = { title: "Inbox | Todo NS" };
export default async function InboxPage({ searchParams }) { const params = await searchParams; const supabase = await createClient(); const { data: inbox } = await supabase.from("task_lists").select("id").eq("is_inbox", true).maybeSingle(); return <WorkspacePage title="Inbox" description="A quick place to capture tasks."><TaskBoard view="inbox" listId={inbox?.id} defaultListId={inbox?.id} defaultComposerOpen={params?.new === "1"} /></WorkspacePage>; }
