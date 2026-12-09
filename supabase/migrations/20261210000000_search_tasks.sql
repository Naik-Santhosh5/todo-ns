-- Safe, case-insensitive substring search over task titles and notes.
-- SECURITY INVOKER keeps the caller's grants and task RLS policies in force.
create or replace function public.search_tasks(p_query text)
returns setof public.tasks
language sql
stable
security invoker
set search_path = ''
as $$
  select t.*
  from public.tasks as t
  where t.deleted_at is null
    and (
      t.title ilike (
        '%' || replace(replace(replace(coalesce(p_query, ''), E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%'
      ) escape E'\\'
      or coalesce(t.notes, '') ilike (
        '%' || replace(replace(replace(coalesce(p_query, ''), E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%'
      ) escape E'\\'
    );
$$;

revoke all on function public.search_tasks(text) from public, anon;
grant execute on function public.search_tasks(text) to authenticated;
