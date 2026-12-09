# Todo NS — Technical Requirements Document

**Status:** Initial draft  
**Product:** Todo NS  
**Related document:** [PRD.md](PRD.md)  
**Last updated:** 9 December 2026

## 1. Purpose

This document describes the proposed implementation for the Todo productivity web app. It turns the approved product direction into a concrete stack and architecture so implementation can proceed without guessing. The user selected JavaScript, Supabase, and email/password authentication. Hosting and supporting implementation choices below are recommendations that can be changed before development.

## 2. Technical decisions at a glance

| Area | Decision |
|---|---|
| Web framework | Next.js App Router with React |
| Language | JavaScript (modern ECMAScript), not TypeScript |
| Styling | Tailwind CSS plus CSS variables for theme tokens |
| Animation | CSS transitions and keyframes for light motion; avoid a large animation dependency unless implementation needs it |
| Backend | Next.js server components and route handlers for server-side application logic; no separate custom server for MVP |
| Database | Supabase-hosted PostgreSQL |
| Authentication | Supabase Auth, email and password, required email verification, and password reset |
| Data access | Supabase JavaScript client, using server-side access where appropriate and database Row Level Security (RLS) for authorization |
| API | Supabase Auth and Data APIs; Next.js route handlers for operations needing custom server logic or auth callbacks |
| AI | No AI model or AI service in MVP |
| Deployment | Hosting provider/domain to be selected before deployment; Supabase hosted project for auth and PostgreSQL |
| Integrations | No third-party product integrations in MVP; email delivery only for account verification and password reset through the configured auth provider |

## 3. Architecture

