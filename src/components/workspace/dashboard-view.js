"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDashboardSnapshot } from "@/app/app/dashboard-actions";
import { TaskItem } from "@/components/workspace/task-item";

function localDay(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dashboardPeriod() {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  const nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  return {
    today: localDay(now),
    weekStart: localDay(monday),
    nextWeekStart: localDay(nextMonday),
    weekStartAt: monday.toISOString(),
    nextWeekStartAt: nextMonday.toISOString(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  };
}

function dayName(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(year, month - 1, day, 12));
}

function MetricCard({ label, value, detail, tone, index }) {
  return <article className={`dashboard-metric dashboard-metric-${tone}`} style={{ animationDelay: `${index * 70}ms` }}><span className="metric-label">{label}</span><strong>{value}</strong><span className="metric-detail">{detail}</span></article>;
}

function ActivityChart({ activity }) {
  const maximum = Math.max(1, ...activity.map((day) => day.count));
  const total = activity.reduce((sum, day) => sum + day.count, 0);
  return <section className="dashboard-panel activity-panel"><div className="dashboard-panel-heading"><div><p className="dashboard-kicker">THIS WEEK</p><h2>Small wins add up</h2></div><strong className="chart-total">{total}<small> completed</small></strong></div>
    {total ? <div className="activity-chart" role="img" aria-label={`Weekly completed tasks: ${activity.map((day) => `${dayName(day.date)} ${day.count}`).join(", ")}`}><div className="activity-bars" aria-hidden="true">{activity.map((day) => <div className="activity-day" key={day.date}><div className="activity-bar-track"><span style={{ height: `${Math.max(day.count ? 10 : 3, (day.count / maximum) * 100)}%` }} /></div><small>{dayName(day.date)}</small><b>{day.count}</b></div>)}</div><p className="chart-accessible-summary">{activity.map((day) => `${dayName(day.date)}: ${day.count}`).join(" · ")}</p></div> : <div className="dashboard-chart-empty"><span aria-hidden="true">✳</span><p>Completed tasks will build your weekly activity chart.</p></div>}
  </section>;
}

function PriorityChart({ counts }) {
  const entries = [{ key: "high", label: "High" }, { key: "medium", label: "Medium" }, { key: "low", label: "Low" }];
  const total = entries.reduce((sum, entry) => sum + (counts?.[entry.key] || 0), 0);
  return <section className="dashboard-panel priority-panel"><div className="dashboard-panel-heading"><div><p className="dashboard-kicker">ACTIVE WORK</p><h2>By priority</h2></div><span className="panel-count">{total} tasks</span></div>
    {total ? <div className="priority-breakdown" role="img" aria-label={`Active tasks by priority: ${entries.map((entry) => `${entry.label} ${counts[entry.key] || 0}`).join(", ")}`}>{entries.map((entry) => { const count = counts?.[entry.key] || 0; return <div className={`priority-line priority-line-${entry.key}`} key={entry.key}><div><span>{entry.label}</span><strong>{count}</strong></div><div className="priority-track" aria-hidden="true"><span style={{ width: `${Math.max(count ? 4 : 0, (count / total) * 100)}%` }} /></div></div>; })}</div> : <div className="dashboard-chart-empty"><span aria-hidden="true">◇</span><p>Your active tasks will be grouped here by priority.</p></div>}
    <Link className="dashboard-panel-link" href="/app/tasks">View all tasks <span aria-hidden="true">→</span></Link>
  </section>;
}

function DashboardSkeleton() {
  return <div className="dashboard-skeleton" aria-label="Loading your dashboard"><div className="dashboard-metric-skeletons">{[0, 1, 2, 3].map((key) => <span key={key} />)}</div><div className="dashboard-panel-skeletons"><span /><span /></div></div>;
}

export function DashboardView() {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let current = true;
    function refreshSnapshot() {
      getDashboardSnapshot(dashboardPeriod()).then((result) => {
      if (current) setState(result.error ? { status: "error", message: result.error } : { status: "ready", data: result.data });
      }).catch(() => {
        if (current) setState({ status: "error", message: "We couldn't load your dashboard. Please try again." });
      });
    }
    refreshSnapshot();
    window.addEventListener("todo-ns-tasks-changed", refreshSnapshot);
    return () => { current = false; window.removeEventListener("todo-ns-tasks-changed", refreshSnapshot); };
  }, []);

  if (state.status === "loading") return <DashboardSkeleton />;
  if (state.status === "error") return <section className="dashboard-load-error" role="alert"><span className="error-mark">!</span><div><h2>Your dashboard didn’t load</h2><p>{state.message}</p></div><button className="workspace-button workspace-button-primary" type="button" onClick={() => window.location.reload()}>Retry</button></section>;

  const data = state.data;
  const metrics = [
    { label: "Due today", value: data.dueToday, detail: data.dueToday === 1 ? "task needs attention" : "tasks need attention", tone: "today" },
    { label: "Active tasks", value: data.activeTasks, detail: "across your workspace", tone: "active" },
    { label: "Completed this week", value: data.completedThisWeek, detail: "small wins so far", tone: "complete" },
    { label: "Overdue", value: data.overdue, detail: data.overdue ? "ready for a fresh look" : "you’re all caught up", tone: data.overdue ? "overdue" : "clear" },
  ];

  return <div className="dashboard-view">
    <section className="dashboard-welcome"><div><p className="dashboard-kicker">YOUR PERSONAL WORKSPACE</p><h2>Make today yours.</h2><p>A clear view of what’s next, and a little room to celebrate what’s done.</p></div><Link href="/app/inbox?new=1" className="workspace-button workspace-button-primary"><span aria-hidden="true">＋</span> Add a task</Link></section>
    <div className="dashboard-metrics">{metrics.map((item, index) => <MetricCard key={item.label} {...item} index={index} />)}</div>
    <div className="dashboard-analytics"><ActivityChart activity={data.weeklyActivity || []} /><PriorityChart counts={data.priorityCounts || {}} /></div>
    <section className="dashboard-up-next"><div className="dashboard-panel-heading"><div><p className="dashboard-kicker">A GOOD PLACE TO START</p><h2>Next tasks</h2></div><Link className="dashboard-panel-link" href="/app/tasks">All tasks <span aria-hidden="true">→</span></Link></div>{data.nextTasks?.length ? <div className="task-list">{data.nextTasks.map((task) => <TaskItem key={task.id} task={task} view="active" listName={task.list_name} categoryName={task.category_name} />)}</div> : <div className="dashboard-next-empty"><p>No active tasks are waiting here. Add one when you’re ready.</p><Link className="workspace-button workspace-button-quiet" href="/app/inbox">Open Inbox</Link></div>}</section>
  </div>;
}
