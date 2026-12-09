# Todo NS — Implementation Plan

**Status:** Phases 0–8 implemented; Phase 8 interactive verification pending  
**Product:** Todo NS  
**Related documents:** [PRD.md](PRD.md), [TRD.md](TRD.md), [APP_FLOW.md](APP_FLOW.md), [UI_UX_BRIEF.md](UI_UX_BRIEF.md), [BACKEND_SCHEMA.md](BACKEND_SCHEMA.md)  
**Last updated:** 9 December 2026

## 1. Goal and build order

Build the app in dependency order: establish the project, database and access rules, authentication, shared interface, then task behavior and supporting views. Finish with integration checks, production deployment, and visual polish. Keep each phase small enough to review before starting the next.

The implementation must follow the existing decisions: JavaScript, Next.js App Router, Tailwind CSS, Supabase Auth and PostgreSQL, email/password sign-in, dark theme by default with dark/light/system settings, an individual productivity dashboard, and recoverable Trash. No AI, payment, calendar, collaboration, or notification integration is required for version 1.

## 2. Phase 0 — Confirm the project contract

**Build first:** review the product documents and turn their decisions into implementation tickets.

### Steps

1. Read the PRD, TRD, App Flow, UI/UX Brief, and Backend Schema.
2. Record the settled defaults: Todo NS, dashboard at /app, required email verification, familiar validation limits, and deployment provider/domain deferred until deployment phase.
3. Create a milestone checklist and a short decision log. Keep scope to the version 1 requirements.
4. Confirm the visual references are for color, composition, panels, and motion; do not copy unrelated team/finance content.

### Deliverables / exit gate

- Approved work sequence and decisions log.
- Every PRD MVP feature has a planned phase.
- No unresolved decision blocks project setup.

## 3. Phase 1 — Project and local development setup

### Steps

1. Create the Next.js App Router project using JavaScript; do not scaffold TypeScript files.
2. Add Tailwind CSS and establish the initial global styles and CSS variables.
3. Set up a consistent source structure for public pages, private app pages, shared components, Supabase clients, server actions/route handlers, and database migrations.
4. Add linting/formatting and a basic build command. Keep dependencies limited to MVP needs.
5. Add `.env.example` with variable names only. Ensure actual secrets are ignored by version control.
6. Add a basic public route, a protected-route placeholder, not-found route, and error/loading boundaries.
7. Document how to install dependencies, configure environment variables, run locally, and build for deployment.

### Deliverables / exit gate

- App starts and builds locally.
- JavaScript-only project structure is verified.
- Public and protected route placeholders render their expected states.
- No credentials are committed.

## 4. Phase 2 — Supabase project and database foundation

**Build second:** establish persisted data and ownership rules before building task screens.

### Steps

1. Create separate development and production Supabase projects.
2. Configure local development against a Supabase local stack when available; otherwise use a dedicated development project, never production data.
3. Add the Supabase client setup needed by Next.js server and browser contexts, following the supported cookie-based session pattern.
4. Write versioned migrations for `profiles`, `task_lists`, `categories`, and `tasks` from `BACKEND_SCHEMA.md`.
5. Include constraints, composite owner-scoped foreign keys, case-insensitive unique names, indexes, `updated_at` triggers, and the Inbox immutability guard.
6. Enable RLS for every application-owned table and create explicit select/insert/update/delete policies using the signed-in user identity.
7. Implement idempotent profile and Inbox provisioning. Ensure repeated or concurrent first-run requests cannot create duplicate Inbox/profile records.
8. Implement atomic list/category deletion behavior: move a list’s tasks (including trashed tasks) to Inbox before deleting; clear category assignments before deleting a category.
9. Add representative development seed data that contains no real user information.

### Tests / verification

- Apply migrations to a clean local/development database and confirm they are reproducible.
- Verify RLS allows a user to access their own rows and denies anonymous and other-user access for every operation.
- Verify tasks cannot reference another user’s list or category.
- Verify each account has one Inbox and cannot rename/delete it.
- Verify list/category deletion is atomic and preserves task completion/Trash state.

