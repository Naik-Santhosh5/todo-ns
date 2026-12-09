"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const COLOR_KEYS = ["emerald", "blue", "amber", "violet"];

async function getVerifiedClient() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !(user.email_confirmed_at || user.confirmed_at)) return { error: "Your session has expired. Sign in again." };
  return { supabase, user };
}

function parseName(value) {
  const name = String(value || "").trim();
  if (!name || name.length > 80) return { error: "Enter a name between 1 and 80 characters." };
  return { name };
}

function writeError(error, kind) {
  if (error?.code === "23505") return { error: `A ${kind} with that name already exists.` };
  return { error: `We couldn't save this ${kind}. Please try again.` };
}

function refreshWorkspace() {
  revalidatePath("/app", "layout");
}

export async function createList(formData) {
  const parsed = parseName(formData.get("name"));
  if (parsed.error) return parsed;
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data: lastList } = await auth.supabase.from("task_lists").select("position").eq("owner_id", auth.user.id).order("position", { ascending: false }).limit(1).maybeSingle();
  const { error } = await auth.supabase.from("task_lists").insert({ owner_id: auth.user.id, name: parsed.name, position: (lastList?.position ?? -1) + 1, is_inbox: false });
  if (error) return writeError(error, "list");
  refreshWorkspace();
  return { success: "List created." };
}

export async function renameList(listId, formData) {
  const parsed = parseName(formData.get("name"));
  if (parsed.error) return parsed;
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data: list, error: lookupError } = await auth.supabase.from("task_lists").select("is_inbox").eq("id", listId).eq("owner_id", auth.user.id).maybeSingle();
  if (lookupError || !list) return { error: "This list is unavailable. Refresh and try again." };
  if (list.is_inbox) return { error: "The Inbox cannot be renamed." };
  const { data, error } = await auth.supabase.from("task_lists").update({ name: parsed.name }).eq("id", listId).eq("owner_id", auth.user.id).eq("is_inbox", false).select("id").maybeSingle();
  if (error) return writeError(error, "list");
  if (!data) return { error: "This list is unavailable. Refresh and try again." };
  refreshWorkspace();
  return { success: "List renamed." };
}

export async function deleteList(listId) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data: list, error: lookupError } = await auth.supabase.from("task_lists").select("is_inbox").eq("id", listId).eq("owner_id", auth.user.id).maybeSingle();
  if (lookupError || !list) return { error: "This list is unavailable. Refresh and try again." };
  if (list.is_inbox) return { error: "The Inbox cannot be deleted." };
  const { error } = await auth.supabase.rpc("delete_task_list", { p_list_id: listId });
  if (error) return { error: "We couldn't delete this list. Its tasks have not been changed." };
  refreshWorkspace();
  return { success: "List deleted. Its tasks were moved to Inbox." };
}

export async function createCategory(formData) {
  const parsed = parseName(formData.get("name"));
  if (parsed.error) return parsed;
  const colorKey = String(formData.get("colorKey") || "");
  if (colorKey && !COLOR_KEYS.includes(colorKey)) return { error: "Choose a color from the palette." };
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { error } = await auth.supabase.from("categories").insert({ owner_id: auth.user.id, name: parsed.name, color_key: colorKey || null });
  if (error) return writeError(error, "category");
  refreshWorkspace();
  return { success: "Category created." };
}

export async function updateCategory(categoryId, formData) {
  const parsed = parseName(formData.get("name"));
  if (parsed.error) return parsed;
  const colorKey = String(formData.get("colorKey") || "");
  if (colorKey && !COLOR_KEYS.includes(colorKey)) return { error: "Choose a color from the palette." };
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data, error } = await auth.supabase.from("categories").update({ name: parsed.name, color_key: colorKey || null }).eq("id", categoryId).eq("owner_id", auth.user.id).select("id").maybeSingle();
  if (error) return writeError(error, "category");
  if (!data) return { error: "This category is unavailable. Refresh and try again." };
  refreshWorkspace();
  return { success: "Category updated." };
}

export async function deleteCategory(categoryId) {
  const auth = await getVerifiedClient();
  if (auth.error) return auth;
  const { data: category, error: lookupError } = await auth.supabase.from("categories").select("id").eq("id", categoryId).eq("owner_id", auth.user.id).maybeSingle();
  if (lookupError || !category) return { error: "This category is unavailable. Refresh and try again." };
  const { error } = await auth.supabase.rpc("delete_category", { p_category_id: categoryId });
  if (error) return { error: "We couldn't delete this category. Its tasks have not been deleted." };
  refreshWorkspace();
  return { success: "Category deleted. Its tasks remain without a category." };
}
