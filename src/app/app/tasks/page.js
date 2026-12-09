import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export const metadata = { title: "All tasks | Todo NS" };
export default async function TasksPage({ searchParams }) { return <WorkspacePage title="All tasks" description="See everything you are working on."><TaskBoard view="active" searchParams={searchParams} /></WorkspacePage>; }