### Deliverables / exit gate

- Versioned schema migrations and RLS policies.
- Documented environment setup and seed workflow.
- Database access and ownership checks pass before app CRUD is built.

## 5. Phase 3 — Authentication and account entry

### Steps

1. Build sign-up, login, logout, forgot-password, reset-password, and auth callback routes from the App Flow.
2. Use Supabase Auth email/password only.
3. Add server-side session resolution and route protection for `/app/*`.
4. Preserve a safe internal `returnTo` route through login; reject external redirect targets.
5. Require verified email before access to /app; configure provider redirect and email sender accordingly.
6. Add loading, validation, rate-limit, network-failure, duplicate-account, invalid-credential, expired-link, and success feedback.
7. Ensure password reset tokens and sessions are not written to logs or browser local storage.

### Tests / verification

- New account, sign-in, sign-out, and password reset flow.
- Required email verification and resend/expired-link paths.
- Invalid credentials, expired recovery link, duplicate submission, and network failure handling.
- Private routes redirect signed-out users to login and return safely after successful login.
- Session expiry clears private UI state and does not expose cached data.

### Deliverables / exit gate

- Working email/password account flows.
- Private route access is protected on the server, not only hidden in the UI.
- Auth experience matches the documented screens and states.

## 6. Phase 4 — Design system and application shell

### Steps

1. Implement semantic color tokens for dark, light, and system themes from the UI/UX Brief.
2. Add typography, spacing, border, radius, shadow, focus, and elevation tokens.
3. Build shared buttons, inputs, dialogs, toasts, navigation items, cards, task rows, skeletons, empty states, and error states.
4. Build desktop sidebar and mobile/tablet navigation behavior.
5. Add display name and theme controls in settings; persist profile/theme preference.
6. Add keyboard focus management, accessible labels, contrast checks, and reduced-motion behavior before adding expressive motion.
7. Add authenticated shell and page placeholders for Inbox, All Tasks, Completed, Trash, Lists, Categories, Search, and Settings.
8. Create the public landing page structure with static preview placeholders; finish its richer motion later.

### Tests / verification

- Verify theme choices persist after refresh/sign-in and remain legible in all component states.
- Check keyboard navigation, dialog focus, screen-reader labels, touch targets, and reduced-motion mode.
- Check layout at representative phone, tablet, and desktop widths.

### Deliverables / exit gate

- Reusable visual system and responsive app shell.
- Every planned route has a page-level loading, empty/not-found, and error pattern as appropriate.
- Core controls are accessible before feature-specific polish.

## 7. Phase 5 — Core task lifecycle

### Steps

1. Build task creation with required title and optional notes, due date, priority, list, and category.
2. Build task detail/edit form with validation and unsaved-change handling.
3. Build task completion and reopen actions; preserve `completed_at` behavior.
4. Build move-to-Trash action using `deleted_at`; normal task views must exclude trashed rows.
5. Build Trash view with restore and permanently delete flows; permanently deleting a task requires explicit confirmation.
6. Make task operations use the authenticated user context and handle network/database errors without losing form data.
7. Add visible save/loading feedback and announce status changes accessibly.

### Tests / verification

- Create/read/update/complete/reopen/move-to-Trash/restore/permanently-delete lifecycle.
- Required/invalid fields and due date handling.
- Refresh and re-login preserve saved state.
- Trashed/completed/active states appear only in the correct views.
- Failed saves retain user input and never display false success.

### Deliverables / exit gate

- A user can manage a complete task lifecycle from the UI.
- Trash is recoverable and permanent deletion cannot happen accidentally.
- Database ownership remains enforced for every action.

## 8. Phase 6 — Lists and categories

### Steps

1. Build list/category creation and rename dialogs.
2. Add list and category navigation and task assignment controls.
3. Add ordering for custom lists if required by the initial UI; keep default Inbox first.
4. Implement list deletion with a consequence-specific confirmation and transaction that moves all associated tasks to Inbox.
5. Implement category deletion with confirmation and transaction that clears category assignments.
6. Keep Trash status and completion state intact when reassigning tasks during list/category deletion.
7. Add duplicate-name, validation, empty, and failure states.

