import { WorkspacePage } from "@/components/workspace/workspace-page";
import { DashboardView } from "@/components/workspace/dashboard-view";

export const metadata = { title: "Dashboard | Todo NS" };

export default function DashboardPage() {
  return <WorkspacePage title="Your dashboard" description="A calm place to plan what matters today."><DashboardView /></WorkspacePage>;
}
