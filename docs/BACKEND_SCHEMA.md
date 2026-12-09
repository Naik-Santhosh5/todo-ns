# Todo NS — Backend Schema

**Status:** Initial draft  
**Product:** Todo NS  
**Related documents:** [PRD.md](PRD.md), [TRD.md](TRD.md), [APP_FLOW.md](APP_FLOW.md)  
**Last updated:** 9 December 2026

## 1. Purpose and decisions

This document defines how user, task, list, category, and preference data is stored in Supabase PostgreSQL. It follows the selected stack: JavaScript, Next.js, Supabase, and email/password authentication.

Decisions reflected here:

- Supabase Auth owns accounts and sessions; the app does not create a second password/session system.
- Each user has a profile with an optional display name and a persisted theme preference.
- Tasks use soft deletion and remain in a recoverable Trash until the user permanently deletes them.
- Deleting a custom list moves its tasks to the user’s Inbox before removing the list.
- Deleting a category removes that category assignment from its tasks; tasks remain.
- All user data is isolated by `owner_id` and PostgreSQL Row Level Security (RLS).

## 2. Schema overview

### Supabase-managed authentication tables

| Table | Owner | Contents / use |
|---|---|---|
| `auth.users` | Supabase Auth | Account identity and authentication-managed user record. The app references its UUID; it does not duplicate passwords or email credentials. |
| `auth.sessions` | Supabase Auth | Active authentication sessions, tokens, and session lifecycle. Do not create or modify an app-owned session table. |
| `auth.identities` | Supabase Auth | Auth provider identities. Email/password is the only enabled sign-in method in the MVP. |

Supabase Auth manages password hashing, verification/recovery tokens, and session lifecycle. Application code must not read or write provider internals directly except through supported Supabase Auth APIs.

### Application-owned tables

| Table | Purpose |
|---|---|
| `profiles` | Optional display name and persisted UI theme preference for one account. |
| `task_lists` | User-owned task lists; each user has exactly one protected Inbox. |
| `categories` | User-owned categories for organizing tasks. |
| `tasks` | User-owned task content, due date, priority, completion state, and Trash state. |