### Tests / verification

- Create, rename, and delete lists/categories.
- Confirm deleting Inbox is prevented.
- Confirm task assignment cannot cross account ownership.
- Confirm list/category deletion does not lose or restore tasks unintentionally.

### Deliverables / exit gate

- Users can organize personal tasks without data loss.
- Database and UI deletion behavior match the Backend Schema and App Flow.

## 9. Phase 7 — Search, filters, sorting, and task views

### Steps

1. Build All Tasks and Completed views.
2. Add search over task titles and notes with a debounced input and explicit clear control.
3. Add filters for state, due date, priority, list, and category.
4. Add sorting by due date, priority, and recently created/updated.
5. Preserve query/filter state in URL parameters where practical for refresh and back/forward behavior.
6. Add result counts, removable filter chips, clear-all, no-results, loading, and error states.
7. Verify Trash tasks never appear in ordinary search or filters.

### Tests / verification

- Search title and notes; combine filters and sort choices.
- Clear individual filters and clear all.
- Restore view after refresh/back navigation.
- Verify no-results and request-failure states remain distinct.

### Deliverables / exit gate

- Users can find tasks efficiently across lists/categories.
- Search and filtering remain owner-scoped and exclude Trash unless in Trash view.

## 10. Phase 8 — Visual dashboard and landing page finish

### Steps

1. Build dashboard overview cards for due today, active tasks, completed this week, and overdue tasks where applicable.
2. Add personal activity chart and one task distribution view; calculate only from the signed-in user’s data.
3. Add next tasks/today’s tasks section with complete/edit interactions.
4. Add helpful empty dashboard states when the user has too little activity for charts.
5. Finish the public landing page with its product story, responsive product preview, feature highlights, and sign-up/login actions.
6. Add the agreed noticeable motion: landing preview animation, dashboard card/chart reveals, task completion feedback, and panel transitions.
7. Ensure no animation blocks task actions, causes layout shifts, or ignores reduced-motion preferences.
8. Tune both dark and light themes and responsive chart/card behavior.

### Tests / verification

- Dashboard totals and charts match the signed-in user’s underlying records.
- Public preview uses illustrative data only and does not expose account data.
- Light/dark/system settings remain readable and persistent.
- Reduced-motion mode preserves complete content and interaction.
- Landing page calls to action route correctly at mobile and desktop widths.

### Deliverables / exit gate

- A distinctive, useful dashboard and landing page aligned with the design brief.
- Motion is present across the experience but remains optional and non-blocking.

## 11. Phase 9 — End-to-end quality and security review

### Test plan

- **Unit/component checks:** validation helpers, date/priority presentation, theme and task state components.
- **Database checks:** migrations, constraints, ownership relations, RLS allow/deny behavior, list/category deletion behavior, Trash behavior.
- **Authentication checks:** sign-up, login, reset, verification configuration, expiry, sign-out, private route protection.
- **End-to-end user journeys:** visitor → sign-up → add task → organize → complete → search → Trash → restore/permanent delete; returning user → login → cross-device persisted state.
- **Responsive checks:** phone, tablet, desktop, touch, and keyboard.
- **Accessibility checks:** keyboard-only navigation, visible focus, labels, errors, contrast, reduced motion, and chart summaries.
- **Security checks:** attempt cross-user reads/writes, manipulated IDs, unsafe redirect parameters, secret exposure, and task text injection.
- **Performance checks:** landing page, dashboard data loading, task list query bounds, and Core Web Vitals targets from the TRD.
- **Failure checks:** offline/network interruption, provider errors, expired sessions, duplicate requests, and failed database writes.

### Deliverables / exit gate

- Critical user journeys pass on desktop and mobile.
- RLS and ownership cases pass.
- No unresolved critical security, accessibility, or data-loss defects.
- Known limitations and launch-blocking issues are documented.

### Phase 9 review record — 2026-12-10

