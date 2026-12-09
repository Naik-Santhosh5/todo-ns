"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function dateText(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

export function TaskFilters({ lists, categories, mode = "active", total }) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const queryString = params.toString();
  const currentQuery = params.get("q") || "";
  const searchInputRef = useRef(null);
  const debounceRef = useRef(null);
  useEffect(() => () => clearTimeout(debounceRef.current), []);
  useEffect(() => {
    if (searchInputRef.current && searchInputRef.current.value !== currentQuery) searchInputRef.current.value = currentQuery;
  }, [currentQuery]);

  const active = useMemo(() => {
    const entries = [];
    if (currentQuery) entries.push(["q", `Search: “${currentQuery}”`]);
    const state = params.get("state");
    if (mode === "search" && ["active", "completed"].includes(state)) entries.push(["state", state === "active" ? "Active" : "Completed"]);
    const due = params.get("due");
    const dueNames = { overdue: "Overdue", today: "Due today", upcoming: "Upcoming", none: "No due date", range: "Date range" };
    if (dueNames[due]) entries.push(["due", due === "range" && (params.get("from") || params.get("to")) ? `Dates: ${dateText(params.get("from")) || "…"} – ${dateText(params.get("to")) || "…"}` : dueNames[due]]);
    if (params.get("priority")) entries.push(["priority", `Priority: ${params.get("priority")}`]);
    const list = lists.find((item) => item.id === params.get("list"));
    if (list) entries.push(["list", `List: ${list.name}`]);
    const category = categories.find((item) => item.id === params.get("category"));
    if (category) entries.push(["category", `Category: ${category.name}`]);
    return entries;
  }, [currentQuery, params, lists, categories, mode]);

  function navigate(next, method = "push") {
    const search = next.toString();
    const href = search ? `${pathname}?${search}` : pathname;
    router[method](href, { scroll: false });
  }

  function update(key, value, method = "push") {
    clearTimeout(debounceRef.current);
    const next = new URLSearchParams(queryString);
    const draft = searchInputRef.current?.value.trim() || "";
    if (key !== "q" && draft) next.set("q", draft);
    if (value) next.set(key, value); else next.delete(key);
    if (key === "due" && value !== "today" && value !== "overdue") next.delete("day");
    navigate(next, method);
  }

  function submit(event) {
    event.preventDefault();
    clearTimeout(debounceRef.current);
    const next = new URLSearchParams(queryString);
    const draft = searchInputRef.current?.value.trim() || "";
    if (draft) next.set("q", draft); else next.delete("q");
    navigate(next, "push");
  }

  function clearAll() {
    clearTimeout(debounceRef.current);
    if (searchInputRef.current) searchInputRef.current.value = "";
    navigate(new URLSearchParams(), "push");
  }

  function removeChip(key) {
    clearTimeout(debounceRef.current);
    if (key === "q" && searchInputRef.current) searchInputRef.current.value = "";
    const next = new URLSearchParams(queryString);
    next.delete(key);
    if (key === "due") ["from", "to", "day"].forEach((item) => next.delete(item));
    navigate(next, "push");
  }

  function onDueChange(value) {
    clearTimeout(debounceRef.current);
    const next = new URLSearchParams(queryString);
    const draft = searchInputRef.current?.value.trim() || "";
    if (draft) next.set("q", draft);
    if (value) next.set("due", value); else next.delete("due");
    ["from", "to", "day"].forEach((item) => next.delete(item));
    if (value === "today" || value === "overdue") next.set("day", localDate());
    navigate(next, "push");
  }

  function changeRange(key, value) {
    clearTimeout(debounceRef.current);
    const next = new URLSearchParams(queryString);
    const draft = searchInputRef.current?.value.trim() || "";
    if (draft) next.set("q", draft);
    next.set("due", "range");
    if (value) next.set(key, value); else next.delete(key);
    navigate(next, "replace");
  }

  const due = params.get("due") || "";
  const hasFilters = active.length > 0 || params.has("sort") || (mode === "search" && params.has("state"));

  return <div className="task-filter-panel">
    <form className="task-filter-search" onSubmit={submit} role="search"><label className="workspace-field"><span className="visually-hidden">Search task titles and notes</span><input ref={searchInputRef} type="search" defaultValue={currentQuery} onChange={(event) => { const nextValue = event.target.value; clearTimeout(debounceRef.current); debounceRef.current = setTimeout(() => update("q", nextValue.trim(), "replace"), 350); }} placeholder="Search titles and notes" maxLength={200} /></label>{currentQuery ? <button type="button" className="filter-clear-query" aria-label="Clear search query" onClick={() => { if (searchInputRef.current) searchInputRef.current.value = ""; update("q", ""); }}>×</button> : null}<button type="submit" className="workspace-button workspace-button-primary">Search</button></form>
    <div className="task-filter-controls">
      {mode === "search" ? <label className="filter-select"><span>State</span><select value={params.get("state") || "all"} onChange={(event) => update("state", event.target.value === "all" ? "" : event.target.value)}><option value="all">All tasks</option><option value="active">Active</option><option value="completed">Completed</option></select></label> : null}
      <label className="filter-select"><span>Due date</span><select value={due} onChange={(event) => onDueChange(event.target.value)}><option value="">Any due date</option><option value="overdue">Overdue</option><option value="today">Due today</option><option value="upcoming">Upcoming</option><option value="none">No due date</option><option value="range">Custom range</option></select></label>
      {due === "range" ? <div className="filter-range"><label>From<input type="date" value={params.get("from") || ""} onChange={(event) => changeRange("from", event.target.value)} /></label><label>To<input type="date" value={params.get("to") || ""} onChange={(event) => changeRange("to", event.target.value)} /></label></div> : null}
      <label className="filter-select"><span>Priority</span><select value={params.get("priority") || ""} onChange={(event) => update("priority", event.target.value)}><option value="">Any priority</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
      <label className="filter-select"><span>List</span><select value={params.get("list") || ""} onChange={(event) => update("list", event.target.value)}><option value="">Any list</option>{lists.map((list) => <option value={list.id} key={list.id}>{list.name}</option>)}</select></label>
      <label className="filter-select"><span>Category</span><select value={params.get("category") || ""} onChange={(event) => update("category", event.target.value)}><option value="">Any category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label className="filter-select"><span>Sort</span><select value={params.get("sort") || (mode === "completed" ? "completed" : "due")} onChange={(event) => update("sort", event.target.value === (mode === "completed" ? "completed" : "due") ? "" : event.target.value)}>{mode === "completed" ? <option value="completed">Recently completed</option> : null}<option value="due">Due date</option><option value="priority">Priority</option><option value="created">Recently created</option><option value="updated">Recently updated</option></select></label>
    </div>
    <div className="task-filter-summary"><span>{total} {total === 1 ? "task" : "tasks"}</span>{hasFilters ? <button type="button" className="filter-clear-all" onClick={clearAll}>Clear all</button> : null}</div>
    {active.length ? <ul className="filter-chips" aria-label="Active filters">{active.map(([key, label]) => <li key={key}><button type="button" onClick={() => removeChip(key)} aria-label={`Remove filter ${label}`}>{label}<span aria-hidden="true">×</span></button></li>)}</ul> : null}
  </div>;
}
