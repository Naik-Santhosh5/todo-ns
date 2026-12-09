import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export const metadata = { title: "Search | Todo NS" };
export default async function SearchPage({ searchParams }) { return <WorkspacePage title="Search" description="Find tasks by title or notes."><TaskBoard view="search" searchParams={searchParams} /></WorkspacePage>; }