- Fixed the password-recovery route guard. The recovery callback stores the verified user UUID in `todo-ns-recovery`; the proxy previously accepted only the literal `1`, which prevented a valid reset session from reaching the password-reset page. The proxy now requires a non-empty cookie as an early check. The reset page and server action still verify that its value exactly matches the authenticated user ID.
- Added a Node test script and three tests covering safe local return paths, external/protocol-relative redirect rejection, and fallback behavior.
- Added an explicit 1,000-row limit to task-board queries to bound a single render/query workload. Pagination is still needed for accounts that exceed this threshold.
- Checks passed: Node v22.23.5 unit tests (3/3), ESLint, optimized production build, Supabase local database lint, and local route smoke checks (`/`, `/signup`, `/login`, `/forgot-password` returned 200; anonymous `/app` redirected to login; anonymous `/reset-password` redirected to the expired-link flow).
- Existing Phase 2 disposable two-user RLS/ownership checks are the current cross-user isolation evidence; this review did not repeat them. A valid recovery email/reset completion, full mobile/keyboard/screen-reader review, Core Web Vitals measurement, offline/provider-failure scenarios, and a full task lifecycle browser run were not performed here and remain pre-launch checks.
- Phase 9 is implementation/review complete for the local MVP. Proceed to Phase 10 only after deployment targets and production environment details are confirmed.

## 12. Phase 10 — Preview and production deployment

Deployment instructions and readiness status are recorded in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md). Current blocker: this workspace has no Git repository or hosted account credentials. Do not create a public deployment until the owner selects and provides access to the target accounts and production origin.

### Steps

1. Connect the repository to Vercel and create preview and production environments.
2. Configure separate development and production environment variables; keep Supabase service-role/secret keys server-only and preferably unused by routine user operations.
3. Set production Supabase Auth redirect URLs, email verification/reset URLs, sender settings, and allowed origins.
4. Apply reviewed migrations to the production Supabase project before deploying code that depends on them.
5. Deploy a preview build and verify authentication, cookies, email callbacks, RLS, and task lifecycle against the development project.
6. Deploy production and verify public routes, account flows, app routes, environment configuration, and database connectivity.
7. Confirm backup/recovery settings and operational access for the chosen Supabase plan.
8. Monitor provider logs and error rates during initial use; do not add third-party analytics or monitoring unless separately approved.

### Tests / verification

- Production smoke check for landing, sign-up/login, reset, task create/edit/complete, Trash restore, and sign-out.
- Confirm production uses production Supabase credentials and preview uses development credentials.
- Confirm RLS denies cross-account access in the deployed environment.
- Confirm public page indexing and private-page no-index behavior.

### Deliverables / exit gate

- Live application on the approved domain.
- Deployment notes, environment variable inventory, migration procedure, and rollback/recovery notes.
- Launch checklist completed and known issues communicated.

## 13. Phase 11 — Final polish and handoff

1. Review the deployed app against the UI/UX Brief and supplied visual references.
2. Fix inconsistencies in labels, spacing, chart presentation, motion timing, mobile behavior, and loading/error states.
3. Confirm project setup, migration workflow, account setup, and deployment steps are documented for future coding sessions.
4. Review MVP scope before adding requests; place new ideas into a later-version list rather than silently expanding the release.
5. Prepare a concise handoff covering what is complete, how to run/deploy it, and remaining known limitations.

## 14. Milestone summary

| Milestone | Depends on | Outcome |
|---|---|---|
| M1: Foundation | — | JavaScript Next.js app runs, builds, and has clean route structure. |
| M2: Secure data layer | M1 | Supabase schema, migrations, indexes, Inbox bootstrap, and RLS are ready. |
| M3: Account access | M2 | Email/password auth and protected routes work. |
| M4: Shared app shell | M3 | Responsive navigation, themes, shared states, and page structure are in place. |
| M5: Task lifecycle | M4 | Task CRUD, completion, and recoverable Trash work. |
| M6: Organization and discovery | M5 | Lists, categories, search, filters, sorting, and completed views work. |
| M7: Product experience | M6 | Visual dashboard, landing page, charts, and motion are complete. |
| M8: Release | M7 | Quality/security review passes and application is deployed. |



