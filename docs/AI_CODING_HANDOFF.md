# AI Coding Handoff — Todo NS

## Read-first instruction

Read the six product documents and the deployment/backup guides in this repository. On the first pass, do not code: summarize what you understood, identify missing details and inconsistencies, and create a build plan. After that review is complete, build the app phase by phase. Do not build the full app in one shot. Before each phase, state its scope and acceptance criteria; after each phase, report what changed and wait for the next phase request. In this workspace, Phases 0–9 are implemented. The user accepted Phases 4 and 7 after testing them and confirmed the Phase 8 app works. Phase 9 passed automated checks, production build, database lint, and local route smoke checks. See the Phase 9 review record below for verified scope and remaining limitations. Phase 10 is in progress; source is backed up in private GitHub repo `Naik-Santhosh5/todo-ns`, branch `main`. No hosted Supabase project or Vercel deployment exists yet.

## Document order

1. [PRD.md](PRD.md)
2. [TRD.md](TRD.md)
3. [APP_FLOW.md](APP_FLOW.md)
4. [UI_UX_BRIEF.md](UI_UX_BRIEF.md)
5. [BACKEND_SCHEMA.md](BACKEND_SCHEMA.md)
6. [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
7. [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

## Current understanding

The product is a responsive, individual todo and productivity app. Visitors can learn about it and register or log in. Signed-in users manage tasks with notes, date-only due dates, low/medium/high priority, lists, categories, search, filters, sorting, completed-task history, and recoverable Trash. Data belongs to each authenticated user and persists across devices.

The proposed implementation uses JavaScript, Next.js App Router, Tailwind CSS, Supabase Auth (email/password), and Supabase PostgreSQL with row-level security. The visual direction is a polished dark forest-green interface with emerald accents, selective glass surfaces, a light theme option, and noticeable but accessible motion. The MVP excludes AI features, billing, collaboration, calendar integration, reminders, and third-party analytics.

## Phase 0 decisions

- **Product name:** Todo NS.
- **Signed-in home:** A visual dashboard at `/app`; Inbox remains a separate navigation view.
- **Email verification:** Required before workspace access.
- **Search:** Case-insensitive partial matching across task titles and notes, using PostgreSQL search support appropriate to MVP scale.
- **Runtime and key convention:** Node.js 22 or newer; use Supabase's publishable key in app clients and never expose a secret key.
- **Validation defaults:** Follow familiar productivity-app practice: task title up to 200 characters, notes up to 10,000 characters, list/category names up to 80 characters, and password minimum 8 characters. Enforce limits in both UI and database/server boundaries.
- **Dashboard definitions:** Use the user's local calendar date; the week runs Monday through Sunday. “Completed this week” counts completions in that local week. “Overdue” means an active, non-trashed task with a due date before today. Due-today and active counts also exclude Trash.
- **Deployment:** Hosting/domain choices are deferred until deployment phase.
- **Visual references:** The two supplied screenshots are the aesthetic reference for dark forest green, emerald lighting, glass panels, and polished motion. Adapt the layout to personal task management; omit team, finance, and unsupported performance content.

The remaining app-flow choices are implementation details such as custom due-date filter ranges and whether to expose an extra motion preference beyond the system reduced-motion setting. No current decision blocks Phase 2.

## Document consistency notes

- The dashboard is the default `/app` route and Inbox is a separate view, as settled in Phase 0.
- Email verification is required before private workspace access.
- Custom due-date ranges and an extra motion preference beyond the system setting remain optional implementation details.

## Phase-by-phase build outline

Use the detailed phase plan in `IMPLEMENTATION_PLAN.md` as the source of truth. Keep each phase independently reviewable and do not begin a later phase until the current phase meets its exit gate.

0. Confirm the project contract and resolve decisions that affect architecture or user-visible behavior.
1. Set up the Next.js project, local development, formatting/linting, and build baseline.
2. Create Supabase environments, schema migrations, constraints, indexes, and row-level security.
3. Implement email/password registration, login, verification/reset flows, session handling, and sign-out.
4. Implement the design tokens, responsive app shell, navigation, and shared UI states.
5. Implement task creation/editing, completion/reopen, due dates, priority, and Trash lifecycle.
6. Implement user-owned lists and categories, including safe reassignment behavior on deletion.
7. Implement search, filters, sorting, Inbox, All Tasks, Completed, and Trash views.
8. Implement the agreed dashboard and landing page, charts, responsive layouts, and accessible motion.
9. Review end-to-end behavior, accessibility, security/RLS isolation, and performance against acceptance criteria.
10. Configure preview/production deployment and environment-specific auth settings after deployment targets are confirmed.
11. Complete final polish and handoff documentation.

At every phase gate, report the files/features changed, the acceptance criteria met, any remaining issues, and the next phase. Do not silently expand MVP scope.

## Build status

- Phase 0 — complete. Product name, default dashboard, required email verification, default field limits, search semantics, dashboard metrics, and deployment deferral are recorded above.
- Phase 1 — complete. A JavaScript-only Next.js App Router scaffold, Tailwind styling, Todo NS landing page, route placeholders, global loading/error/not-found states, environment example, and local project notes are in the repository root.
- Phase 2 — complete for local development. The Supabase local stack is running in Docker. Migration `20261209000000_initial_schema.sql` applied successfully and `supabase db lint` reports no schema errors. RLS is enabled on all four app tables. Disposable two-user checks passed for row isolation, cross-owner list reference rejection, Inbox rename/delete protection, list deletion (including preserving completed/Trash state), and category deletion. The verification data was rolled back. The local stack uses demo credentials only; hosted development and production projects remain deferred until their phases.
- Phase 3 — implementation complete. Email/password registration, required verification and resend, login, neutral password-reset request, a separate PKCE recovery callback with account-bound short-lived access, password update, sign-out, safe internal return paths, session refresh, and server/proxy protection for `/app/*` are implemented. `.env.local` is configured for the local stack and ignored by Git. Lint, production build, and route checks pass. The user tested the local authentication flow.
- Phase 4 — complete. Added the responsive authenticated shell, desktop sidebar and keyboard-accessible mobile drawer, dark/light/system semantic theme tokens, reusable cards/inputs/buttons/dialog/toast/task-row/loading/empty/error patterns, and placeholders for dashboard, Inbox, All Tasks, Completed, Trash, Lists, Categories, Search, and Settings. Settings persist the display name and theme through the signed-in user's RLS-protected profile. Reduced-motion rules cover workspace transitions and loading motion. ESLint and production build pass. Feature-specific task interactions remain in later phases.
- Phase 5 — implementation complete. Added validated, owner-scoped task create/update/complete/reopen/soft-delete/restore/permanent-delete server actions and wired task forms/views into Inbox, All Tasks, Completed, Trash, custom list, and category routes. Task fields include title, notes, due date, priority, list, and category; edits retain entered values on save failure and warn before discarding unsaved changes. Permanent deletion requires browser confirmation. ESLint and production build pass. Interactive database lifecycle and failure-state checks have not been recorded.
- Phase 6 — implementation complete. Added Settings management for creating, renaming, and deleting custom lists, and creating, editing, and deleting categories with the supported color palette. Duplicate names and invalid input receive clear errors. Inbox rename/delete is blocked in UI and server actions. List deletion calls the existing transactional database function, which moves every task (including completed and trashed tasks) to Inbox while preserving task state; category deletion clears the assignment while retaining tasks. Settings/navigation refresh after changes, and categories display their selected color. ESLint and production build pass. Interactive organization and reassignment checks have not been recorded.
- Phase 7 — complete and user-verified. Added case-insensitive partial search over task title and notes via the RLS-respecting `search_tasks` function; Trash is excluded in both the function and ordinary views. Search, All Tasks, and Completed support URL-persisted state, due-date filters including custom ranges, priority, list, category, and sorting. Added debounced search, explicit clear, removable filter chips, result counts, no-match and initial-search guidance. Migration `20261210000000_search_tasks.sql` is applied locally; database lint, ESLint, and production build pass. The user confirmed it works.
- Phase 8 — complete and user-verified. Replaced the dashboard placeholder with owner-scoped overview metrics for tasks due today, active tasks, completions this local Monday–Sunday week, and overdue tasks; added a weekly activity chart, active-task priority distribution, and actionable upcoming task rows. Dashboard time ranges use the browser’s local date/time zone. Added loading/error/empty states, accessible chart summaries, responsive layout, reduced-motion support, and an Add task link that opens the Inbox composer. The public landing preview uses static sample data, explicitly labeled as illustrative, and retains signup/login calls to action and motion. Migration `20261211000000_dashboard_snapshot.sql` is applied locally and PostgREST was notified to refresh its schema cache. Supabase database lint, ESLint, and production build pass. The user confirmed it works.
- Phase 9 — quality/security review complete with limitations recorded. Fixed a password-recovery guard mismatch: the recovery callback cookie contains a verified user UUID, while the proxy expected the literal `1`; the proxy now checks for a non-empty recovery cookie and the reset page/action continue to match it against the authenticated user ID. Added three unit tests for safe internal return paths and an explicit 1,000-row maximum to task board queries. Node 22 test suite (3/3), ESLint, production build, and Supabase local database lint pass. Read-only local route checks return 200 for `/`, `/signup`, `/login`, `/forgot-password`; anonymous `/app` redirects to `/login`, and anonymous `/reset-password` redirects to the expired-link flow. Phase 2’s disposable two-user RLS and ownership checks remain the recorded database isolation evidence. Full browser/device accessibility, user-to-user live attacks, and recovery email completion were not repeated in this review. Task lists above 1,000 rows require future pagination; Core Web Vitals and offline/failure-path checks remain for pre-launch verification.
- Phase 10 — preparation in progress. Recommended Vercel + private GitHub + hosted Supabase production setup is documented in `DEPLOYMENT_GUIDE.md`. Initial code and documentation commit `f301cec` is pushed to the private GitHub repository on `main`; `.env.local`, dependencies, build output, and Supabase transient state are excluded. No hosted Supabase project or Vercel deployment exists yet. Continue with hosted testing setup before production.
