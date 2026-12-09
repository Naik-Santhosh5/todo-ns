import { NavIcon } from "@/components/workspace/nav-icon";

export function WorkspacePage({ title, description, icon = "tasks", children }) {
  return <div className="workspace-page"><header className="page-heading"><div><p className="page-eyebrow">Todo NS</p><h1>{title}</h1><p className="page-description">{description}</p></div></header>{children ? <div className="page-body">{children}</div> : null}</div>;
}

export function SurfaceCard({ title, children, className = "" }) {
  return <section className={`surface-card ${className}`}><h2>{title}</h2>{children}</section>;
}

export function EmptyState({ icon = "tasks", title, description }) {
  return <div className="empty-state"><span className="empty-state-icon"><NavIcon name={icon} size={22} /></span><h2>{title}</h2><p>{description}</p></div>;
}

export function LoadingState() {
  return <div className="loading-state" aria-label="Loading"><span /><span /><span /></div>;
}
