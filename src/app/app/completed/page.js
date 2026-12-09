import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export const metadata = { title: "Completed | Todo NS" };
export default async function CompletedPage({ searchParams }) { return <WorkspacePage title="Completed" description="Look back at what you have finished."><TaskBoard view="completed" searchParams={searchParams} /></WorkspacePage>; }
