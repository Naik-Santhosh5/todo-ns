import { WorkspacePage } from "@/components/workspace/workspace-page";
import { TaskBoard } from "@/components/workspace/task-board";
export const metadata = { title: "Trash | Todo NS" };
export default function TrashPage() { return <WorkspacePage title="Trash" description="Removed tasks can be restored from here." ><TaskBoard view="trash" /></WorkspacePage>; }