## 3. Entity relationships

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--o{ TASK_LISTS : owns
    AUTH_USERS ||--o{ CATEGORIES : owns
    AUTH_USERS ||--o{ TASKS : owns
    TASK_LISTS ||--o{ TASKS : contains
    CATEGORIES ||--o{ TASKS : labels

    PROFILES {
        uuid id PK
        text display_name
        text theme_preference
    }
    TASK_LISTS {
        uuid id PK
        uuid owner_id FK
        text name
        integer position
        boolean is_inbox
    }
    CATEGORIES {
        uuid id PK
        uuid owner_id FK
        text name
        text color_key
    }
    TASKS {
        uuid id PK
        uuid owner_id FK
        uuid list_id FK
        uuid category_id FK
        text title
        text priority
        date due_date
        timestamptz completed_at
        timestamptz deleted_at
    }
```

Every task belongs to one list. A category is optional and singular in version 1. A task may be active, completed, or in Trash; Trash is represented by `deleted_at`, not a separate copy of the task.

## 4. Table definitions

The definitions below use PostgreSQL types. UUID IDs are generated with `gen_random_uuid()`. Timestamps are stored as `timestamptz` in UTC. `updated_at` is maintained by a database trigger on updates.

### 4.1 `profiles`

One profile row per Supabase Auth user.

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key; foreign key to `auth.users(id)` with `ON DELETE CASCADE`. Also the ownership key. |
| `display_name` | `text` | Nullable until the user chooses a name; trim whitespace; maximum 80 characters. |
| `theme_preference` | `text` | Required; default `system`; check allowed values `system`, `dark`, `light`. |
| `created_at` | `timestamptz` | Required; default `now()`. |
| `updated_at` | `timestamptz` | Required; default `now()`; update trigger. |

Do not store passwords, auth tokens, or duplicated email credentials here. No avatar/photo field is included in the MVP.

### 4.2 `task_lists`

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key; default `gen_random_uuid()`. |
| `owner_id` | `uuid` | Required; foreign key to `auth.users(id)` with `ON DELETE CASCADE`. |
| `name` | `text` | Required, trimmed, non-empty, maximum 80 characters. Unique per owner ignoring case/outer whitespace. |
| `position` | `integer` | Required; default `0`; used for navigation ordering. |
| `is_inbox` | `boolean` | Required; default `false`; exactly one true row per owner. Inbox cannot be renamed or deleted. |
| `created_at` | `timestamptz` | Required; default `now()`. |
| `updated_at` | `timestamptz` | Required; default `now()`; update trigger. |

Constraints and indexes:

- Primary key: `id`.
- Unique `(owner_id, id)` supports composite ownership-safe foreign keys from tasks.
- Unique partial index on `owner_id` where `is_inbox = true` ensures at most one Inbox per user.
- Unique case-insensitive name index on `(owner_id, lower(btrim(name)))`.
- Check `length(btrim(name)) > 0`.
- Enforce exactly one Inbox at account bootstrap in application setup; the unique index prevents duplicates.
- A database trigger or controlled delete function must reject changing/deleting the Inbox row.

### 4.3 `categories`

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key; default `gen_random_uuid()`. |
| `owner_id` | `uuid` | Required; foreign key to `auth.users(id)` with `ON DELETE CASCADE`. |
| `name` | `text` | Required, trimmed, non-empty, maximum 80 characters. Unique per owner ignoring case/outer whitespace. |
| `color_key` | `text` | Nullable token from a fixed palette, such as `emerald`, `blue`, `amber`, `violet`; never arbitrary CSS. |
| `created_at` | `timestamptz` | Required; default `now()`. |
| `updated_at` | `timestamptz` | Required; default `now()`; update trigger. |

Constraints and indexes:

- Primary key: `id`.
- Unique `(owner_id, id)` supports composite ownership-safe foreign keys from tasks.
- Unique case-insensitive name index on `(owner_id, lower(btrim(name)))`.
- Check `length(btrim(name)) > 0` and `color_key` belongs to the supported palette or is null.

### 4.4 `tasks`

| Column | Type | Rules |
|---|---|---|
| `id` | `uuid` | Primary key; default `gen_random_uuid()`. |
| `owner_id` | `uuid` | Required; foreign key to `auth.users(id)` with `ON DELETE CASCADE`. |
| `list_id` | `uuid` | Required; references a list owned by the same `owner_id`. |
| `category_id` | `uuid` | Nullable; when set, references a category owned by the same `owner_id`. |
| `title` | `text` | Required, trimmed, non-empty; maximum 200 characters. |
| `notes` | `text` | Nullable; maximum 10,000 characters; render as plain text. |
| `priority` | `text` | Required; default `medium`; allowed values `low`, `medium`, `high`. |
| `due_date` | `date` | Nullable date-only deadline; no time or timezone. |
| `completed_at` | `timestamptz` | Nullable; null means active; non-null records completion time. |
| `deleted_at` | `timestamptz` | Nullable; non-null means task is in Trash. Preserve completion state while in Trash. |
| `created_at` | `timestamptz` | Required; default `now()`. |
| `updated_at` | `timestamptz` | Required; default `now()`; update trigger. |

Constraints and indexes:

- Primary key: `id`.
- Unique `(owner_id, id)` for explicit owner-scoped references if needed.
- Composite foreign key `(owner_id, list_id)` → `task_lists(owner_id, id)`; prevents cross-user list assignment.
- Composite foreign key `(owner_id, category_id)` → `categories(owner_id, id)`; prevents cross-user category assignment. Nullable category values remain allowed.
- Check that titles are trimmed and 1–200 characters, notes are at most 10,000 characters, and `priority IN ('low', 'medium', 'high')`.
- Validate foreign record ownership and title/notes lengths on the server as well as with database constraints.

## 5. Trash and deletion behavior

- **Move to Trash:** Update `deleted_at = now()`. Do not delete the row or clear task content. Keep list, category, completion state, dates, and notes so the task can be restored.
- **Normal task views:** Query only rows where `deleted_at IS NULL`. This includes active and completed views, search, dashboard summaries, and list/category views.
- **Trash view:** Query rows where `deleted_at IS NOT NULL`, sorted by most recently moved to Trash first.
- **Restore:** Set `deleted_at = NULL`. Restore to the task’s current list/category. If its list was removed while the task was in Trash, list deletion has already moved it to Inbox.
- **Delete forever:** Physically delete the selected task after explicit confirmation. This cannot be undone through the app.
- **Retention:** Keep Trash items until the user restores or permanently deletes them; no automatic purge in version 1.
- **Delete a list:** In one transaction, move all its tasks (including tasks already in Trash) to the owner’s Inbox, then delete the custom list. Do not change `deleted_at` or completion state.
- **Delete a category:** In one transaction, set `category_id = NULL` on its tasks (including tasks in Trash), then delete the category. Do not delete tasks.
- Use a server-side transaction or a restricted database function for list/category deletion so reassignment and deletion cannot be partially applied.
- Account deletion, if added later, should cascade the profile and all owned app data from `auth.users` according to the account deletion policy.

## 6. Primary keys, foreign keys, and ownership model

- Supabase Auth owns the user UUID in `auth.users.id`.
- `profiles.id` is both its primary key and a foreign key to `auth.users.id`.
- `owner_id` on every app-owned record references `auth.users.id` with `ON DELETE CASCADE`.
- Tasks use composite foreign keys that include `owner_id`, ensuring list/category references belong to the same user as the task.
- Every app query must be scoped to the signed-in user. The client must never choose or override an arbitrary `owner_id` without server/database enforcement.
- Create profile and Inbox idempotently on first authenticated workspace entry (or account bootstrap). Unique constraints prevent duplicate profile/Inbox rows if requests race.

## 7. Indexes and query patterns

Create indexes to support owner-scoped views; verify with query plans when representative data is available.

- `task_lists(owner_id, position)` for ordered sidebar lists.
- Unique index `task_lists(owner_id, lower(btrim(name)))` for name uniqueness.
- Unique partial index `task_lists(owner_id) WHERE is_inbox`.
- Unique index `categories(owner_id, lower(btrim(name)))`.
- `tasks(owner_id, due_date) WHERE deleted_at IS NULL AND completed_at IS NULL` for active task and due-date views.
- `tasks(owner_id, completed_at DESC) WHERE deleted_at IS NULL AND completed_at IS NOT NULL` for completed tasks.
- `tasks(owner_id, deleted_at DESC) WHERE deleted_at IS NOT NULL` for Trash.
- `tasks(owner_id, list_id, due_date) WHERE deleted_at IS NULL` for list views.
- `tasks(owner_id, category_id, due_date) WHERE deleted_at IS NULL AND category_id IS NOT NULL` for category views.
- Search title and notes with partial, case-insensitive matching (`ILIKE`) and PostgreSQL `pg_trgm` GIN indexes. Exclude Trash rows; very short search strings may not benefit from trigram indexes.
- `profiles` uses its primary key for owner lookup; no additional index is required for MVP.

## 8. Authentication and session handling

- Use Supabase Auth’s supported email/password sign-up, sign-in, sign-out, verification, and password recovery flows.
- The app does not create `users`, `sessions`, password hash, token, or refresh token tables of its own.
- Next.js SSR session state uses the supported cookie-based Supabase integration described in the TRD.
- Session cookies must be handled by the Supabase/Next integration; do not expose refresh tokens to application logs or store long-lived credentials in local storage.
- Private queries are made with the signed-in user context and still pass through RLS.
- Signing out clears the active session and private UI state. Cross-device access works by signing in and reading the same persisted owner-scoped records.
- Real-time subscriptions are not required for MVP. A newly opened session/device reads persisted state from PostgreSQL.

## 9. Permissions and Row Level Security

Enable RLS on every app-owned table. Do not expose app tables to anonymous users. Use least privilege and explicit policies.

### Policy matrix

| Table | Anonymous | Authenticated user |
|---|---|---|
| `profiles` | No access | Select/insert/update only own row (`id = auth.uid()`). No direct delete needed in the UI. |
| `task_lists` | No access | Select/insert/update/delete only rows where `owner_id = auth.uid()`; database guard prevents deleting/changing Inbox. |
| `categories` | No access | Select/insert/update/delete only rows where `owner_id = auth.uid()`. |
| `tasks` | No access | Select/insert/update/delete only rows where `owner_id = auth.uid()`. Soft delete is an update; permanent deletion is a delete. |

For `INSERT`, require `WITH CHECK (owner_id = auth.uid())`. For `SELECT`, `UPDATE`, and `DELETE`, require row ownership; for `UPDATE`, also require the resulting row’s `owner_id = auth.uid()`. Use database constraints/triggers to prevent ownership changes and cross-owner foreign-key references.

Privileged service-role/secret credentials bypass normal RLS protections and must never be included in browser code. If a server-side administrative operation is ever needed, keep it server-only and use it only for that explicit operation.

## 10. Suggested SQL structure

This is a schema outline for implementation planning, not a migration script to run unchanged. Confirm exact policies, extension requirements, triggers, and function permissions in migrations.

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (
    display_name is null or (
      display_name = btrim(display_name)
      and char_length(display_name) between 1 and 80
    )
  ),
  theme_preference text not null default 'system'
    check (theme_preference in ('system', 'dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  position integer not null default 0,
  is_inbox boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id)
);

create unique index task_lists_one_inbox_per_owner
  on public.task_lists(owner_id) where is_inbox;
create unique index task_lists_name_per_owner
  on public.task_lists(owner_id, lower(btrim(name)));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  color_key text check (color_key in ('emerald', 'blue', 'amber', 'violet')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id)
);

create unique index categories_name_per_owner
  on public.categories(owner_id, lower(btrim(name)));

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid not null,
  category_id uuid,
  title text not null check (title = btrim(title) and char_length(title) between 1 and 200),
  notes text check (notes is null or char_length(notes) <= 10000),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  due_date date,
  completed_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id),
  foreign key (owner_id, list_id)
    references public.task_lists(owner_id, id) on delete restrict,
  foreign key (owner_id, category_id)
    references public.categories(owner_id, id) on delete restrict
);

create index tasks_active_by_due
  on public.tasks(owner_id, due_date)
  where deleted_at is null and completed_at is null;
create index tasks_completed_by_date
  on public.tasks(owner_id, completed_at desc)
  where deleted_at is null and completed_at is not null;
create index tasks_trash_by_date
  on public.tasks(owner_id, deleted_at desc)
  where deleted_at is not null;
create index tasks_by_list
  on public.tasks(owner_id, list_id, due_date)
  where deleted_at is null;
create index tasks_by_category
  on public.tasks(owner_id, category_id, due_date)
  where deleted_at is null and category_id is not null;

create extension if not exists pg_trgm with schema extensions;
create index tasks_title_partial_search
  on public.tasks using gin (title extensions.gin_trgm_ops)
  where deleted_at is null;
create index tasks_notes_partial_search
  on public.tasks using gin (notes extensions.gin_trgm_ops)
  where deleted_at is null and notes is not null;

alter table public.profiles enable row level security;
alter table public.task_lists enable row level security;
alter table public.categories enable row level security;
alter table public.tasks enable row level security;
```

Add explicit RLS policies for every operation in migrations. Add an `updated_at` trigger and the Inbox immutability guard. Implement list/category removal as an atomic transaction or restricted function that applies the reassignment rules above.

## 11. Data lifecycle and operational safeguards

- Account deletion is not an MVP screen, but foreign-key cascades from `auth.users` should remove that account’s profile and owned app data if account removal is performed through an approved future flow.
- Trash is retained until explicit user action. Consider storage/retention policy only if the product later adds automatic purging.
- Database changes are stored as ordered SQL migrations and applied to development before production.
- Backups and point-in-time recovery depend on the selected Supabase plan and must be reviewed before public launch.
- Never use production account data as seed data for local development.
- Avoid logging task titles/notes or auth identifiers unless required for a diagnostic, and redact them where possible.

## 12. Schema acceptance checklist

- Auth accounts and sessions are managed only by Supabase Auth.
- A profile can store a display name and theme preference without duplicating credentials.
- Every user has one protected Inbox, and Inbox cannot be renamed or deleted.
- Tasks are tied to one owner, one list, and optionally one category; cross-owner relationships are rejected.
- Normal app views exclude trashed tasks; Trash can restore or permanently delete them.
- Deleting a custom list moves its tasks to Inbox, including trashed tasks, without restoring them.
- Deleting a category clears category assignment without deleting tasks.
- All user-owned tables have RLS enabled and owner-scoped policies for applicable operations.
- Required indexes exist for owner-scoped active, completed, Trash, list, category, and search views.
- Schema, triggers, functions, indexes, and RLS policies are reproducible through migrations.


