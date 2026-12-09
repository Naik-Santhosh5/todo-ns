-- Todo NS core schema. Apply through Supabase migrations; do not run against production
-- until the project has been reviewed and connected intentionally.

create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  theme_preference text not null default 'system'
    check (theme_preference in ('system', 'dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (
    display_name is null or (
      display_name = btrim(display_name)
      and char_length(display_name) between 1 and 80
    )
  )
);

create table public.task_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  position integer not null default 0 check (position >= 0),
  is_inbox boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint task_lists_name_length check (
    name = btrim(name) and char_length(name) between 1 and 80
  ),
  constraint task_lists_owner_id_id_key unique (owner_id, id)
);

create unique index task_lists_one_inbox_per_owner
  on public.task_lists (owner_id)
  where is_inbox;

create unique index task_lists_name_per_owner
  on public.task_lists (owner_id, lower(btrim(name)));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  color_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_length check (
    name = btrim(name) and char_length(name) between 1 and 80
  ),
  constraint categories_color_key_allowed check (
    color_key is null or color_key in ('emerald', 'blue', 'amber', 'violet')
  ),
  constraint categories_owner_id_id_key unique (owner_id, id)
);

create unique index categories_name_per_owner
  on public.categories (owner_id, lower(btrim(name)));

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  list_id uuid not null,
  category_id uuid,
  title text not null,
  notes text,
  priority text not null default 'medium',
  due_date date,
  completed_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_title_length check (
    title = btrim(title) and char_length(title) between 1 and 200
  ),
  constraint tasks_notes_length check (
    notes is null or char_length(notes) <= 10000
  ),
  constraint tasks_priority_allowed check (priority in ('low', 'medium', 'high')),
  constraint tasks_owner_id_id_key unique (owner_id, id),
  constraint tasks_owner_list_fkey foreign key (owner_id, list_id)
    references public.task_lists (owner_id, id)
    on delete no action deferrable initially deferred,
  constraint tasks_owner_category_fkey foreign key (owner_id, category_id)
    references public.categories (owner_id, id)
    on delete no action deferrable initially deferred
);

create index task_lists_owner_position_idx
  on public.task_lists (owner_id, position, created_at);

create index tasks_active_by_due_idx
  on public.tasks (owner_id, due_date)
  where deleted_at is null and completed_at is null;

create index tasks_completed_by_date_idx
  on public.tasks (owner_id, completed_at desc)
  where deleted_at is null and completed_at is not null;

create index tasks_trash_by_date_idx
  on public.tasks (owner_id, deleted_at desc)
  where deleted_at is not null;

create index tasks_by_list_idx
  on public.tasks (owner_id, list_id, due_date)
  where deleted_at is null;

create index tasks_by_category_idx
  on public.tasks (owner_id, category_id, due_date)
  where deleted_at is null and category_id is not null;

-- Trigram GIN indexes support the agreed case-insensitive substring search.
-- Patterns shorter than three characters may scan the matching owner-scoped rows.
create index tasks_title_partial_search_idx
  on public.tasks using gin (title extensions.gin_trgm_ops)
  where deleted_at is null;

create index tasks_notes_partial_search_idx
  on public.tasks using gin (notes extensions.gin_trgm_ops)
  where deleted_at is null and notes is not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger task_lists_set_updated_at
before update on public.task_lists
for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

create or replace function public.protect_inbox()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.is_inbox then
      raise exception 'The Inbox cannot be deleted.' using errcode = '23514';
    end if;
    return old;
  end if;

  if old.is_inbox and (
    not new.is_inbox or new.name is distinct from old.name
  ) then
    raise exception 'The Inbox cannot be renamed or unprotected.' using errcode = '23514';
  end if;

  if not old.is_inbox and new.is_inbox then
    raise exception 'A custom list cannot become the Inbox.' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger task_lists_protect_inbox
before update or delete on public.task_lists
for each row execute function public.protect_inbox();

-- Auth creates one profile and one Inbox per user, including users who register
-- before confirming their email. The workspace remains inaccessible until verified.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;

  insert into public.task_lists (owner_id, name, position, is_inbox)
  values (new.id, 'Inbox', 0, true)
  on conflict (owner_id) where is_inbox do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- Backfill existing accounts idempotently when this migration is applied to a
-- non-empty development project.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

insert into public.task_lists (owner_id, name, position, is_inbox)
select id, 'Inbox', 0, true from auth.users
on conflict (owner_id) where is_inbox do nothing;

create or replace function public.delete_task_list(p_list_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner_id uuid := (select auth.uid());
  v_inbox_id uuid;
  v_target_id uuid;
begin
  if v_owner_id is null then
    raise exception 'Authentication is required.' using errcode = '42501';
  end if;

  select id into v_inbox_id
  from public.task_lists
  where owner_id = v_owner_id and is_inbox
  for update;

  if v_inbox_id is null then
    raise exception 'The Inbox is not available.' using errcode = 'P0002';
  end if;

  select id into v_target_id
  from public.task_lists
  where id = p_list_id and owner_id = v_owner_id and not is_inbox
  for update;

  if v_target_id is null then
    raise exception 'The list was not found.' using errcode = 'P0002';
  end if;

  update public.tasks
  set list_id = v_inbox_id
  where owner_id = v_owner_id and list_id = v_target_id;

  delete from public.task_lists
  where id = v_target_id and owner_id = v_owner_id and not is_inbox;
end;
$$;

create or replace function public.delete_category(p_category_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner_id uuid := (select auth.uid());
  v_target_id uuid;
begin
  if v_owner_id is null then
    raise exception 'Authentication is required.' using errcode = '42501';
  end if;

  select id into v_target_id
  from public.categories
  where id = p_category_id and owner_id = v_owner_id
  for update;

  if v_target_id is null then
    raise exception 'The category was not found.' using errcode = 'P0002';
  end if;

  update public.tasks
  set category_id = null
  where owner_id = v_owner_id and category_id = v_target_id;

  delete from public.categories
  where id = v_target_id and owner_id = v_owner_id;
end;
$$;

revoke all on function public.delete_task_list(uuid) from public, anon;
revoke all on function public.delete_category(uuid) from public, anon;
grant execute on function public.delete_task_list(uuid) to authenticated;
grant execute on function public.delete_category(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.task_lists enable row level security;
alter table public.categories enable row level security;
alter table public.tasks enable row level security;

revoke all on table public.profiles, public.task_lists, public.categories, public.tasks
  from public, anon;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.task_lists to authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;

create policy profiles_select_own
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy profiles_insert_own
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

create policy profiles_update_own
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy task_lists_select_own
  on public.task_lists for select to authenticated
  using (owner_id = (select auth.uid()));

create policy task_lists_insert_own
  on public.task_lists for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy task_lists_update_own
  on public.task_lists for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy task_lists_delete_own
  on public.task_lists for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy categories_select_own
  on public.categories for select to authenticated
  using (owner_id = (select auth.uid()));

create policy categories_insert_own
  on public.categories for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy categories_update_own
  on public.categories for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy categories_delete_own
  on public.categories for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy tasks_select_own
  on public.tasks for select to authenticated
  using (owner_id = (select auth.uid()));

create policy tasks_insert_own
  on public.tasks for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy tasks_update_own
  on public.tasks for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy tasks_delete_own
  on public.tasks for delete to authenticated
  using (owner_id = (select auth.uid()));
