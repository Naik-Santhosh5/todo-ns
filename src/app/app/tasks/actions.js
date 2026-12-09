"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const PRIORITIES = ["low", "medium", "high"];

function validDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

async function getVerifiedClient() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !(user.email_confirmed_at || user.confirmed_at)) return { error: "Your session has expired. Sign in again." };
  return { supabase, user };
}

function taskPayload(formData) {
  const title = String(formData.get("title") || "").trim();
  const notesValue = String(formData.get("notes") || "").trim();
  const dueDate = String(formData.get("dueDate") || "");
  const priority = String(formData.get("priority") || "medium");
  const listId = String(formData.get("listId") || "");
  const categoryId = String(formData.get("categoryId") || "");
  if (!title || title.length > 200) return { error: "Enter a task title between 1 and 200 characters." };
  if (notesValue.length > 10000) return { error: "Notes must be 10,000 characters or fewer." };
  if (!validDate(dueDate)) return { error: "Choose a valid calendar date." };
  if (!PRIORITIES.includes(priority)) return { error: "Choose a valid priority." };
  if (!listId) return { error: "Choose a list for this task." };
  return { value: { title, notes: notesValue || null, due_date: dueDate || null, priority, list_id: listId, category_id: categoryId || null } };
}

async function validateAssignments(supabase, userId, payload) {
  const [{ data: list }, categoryResult] = await Promise.all([
    supabase.from("task_lists").select("id").eq("id", payload.list_id).eq("owner_id", userId).maybeSingle(),
    payload.category_id
      ? supabase.from("categories").select("id").eq("id", payload.category_id).eq("owner_id", userId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (!list || (payload.category_id && !categoryResult.data)) return "The selected list or category is unavailable. Refresh and choose again.";
  return null;
}

function invalidateTaskViews() {
  revalidatePath("/app", "layout");
}

export async function createTask(formData) {
  const parsed = taskPayload(formData);
  if (parsed.error) return { error: parsed.error };
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const assignmentError = await validateAssignments(auth.supabase, auth.user.id, parsed.value);
  if (assignmentError) return { error: assignmentError };
  const { error } = await auth.supabase.from("tasks").insert({ owner_id: auth.user.id, ...parsed.value });
  if (error) return { error: "We couldn't save this task. Your entries are still here; try again." };
  invalidateTaskViews();
  return { success: "Task added." };
}

export async function updateTask(taskId, formData) {
  const parsed = taskPayload(formData);
  if (parsed.error) return { error: parsed.error };
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const assignmentError = await validateAssignments(auth.supabase, auth.user.id, parsed.value);
  if (assignmentError) return { error: assignmentError };
  const { data, error } = await auth.supabase.from("tasks").update(parsed.value).eq("id", taskId).eq("owner_id", auth.user.id).is("deleted_at", null).select("id").maybeSingle();
  if (error || !data) return { error: "We couldn't update this task. Your entries are still here; try again." };
  invalidateTaskViews();
  revalidatePath(`/app/tasks/${taskId}`);
  return { success: "Task saved." };
}

export async function setTaskCompleted(taskId, completed) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data, error } = await auth.supabase.from("tasks").update({ completed_at: completed ? new Date().toISOString() : null }).eq("id", taskId).eq("owner_id", auth.user.id).is("deleted_at", null).select("id").maybeSingle();
  if (error || !data) return { error: "We couldn't update this task. Please try again." };
  invalidateTaskViews();
  return { success: completed ? "Task completed." : "Task reopened." };
}

export async function moveTaskToTrash(taskId) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data, error } = await auth.supabase.from("tasks").update({ deleted_at: new Date().toISOString() }).eq("id", taskId).eq("owner_id", auth.user.id).is("deleted_at", null).select("id").maybeSingle();
  if (error || !data) return { error: "We couldn't move this task to Trash. Please try again." };
  invalidateTaskViews();
  return { success: "Task moved to Trash. You can restore it later." };
}

export async function restoreTask(taskId) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data, error } = await auth.supabase.from("tasks").update({ deleted_at: null }).eq("id", taskId).eq("owner_id", auth.user.id).not("deleted_at", "is", null).select("id").maybeSingle();
  if (error || !data) return { error: "We couldn't restore this task. Please try again." };
  invalidateTaskViews();
  return { success: "Task restored." };
}

export async function permanentlyDeleteTask(taskId) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data, error } = await auth.supabase.from("tasks").delete().eq("id", taskId).eq("owner_id", auth.user.id).not("deleted_at", "is", null).select("id").maybeSingle();
  if (error || !data) return { error: "We couldn't permanently delete this task. Refresh and try again." };
  invalidateTaskViews();
  return { success: "Task permanently deleted." };
}