Use a single Next.js application for the public landing page and signed-in task workspace. Next.js App Router supports pages, layouts, server/client components, and route handlers in the same application. Route handlers are available for custom HTTP endpoints when required. ([Next.js App Router](https://nextjs.org/docs/app), [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers))

Supabase provides account authentication and PostgreSQL persistence. The browser must never receive a privileged database secret. Authenticated data access must be constrained by RLS policies in the database, including when requests come directly from the browser. Supabase’s current guidance emphasizes enabling RLS on exposed tables and defining grants and policies for each operation. ([Supabase Auth](https://supabase.com/docs/guides/auth), [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security))

### Request flow

1. The visitor requests a public page or an authenticated app page.
2. Next.js renders public content without requiring an account.
3. For private pages, the app resolves the Supabase session and redirects signed-out users to sign in.
4. Task/list/category reads and writes are made with the signed-in user context.
5. PostgreSQL RLS checks ownership for every applicable row. The application may also validate input and ownership for good error handling, but database policies remain the final data boundary.
6. The UI reflects successful saves and provides an actionable error if a request fails.

For Next.js server-side sessions, use cookie-based Supabase auth with the official `@supabase/ssr` package and PKCE flow guidance. Supabase currently labels `@supabase/ssr` as beta, so pin the selected package version and recheck its migration notes before upgrades. ([Supabase SSR Auth](https://supabase.com/docs/guides/auth/server-side), [Creating a Supabase client for Next.js](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs&queryGroups=framework&router=app))

## 4. Frontend requirements

- Next.js App Router and React for routing, layouts, server rendering, and interactive components.
- JavaScript only. Do not introduce TypeScript files or require type generation for the app code.
- Tailwind CSS for responsive layout and component styling; keep design tokens in CSS variables so colors, borders, radii, and shadows can be adjusted centrally.
- Use CSS transitions/keyframes for small interaction feedback and the landing-page glow/product-preview animation. Honor `prefers-reduced-motion` and avoid animation that blocks task actions.
- Keep server-rendered and client-rendered responsibilities clear. Use client components only where interactivity requires them.
- Build responsive layouts for phone, tablet, and desktop widths.
- Include loading, empty, success, validation, and error states for authentication and task operations.
- Keep the public landing page indexable and ensure private task pages are not exposed to search indexing.

## 5. Backend requirements

- Use Next.js server components/actions or route handlers for server-side application logic that cannot be performed safely through the authenticated Supabase client.
- Do not add a separate Express/Fastify service for the MVP.
- Validate and normalize user input at the server boundary; client-side validation is for usability, not authorization.
- Use Supabase Auth for registration, sign-in, sign-out, session handling, and password reset.
- Avoid privileged service keys in browser code. If administrative server operations ever become necessary, keep those credentials server-only and tightly scoped.

## 6. Database design

Use PostgreSQL tables with UUID primary keys, `created_at` and `updated_at` timestamps, and an `owner_id` tied to the Supabase Auth user. Store task due dates as a PostgreSQL `date` for date-only deadlines; use UTC timestamps for creation, updates, and completion events.

### Proposed tables

#### `task_lists`

- `id` UUID primary key
- `owner_id` UUID, references the authenticated user
- `name` text, required
- `position` integer for user-controlled ordering
- `created_at`, `updated_at` timestamps

#### `categories`

- `id` UUID primary key
- `owner_id` UUID, references the authenticated user
- `name` text, required
- Optional `color` token for a small supported palette (not arbitrary CSS)
- `created_at`, `updated_at` timestamps

#### `tasks`

- `id` UUID primary key
- `owner_id` UUID, references the authenticated user
- `list_id` UUID, references `task_lists`; required for active tasks, with a defined safe fallback when a list is deleted
- `category_id` UUID, nullable reference to `categories`
- `title` text, required and trimmed
- `notes` text, nullable
- `priority` enum or constrained text: `low`, `medium`, `high`
- `due_date` date, nullable
- `completed_at` timestamp with time zone, nullable; null means active
- `deleted_at` timestamp with time zone, nullable; non-null means in Trash
- `created_at`, `updated_at` timestamps

The Supabase `auth.users` table remains the source of authentication identity. The app has a `profiles` table for a display name and theme preference (`system`, `dark`, `light`); do not duplicate credentials or password data.

### Relationships and indexes

- Index active, completed, and Trash task views separately using owner-scoped partial indexes, plus due-date/list/category filters.
- Index `tasks(owner_id, list_id)` and `tasks(owner_id, category_id)` for filtering.
- Index `task_lists(owner_id, position)` and `categories(owner_id, name)`.
- Search task title and notes with case-insensitive partial matching. Use a PostgreSQL query/index approach appropriate to MVP scale and avoid loading an unbounded task history.
- Enforce ownership consistency for foreign keys, so a task cannot reference another user’s list or category.
- Use migrations for schema and RLS changes. Supabase recommends versioned migrations so database changes can be reproduced and deployed consistently. ([Supabase database migrations](https://supabase.com/docs/guides/local-development/database-migrations))

## 7. Authentication and authorization

- Email/password registration and sign-in only for the first release.
- Password reset by email.
- Require email verification before workspace access and configure the Supabase Auth redirect and sender settings to support that flow.
- Use secure cookie-based sessions for the Next.js SSR flow, using Supabase’s recommended server-side setup and PKCE.
- Protect private pages and verify the session on server-side requests.
- Create RLS policies for `tasks`, `task_lists`, and `categories` that scope `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to `auth.uid() = owner_id`.
- For updates, verify both the existing row and resulting row belong to the same authenticated user.
- Apply equivalent ownership rules to referenced list/category rows so users cannot attach their task to another person’s data.
- Do not rely only on hidden UI controls or route guards; RLS must prevent cross-account access even if a client request is manipulated.

## 8. APIs and integrations

### Supabase services used

- **Auth API:** account creation, sign-in, sign-out, session refresh, email verification, and password reset.
- **PostgREST/Data API or Supabase client:** CRUD and filtered queries for the user’s tasks, lists, and categories, protected by RLS.
- **PostgreSQL:** constraints, indexes, migrations, and RLS policy enforcement.

### Next.js endpoints

Add route handlers only where needed for the auth callback, server-only operations, or application behavior that benefits from a controlled server endpoint. Keep endpoint input validation, authentication, and authorization explicit. The MVP does not require a public third-party API.

### Third-party integrations

- No calendar, analytics, AI, payment, or team collaboration integration in version 1.
- Supabase Auth email delivery is required for account verification/password reset. Configure the provider and production sender settings before launch; the product does not need a separate email-marketing integration.

## 9. AI models and tools

No AI model or runtime AI integration is required. The app’s task creation, organization, search, and completion behavior is deterministic. AI features would add cost and privacy considerations without being required by the approved MVP.

## 10. Deployment and environments

### Recommended setup

- **Application hosting:** Vercel, connected to the source repository for preview deployments and production deployment.
- **Database/auth hosting:** Supabase hosted project.
- **Local development:** Next.js development server and a Supabase local stack when the developer can run the Supabase CLI with Docker. A hosted development Supabase project is an alternative if local containers are unavailable.
- **Environments:** Separate local/development and production Supabase projects. Avoid using production user data for development.
- **Schema changes:** Store SQL migrations in version control and apply them to each environment in order. Supabase documents local development and migration deployment workflows. ([Supabase local development](https://supabase.com/docs/guides/local-development), [Deploy database migrations](https://supabase.com/docs/guides/deployment/database-migrations))

### Environment variables

Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the public project URL and publishable key. Keep any secret key server-only and out of source control, browser bundles, logs, and shared screenshots. Validate required variables at application startup and provide a clear setup guide. Use Node.js 22 or newer for the current Supabase JavaScript client.

### Deployment path

1. Develop and verify locally.
2. Apply reviewed database migrations to the development project.
3. Deploy a preview build and verify auth redirects, email flows, and task data isolation.
4. Apply migrations to production and deploy the production build.
5. Confirm the production domain, email sender, environment variables, backups, and recovery procedure before inviting users.

## 11. Security requirements

- Use HTTPS in deployed environments.
- Enable RLS on every user-owned table exposed through Supabase APIs, and write explicit per-operation policies.
- Keep Supabase secret keys server-only; use the publishable key with correctly configured RLS in browser and user-scoped server clients.
- Use secure, HTTP-only cookie handling as appropriate to the SSR auth flow; do not store long-lived credentials in local storage.
- Validate and constrain task titles, notes, list/category names, priorities, and IDs on the server/database boundary.
- Render user-provided text safely; do not inject notes or titles as raw HTML.
- Prevent cross-site request forgery and open-redirect issues in any custom endpoints/auth callback handling.
- Apply reasonable rate limits or Supabase Auth protections to authentication entry points.
- Do not log passwords, session tokens, secret keys, or task notes unnecessarily.
- Test RLS allow/deny behavior for unauthenticated and authenticated users, including attempts to read/update another account’s rows. Supabase’s current RLS guidance recommends testing policies for each operation. ([Supabase RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security))
- Provide a documented way to export or delete a user’s account data if account deletion is added to product scope later.

## 12. Performance and reliability requirements

- Public landing page should render quickly and avoid loading the signed-in app bundle unnecessarily.
- Optimize images and keep the animated product preview lightweight; use CSS animation instead of a large video when it provides the same effect.
- Use pagination or bounded queries for task lists; do not fetch an unbounded task history by default.
- Add indexes for common ownership, completion, due-date, list, and category queries.
- Provide immediate visual feedback for task actions, with clear recovery when the server rejects or cannot save a change.
- Target public-page Core Web Vitals at the “good” thresholds: LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, and CLS ≤ 0.1 at the 75th percentile when enough production data exists. ([web.dev Core Web Vitals](https://web.dev/articles/vitals))
- Monitor production errors and availability using the hosting providers’ built-in logs/alerts initially; do not add a third-party monitoring vendor until needed.

## 13. Accessibility and motion

- Maintain keyboard access and visible focus states for navigation, dialogs, forms, filters, and task actions.
- Use semantic HTML and accessible labels for icon-only controls.
- Keep text and controls readable against dark/glass surfaces; do not use glow alone to communicate state.
- Honor `prefers-reduced-motion`; provide a static product preview and reduce nonessential transitions.
- Ensure interactions remain understandable when animation is disabled.

## 14. Technical acceptance criteria

- The application builds and runs as a JavaScript-based Next.js App Router project.
- Registration, sign-in, sign-out, and password reset use Supabase Auth with email/password.
- Tasks, lists, and categories persist in PostgreSQL and are available after signing in from another device.
- Tasks use a nullable `deleted_at` timestamp for recoverable Trash; normal task queries exclude trashed rows.
- Every user-owned table has RLS enabled and tested for allow and deny cases.
- A user cannot access another user’s records through pages, API routes, or direct Supabase data requests.
- No privileged Supabase key is present in browser code or source control.
- Database schema is reproducible from checked-in migrations.
- The deployed landing page and signed-in workspace are responsive, and reduced-motion settings are respected.
- Production and development environments use separate credentials and Supabase projects.

## 15. Decisions to revisit later

- Hosting provider and domain; decide these before the deployment phase.
- Whether user account deletion/export is part of the initial release.
- Whether to add Google sign-in, notifications, calendar sync, analytics, or other integrations after the MVP.
- Whether a separate monitoring or transactional email provider is needed at launch volume.




