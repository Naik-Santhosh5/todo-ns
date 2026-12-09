import { createClient } from "@/lib/supabase/server";
import { TaskItem } from "@/components/workspace/task-item";
import { TaskComposer } from "@/components/workspace/task-composer";
import { TaskFilters } from "@/components/workspace/task-filters";

function value(params, key) {
  const item = params?.[key];
  return Array.isArray(item) ? item[0] || "" : item || "";
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function dateInLocalZone() {
  return new Date().toISOString().slice(0, 10);
}

export async function TaskBoard({ view = "active", listId, categoryId, defaultListId, searchParams, defaultComposerOpen = false }) {
  const params = await searchParams;
  const supabase = await createClient();
  const [{ data: lists }, { data: categories }] = await Promise.all([
    supabase.from("task_lists").select("id, name, is_inbox").order("position"),
    supabase.from("categories").select("id, name").order("name"),
  ]);
  const safeLists = lists || [];
  const safeCategories = categories || [];
  const queryText = (view === "trash" ? "" : value(params, "q")).trim().slice(0, 200);
  const defaultSort = view === "completed" ? "completed" : "due";
  const allowedSorts = view === "completed" ? ["due", "priority", "created", "updated", "completed"] : ["due", "priority", "created", "updated"];
  const sort = allowedSorts.includes(value(params, "sort")) ? value(params, "sort") : defaultSort;
  const due = ["overdue", "today", "upcoming", "none", "range"].includes(value(params, "due")) ? value(params, "due") : "";
  const priority = ["low", "medium", "high"].includes(value(params, "priority")) ? value(params, "priority") : "";
  const selectedList = safeLists.some((item) => item.id === value(params, "list")) ? value(params, "list") : "";
  const selectedCategory = safeCategories.some((item) => item.id === value(params, "category")) ? value(params, "category") : "";
  const fromDate = isDate(value(params, "from")) ? value(params, "from") : "";
  const toDate = isDate(value(params, "to")) ? value(params, "to") : "";
  const today = isDate(value(params, "day")) ? value(params, "day") : dateInLocalZone();
  const selectedState = view === "completed" ? "completed" : view === "search" ? ["active", "completed", "all"].includes(value(params, "state")) ? value(params, "state") : "all" : "active";
  const searchIsBlank = view === "search" && !queryText && !due && !priority && !selectedList && !selectedCategory && selectedState === "all";
  const invalidRange = due === "range" && fromDate && toDate && fromDate > toDate;

  let taskData = [];
  let taskError = null;
  if (!searchIsBlank && !invalidRange) {
    let query = queryText
      ? supabase.rpc("search_tasks", { p_query: queryText })
      : supabase.from("tasks").select("*");
    if (view === "trash") query = query.not("deleted_at", "is", null);
    else query = query.is("deleted_at", null);

    if (view !== "trash") {
      if (selectedState === "active") query = query.is("completed_at", null);
      if (selectedState === "completed") query = query.not("completed_at", "is", null);
      if (view === "active" && listId) query = query.eq("list_id", listId);
      if (view === "active" && categoryId) query = query.eq("category_id", categoryId);
      if (selectedList) query = query.eq("list_id", selectedList);
      if (selectedCategory) query = query.eq("category_id", selectedCategory);
      if (priority) query = query.eq("priority", priority);
      if (due === "overdue") query = query.is("completed_at", null).lt("due_date", today);
      if (due === "today") query = query.eq("due_date", today);
      if (due === "upcoming") query = query.gt("due_date", today);
      if (due === "none") query = query.is("due_date", null);
      if (due === "range") {
        if (fromDate) query = query.gte("due_date", fromDate);
        if (toDate) query = query.lte("due_date", toDate);
      }
    }

    if (view === "trash") query = query.order("deleted_at", { ascending: false });
    else if (sort === "completed") query = query.order("completed_at", { ascending: false });
    else if (sort === "created") query = query.order("created_at", { ascending: false });
    else if (sort === "updated") query = query.order("updated_at", { ascending: false });
    else if (sort === "priority") query = query.order("created_at", { ascending: false });
    else query = query.order("due_date", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });

    // Supabase/PostgREST has a configurable row cap; keep this page's workload explicit.
    query = query.limit(1000);

    const result = await query;
    taskData = result.data || [];
    taskError = result.error;
    if (!taskError && sort === "priority" && view !== "trash") {
      const rank = { high: 0, medium: 1, low: 2 };
      taskData.sort((a, b) => rank[a.priority] - rank[b.priority] || String(a.due_date || "9999-12-31").localeCompare(String(b.due_date || "9999-12-31")));
    }
  }

  if (taskError) throw new Error("Tasks could not be loaded. Retry to try again.");
  const listMap = new Map(safeLists.map((list) => [list.id, list.name]));
  const categoryMap = new Map(safeCategories.map((category) => [category.id, category.name]));
  const mode = view === "search" ? "search" : view === "completed" ? "completed" : "active";
  const showFilters = view !== "trash" && !listId && !categoryId && view !== "inbox";
  const hasTaskFilters = Boolean(queryText || due || priority || selectedList || selectedCategory);
  const emptyTitle = invalidRange ? "Check your date range" : searchIsBlank ? "Search your tasks" : view === "search" || hasTaskFilters ? "No tasks match" : view === "trash" ? "Trash is empty" : view === "completed" ? "Nothing completed yet" : view === "inbox" ? "Your inbox is clear" : listId ? "No tasks in this list" : categoryId ? "No tasks in this category" : "No tasks yet";
  const emptyDescription = invalidRange ? "The start date must be on or before the end date." : searchIsBlank ? "Search titles and notes, or choose a filter to find a task." : view === "search" || hasTaskFilters ? "Try a different word or clear some filters." : view === "trash" ? "Tasks you remove will stay here until you restore or permanently delete them." : view === "completed" ? "Completed tasks will be kept here." : view === "inbox" ? "Tasks you capture will show up here." : listId || categoryId ? "Tasks added here will appear in this view." : "Add your first task to get started.";

  return <div className="task-board">
    {view !== "trash" && view !== "completed" ? <TaskComposer lists={safeLists} categories={safeCategories} defaultListId={defaultListId || listId} defaultCategoryId={categoryId} defaultOpen={defaultComposerOpen} /> : null}
    {showFilters ? <TaskFilters lists={safeLists} categories={safeCategories} mode={mode} total={taskData.length} /> : null}
    {taskData.length ? <div className="task-list">{taskData.map((task) => <TaskItem key={task.id} task={task} view={view} listName={listMap.get(task.list_id)} categoryName={categoryMap.get(task.category_id)} />)}</div> : <div className="empty-state task-empty"><span className="empty-state-icon" aria-hidden="true">{view === "trash" ? "⌫" : view === "completed" ? "✓" : "⌕"}</span><h2>{emptyTitle}</h2><p>{emptyDescription}</p>{searchIsBlank ? <span className="search-hint">Titles and notes use case-insensitive partial matching.</span> : null}</div>}
  </div>;
}
