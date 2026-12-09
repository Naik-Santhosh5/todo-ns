-- Aggregate signed-in dashboard data inside PostgreSQL. SECURITY INVOKER keeps
-- the caller's table grants and row-level security policies in effect.
create or replace function public.dashboard_snapshot(
  p_today date,
  p_week_start date,
  p_next_week_start date,
  p_week_start_at timestamptz,
  p_next_week_start_at timestamptz,
  p_time_zone text
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'dueToday', (
      select count(*) from public.tasks t
      where t.deleted_at is null and t.completed_at is null and t.due_date = p_today
    ),
    'activeTasks', (
      select count(*) from public.tasks t
      where t.deleted_at is null and t.completed_at is null
    ),
    'completedThisWeek', (
      select count(*) from public.tasks t
      where t.deleted_at is null
        and t.completed_at >= p_week_start_at
        and t.completed_at < p_next_week_start_at
    ),
    'overdue', (
      select count(*) from public.tasks t
      where t.deleted_at is null and t.completed_at is null and t.due_date < p_today
    ),
    'weeklyActivity', (
      select coalesce(
        jsonb_agg(jsonb_build_object('date', days.day::date, 'count', coalesce(daily.completions, 0)) order by days.day),
        '[]'::jsonb
      )
      from generate_series(p_week_start::timestamp, p_next_week_start::timestamp - interval '1 day', interval '1 day') as days(day)
      left join (
        select (t.completed_at at time zone p_time_zone)::date as local_day, count(*) as completions
        from public.tasks t
        where t.deleted_at is null
          and t.completed_at >= p_week_start_at
          and t.completed_at < p_next_week_start_at
        group by (t.completed_at at time zone p_time_zone)::date
      ) daily on daily.local_day = days.day::date
    ),
    'priorityCounts', jsonb_build_object(
      'high', (select count(*) from public.tasks t where t.deleted_at is null and t.completed_at is null and t.priority = 'high'),
      'medium', (select count(*) from public.tasks t where t.deleted_at is null and t.completed_at is null and t.priority = 'medium'),
      'low', (select count(*) from public.tasks t where t.deleted_at is null and t.completed_at is null and t.priority = 'low')
    ),
    'nextTasks', (
      select coalesce(
        jsonb_agg(jsonb_build_object(
          'id', upcoming.id,
          'title', upcoming.title,
          'notes', upcoming.notes,
          'due_date', upcoming.due_date,
          'priority', upcoming.priority,
          'list_id', upcoming.list_id,
          'category_id', upcoming.category_id,
          'list_name', upcoming.list_name,
          'category_name', upcoming.category_name
        ) order by upcoming.due_date asc nulls last, upcoming.created_at desc),
        '[]'::jsonb
      )
      from (
        select t.id, t.title, t.notes, t.due_date, t.priority, t.list_id, t.category_id, t.created_at,
          (select l.name from public.task_lists l where l.id = t.list_id and l.owner_id = t.owner_id) as list_name,
          (select c.name from public.categories c where c.id = t.category_id and c.owner_id = t.owner_id) as category_name
        from public.tasks t
        where t.deleted_at is null and t.completed_at is null
          and (t.due_date is null or t.due_date >= p_today)
        order by t.due_date asc nulls last, t.created_at desc
        limit 6
      ) upcoming
    )
  );
$$;

revoke all on function public.dashboard_snapshot(date, date, date, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.dashboard_snapshot(date, date, date, timestamptz, timestamptz, text) to authenticated;

notify pgrst, 'reload schema';
