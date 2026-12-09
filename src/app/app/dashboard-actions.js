"use server";

import { createClient } from "@/lib/supabase/server";

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function validWeek(start, nextStart) {
  if (!isDate(start) || !isDate(nextStart)) return false;
  const span = (Date.parse(`${nextStart}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000;
  return span === 7;
}

export async function getDashboardSnapshot(period) {
  if (!period || !isDate(period.today) || !validWeek(period.weekStart, period.nextWeekStart)) {
    return { error: "The dashboard date range is invalid. Refresh and try again." };
  }
  if (period.today < period.weekStart || period.today >= period.nextWeekStart) return { error: "The dashboard week does not match today. Refresh and try again." };
  const weekStartAt = Date.parse(period.weekStartAt);
  const nextWeekStartAt = Date.parse(period.nextWeekStartAt);
  const duration = nextWeekStartAt - weekStartAt;
  if (!Number.isFinite(weekStartAt) || !Number.isFinite(nextWeekStartAt) || duration < 5 * 86400000 || duration > 9 * 86400000) {
    return { error: "The dashboard week could not be calculated. Refresh and try again." };
  }
  if (typeof period.timeZone !== "string" || period.timeZone.length > 64) return { error: "Your time zone could not be read. Refresh and try again." };
  try { new Intl.DateTimeFormat("en-US", { timeZone: period.timeZone }).format(); } catch { return { error: "Your time zone is not supported. Refresh and try again." }; }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || !(user.email_confirmed_at || user.confirmed_at)) return { error: "Your session has expired. Sign in again." };
  const { data, error } = await supabase.rpc("dashboard_snapshot", {
    p_today: period.today,
    p_week_start: period.weekStart,
    p_next_week_start: period.nextWeekStart,
    p_week_start_at: period.weekStartAt,
    p_next_week_start_at: period.nextWeekStartAt,
    p_time_zone: period.timeZone,
  });
  if (error || !data) return { error: "We couldn't load your dashboard. Please try again." };
  return { data };
}
