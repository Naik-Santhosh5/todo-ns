# Todo NS — App Flow Document

**Status:** Initial draft  
**Product:** Todo NS  
**Related documents:** [PRD.md](PRD.md), [TRD.md](TRD.md)  
**Last updated:** 9 December 2026

## 1. Purpose and flow principles

This document describes the screens, navigation, user journeys, controls, and interface states for the MVP. It follows the personal task manager described in the PRD and the JavaScript, Next.js, Supabase, and email/password setup in the TRD.

- Visitors can see the product and reach registration or login without an account.
- Private task screens always require a valid signed-in session.
- Users can create or complete a task from the main workspace with minimal steps.
- Save status is clear. A failed action never appears to have succeeded.
- Users see only their own tasks, lists, and categories.
- The interface supports desktop and mobile layouts. On narrow screens, the navigation collapses into a menu or drawer.
- Motion is brief and optional; respect the system reduced-motion preference.

## 2. Navigation map

```mermaid
flowchart TD
    Landing[Public landing page] --> Signup[Create account]
    Landing --> Login[Log in]
    Signup --> CheckEmail[Check your email]
    CheckEmail -->|Verified| Dashboard[Dashboard]
    
    
    Login -->|Success| Dashboard
    Login --> Forgot[Forgot password]
    Forgot --> ResetEmail[Password reset email sent]
    ResetEmail --> Reset[Choose new password]
    Reset --> Login
    
    Dashboard --> Inbox[Inbox]
    Dashboard --> AllTasks[All tasks]
    Dashboard --> Completed[Completed tasks]
    Dashboard --> Trash[Trash]
    Dashboard --> List[List view]
    Dashboard --> Category[Category view]
    Dashboard --> Search[Search and filters]
    Dashboard --> Settings[Settings]
    Inbox --> TaskDetail[Task create/edit/detail]
    AllTasks --> TaskDetail
    Completed --> TaskDetail
    List --> TaskDetail
    Category --> TaskDetail
    Search --> TaskDetail
```

## 3. Routes and screens

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page and sign-up/log-in entry points. |
| `/signup` | Public | Create an account with email and password. |
| `/signup/check-email` | Public | Explain that verification is pending and offer resend and login actions. |
| `/login` | Public | Sign in to an existing account. |
| `/forgot-password` | Public | Request a password reset email. |
| `/reset-password` | Valid reset session | Choose a new password. |
| `/auth/callback` | Auth flow | Complete email verification or password recovery callback, then route to the appropriate screen. |
| `/app` | Signed in | Personal productivity dashboard and default signed-in home. |
| `/app/inbox` | Signed in | Default list for newly captured tasks. |
| `/app/tasks` | Signed in | All active tasks with sort and filter controls. |
| `/app/completed` | Signed in | Completed tasks with reopen and delete actions. |
| `/app/trash` | Signed in | Trashed tasks with restore and permanent-delete actions. |
| `/app/lists/:listId` | Signed in | Tasks in one user-owned list. |
| `/app/categories/:categoryId` | Signed in | Tasks assigned to one user-owned category. |
| `/app/search` | Signed in | Search results and task filters. Search query and filters may be represented in URL query parameters. |
| `/app/settings` | Signed in | Basic profile/preferences and account sign-out; manage lists and categories. |

Unknown routes show a not-found screen with a link back to the landing page or workspace, depending on session state. If an authenticated route is requested while signed out, preserve a safe internal return path and send the user to `/login`. Never accept an external redirect URL.

## 4. Shared app shell

### Desktop

- Left sidebar: app mark/name, **Inbox**, **All tasks**, **Completed**, **Trash**, user-created lists, user-created categories, and **Settings**.
- Main content area: current view title, optional view description, **Add task** action, search/filter/sort controls where relevant, and task list.
- User menu: account email or name, **Settings**, and **Sign out**.

### Mobile

- Use a compact top bar with current view and navigation/menu control.
- Sidebar navigation becomes a drawer; selecting a destination closes the drawer.
- Keep **Add task** and task completion actions easy to reach without horizontal scrolling.
- Task detail/edit form opens as a full-screen sheet or page where needed.

### Shared behavior

- Show the current navigation destination as active.
- Keep list/category navigation scoped to the signed-in user.
- Show a brief toast or inline status for successful saves and recoverable errors.
- Do not clear unsaved edits when a user closes a dialog accidentally; warn before discarding dirty form changes.

## 5. Visitor journey: discover and register

### 5.1 Landing page (`/`)

**Content:** Product headline and short explanation, animated product preview, feature highlights, and clear **Get started / Sign up** and **Log in** buttons.

**Actions:**

- **Get started / Sign up** → `/signup`.
- **Log in** → `/login`.
- Header links to page sections scroll to the corresponding section.
- Browser back/forward retains normal navigation behavior.

**States:**

- Normal: landing content and lightweight product preview render.
- Reduced motion: product preview is static or uses minimal transitions.
- Preview asset unavailable: show a designed static dashboard preview, not a broken image.
- Landing content failure: show a simple retry action; auth links remain available if the page shell loaded.

### 5.2 Create account (`/signup`)

**Fields:** Email, password, confirm password (if product design uses it), show/hide password control.

**Actions:**

- **Create account** validates required fields, valid email format, matching passwords when confirmation is present, and password policy; submits to Supabase Auth.
- **Already have an account? Log in** → `/login`.
- **Back to home** → `/`.
- Disable the submit button while submission is in progress and prevent duplicate submissions.

**Validation and error states:**

- Missing/invalid email → inline message beside the email field.
- Missing password or password policy not met → inline explanation beside the password field.
- Password mismatch → inline message; retain the email and clear/recheck password fields according to safe form behavior.
- Existing account → explain that the email is already registered and link to login/password reset without exposing account details beyond what auth response allows.
- Network/provider failure → retain safe form values, show an actionable message, and allow retry.
- Rate limit → explain that sign-up is temporarily unavailable and suggest waiting before retry.

**Success:**

- Always show `/signup/check-email` or an equivalent confirmation state with the destination address partially masked, a **Resend email** action with cooldown, and **Back to login**. Do not grant workspace access until the provider confirms the address.

### 5.3 Check email (verification state)

- **Resend verification email** triggers a new request; show loading, success, cooldown, and provider/network failure states.
- **Return to log in** → `/login`.
- When the verification callback succeeds, route to `/app` and show a short success notice.
- Expired or invalid callback → show that the link expired and provide **Resend email** and **Go to login** actions.

### 5.4 Log in (`/login`)

**Fields:** Email and password; show/hide password control.

**Actions:**

- **Log in** submits credentials and disables duplicate submission while pending.
- **Forgot password?** → `/forgot-password`.
- **Create an account** → `/signup`.
- **Back to home** → `/`.

**Errors:**

- Missing/invalid values → inline validation.
- Invalid credentials → concise generic error; do not reveal whether a specific email exists.
- Unverified account → explain the next step and provide a resend action.
- Network/provider error → preserve email, allow retry, show a useful message.

**Success:** Route to the safe `returnTo` path if supplied; otherwise `/app`. Show a welcome-back notice only once.

### 5.5 Forgot password (`/forgot-password`)

**Fields:** Email.

**Actions:**

- **Send reset link** requests a reset email.
- **Back to login** → `/login`.

**Success:** Show a confirmation state that the request was processed and tell the user to check their email. Use neutral wording that does not disclose whether an account exists. Provide **Try another email** and **Back to login**.

**Errors:** Invalid email → inline validation. Provider/network failure → show retry. Apply resend/rate-limit feedback.

### 5.6 Reset password (`/reset-password`)

**Access:** A valid password-reset session/callback is required.

**Fields:** New password and confirm new password; show/hide controls.

**Actions:**

- **Save new password** validates policy and matching values, then submits to Supabase Auth.
- **Return to login** → `/login`.

**Success:** Show confirmation and **Log in** action; if the provider keeps the session valid, route to `/app` and show the appropriate success notice.

**Errors:** Expired/invalid recovery link → show an explanation and **Request another link** → `/forgot-password`. Validation or provider/network errors stay on the page and allow retry.

## 6. Signed-in workspace journey

### 6.1 Dashboard and workspace entry (`/app`)

- Resolve session before loading private data.
- If signed out, route to `/login?returnTo=/app`.
- If signed in, show the personal dashboard at `/app`.
- Load the user’s default Inbox, lists, categories, and relevant task data.
- If required user data cannot load, show an error state with **Retry** and **Sign out**; do not show another user’s cached data.

The dashboard shows tasks due today, active tasks, tasks completed this week, and overdue tasks when the overdue count is nonzero. Include a weekly completion visualization and a practical next-tasks list. Use the user's local calendar date and a Monday-through-Sunday week. “Overdue” means active, non-trashed tasks with a due date before the local current date. Empty accounts receive a helpful first-task prompt instead of empty charts.

### 6.2 Inbox (`/app/inbox`)

**Purpose:** The quick-capture default list; new tasks without a chosen list are placed here.

**Actions:**

- **Add task** opens the task form with the Inbox selected.
- Clicking a task title opens its detail/edit view.
- Completion checkbox marks the task complete immediately; allow undo from the success toast.
- Row menu offers **Edit**, **Move to list**, **Delete**.
- List selector/sidebar item navigates to that list.
- Search control navigates to `/app/search` or opens a search field; submitting shows results.

**States:**

- First-use empty: explain that tasks added here are easy to capture; show **Add your first task**.
- No active tasks: show a calm completion state, **Add task**, and a link to **Completed** if completed tasks exist.
- Loading: show task-row skeletons and disable actions that depend on unloaded data.
- Load error: show **Retry**; retain the current view and do not replace with an empty state.
- Filtered zero results: explain no tasks match the selected filters and show **Clear filters**.

### 6.3 All tasks (`/app/tasks`)

- Show all active tasks from the user’s lists, with list and category labels.
- **Add task** opens the task form with Inbox selected by default.
- Sort control: due date, priority, recently created/updated.
- Filter control: due date range/status, priority, list, category.
- Active filters appear as removable chips; **Clear all** resets them.
- Selecting a task opens detail/edit; completion checkbox completes it; row menu includes edit, move, and delete.
- Empty state distinguishes no tasks at all from no active tasks. Include **Add task** and a **Completed** link when relevant.
- Load errors offer retry. Filter/query errors preserve the current view and explain the failure.

### 6.4 Completed tasks (`/app/completed`)

- Show completed tasks, most recently completed first by default.
- Each row displays task title and completion date when available.
- Checkbox or **Reopen** changes the task back to active and returns it to its list; show undo where practical.
- **Delete** opens a confirmation dialog.
- Optional search/filter controls use the same task search behavior.
- Empty state: “No completed tasks yet” plus **View active tasks**.
- Load error: **Retry**; never show an empty message as a substitute for a failed load.

### 6.5 Trash (`/app/trash`)

- Show tasks moved to Trash, newest deletion first. Trashed tasks are excluded from normal task views, dashboard counts, and search results.
- Each row offers **Restore** and **Delete forever**. Restore returns the task to its current list/category; if its former list was deleted, the task has already been reassigned to Inbox.
- **Restore** clears the task’s Trash timestamp, preserves its completion state, and returns it to normal views. Show success feedback and offer undo where reliable.
- **Delete forever** opens a confirmation dialog stating that the task will be permanently removed and cannot be restored. **Cancel** closes without changing the task.
- On permanent deletion success, remove the task from Trash and show confirmation. On failure, keep the row and offer retry.
- Empty state: explain that deleted tasks can be restored here; include **View active tasks**.
- Loading and error states are distinct; a failed load must not appear as an empty Trash.
- Trash retention is indefinite until the user restores or permanently deletes a task. There is no automatic purge in version 1.

### 6.6 List view (`/app/lists/:listId`)

- Load and confirm the list belongs to the signed-in user before showing details.
- Header shows list name and **Add task**.
- List menu: **Rename list**, **Delete list**.
- Rename opens a dialog with current name, validation, **Save**, and **Cancel**.
- Delete opens a confirmation dialog that states tasks will be moved to Inbox; require explicit **Move tasks to Inbox and delete list** confirmation. **Cancel** closes without changes.
- Adding a task from a list preselects that list.
- Empty state offers **Add task**.
- Unknown, deleted, or non-owned list ID shows a not-found state and link to Inbox; do not expose whether another user owns that ID.
- Rename/delete failures leave the list intact and show a retryable error.

### 6.7 Category view (`/app/categories/:categoryId`)

- Show only tasks assigned to the current user’s category.
- Header shows category name, optional color marker, and **Add task**.
- Category menu: **Rename category**, **Delete category**.
- Rename dialog validates a non-empty name and offers **Save** and **Cancel**.
- Delete confirmation explains tasks will become uncategorized; **Delete category** applies that change without deleting tasks.
- Adding a task from a category preselects it.
- Empty state offers **Add task**.
- Missing/non-owned category shows not-found with a return link; do not reveal other users’ data.

### 6.8 Search and filters (`/app/search`)

**Search fields:** Task title and notes. Matching is case-insensitive and partial, so a query can match a substring within either field. Matching is case-insensitive and partial, so a query can match a substring within either field.

**Actions:**

- Typing updates the query with a short debounce; Enter submits immediately.
- Clear button removes the query.
- Filter by completion state (active/completed), due date (overdue, today, upcoming, no due date/custom range if supported), priority, list, and category.
- Sort by due date, priority, or recently created/updated.
- Selecting a result opens task detail/edit.
- **Clear filters** removes all active filters and query.
- Preserve search and filters in the URL query string when practical, so refresh/back navigation restores the view.

**States:**

- Before query: show hint that titles and notes are searchable, with available filters.
- Results: show count and active filter chips.
- No matches: say no tasks matched and offer **Clear search and filters**.
- Loading: show result skeletons.
- Search failure: keep the query and offer **Retry**.

### 6.9 Settings (`/app/settings`)

**Sections:** Account, appearance, and organization.

- Account displays the signed-in email and editable display name.
- **Save profile** validates the display name and shows saving, saved, and error states.
- Appearance offers **System**, **Dark**, and **Light** theme choices and persists the selected preference.
- Lists section: **Create list**, rename, delete. The default Inbox cannot be deleted.
- Categories section: **Create category**, rename, delete.
- **Sign out** signs out of Supabase Auth, clears the active session, and navigates to `/` or `/login`; show signed-out confirmation only when useful.
- Account deletion, data export, and notification settings are not included in the MVP unless separately approved.

**Create list/category dialog:** Name input; **Create** and **Cancel**. Reject blank names; show duplicate-name or service errors clearly. On success close dialog, update navigation, and select the new destination if appropriate.

### 6.10 Global task creation/edit/detail form

The task form can appear as a dialog/drawer on desktop and a full-screen sheet/page on mobile.

**Fields:**

- Title (required)
- Notes (optional)
- Due date (optional date-only)
- Priority: Low, Medium, High
- List (default Inbox, or current list if launched from a list)
- Category (optional)

**Actions:**

- **Save task / Add task** validates and saves; disable duplicate submit while pending.
- **Cancel / Close** returns to the prior view; if edits are dirty, show discard confirmation.
- **Delete** appears only for an existing task and moves it to Trash after confirmation.
- Existing active task: **Mark complete**; existing completed task: **Reopen**.
- Escape closes when safe; keyboard focus is trapped in dialogs and returned to the launch control after closing.

**Validation:**

- Title required, trimmed, within a defined maximum length.
- Notes and list/category names within reasonable configured limits.
- Due date must parse as a valid date.
- List and category selections must be owned by the signed-in user.

**Success:** Close form, update the current list immediately, and show a brief saved/created notice. If the task was created in a different destination, explain where it was placed and offer **View task**.

**Errors:** Keep form values when save fails; show field-level validation for invalid data and a general retryable message for network/database errors. If the session expired, preserve draft in memory if safe, route to login, and restore after successful reauthentication only if implementation supports it.

### 6.11 Move task to Trash confirmation

- Dialog names the task and explains it will move to Trash and can be restored.
- **Move to Trash** confirms; **Cancel** closes without changes.
- On success remove the task from the current view and show a toast with **Undo** or **Restore**.
- On failure keep the task visible and show a retryable message.

### 6.12 Permanently delete a task

- Available only from Trash.
- Dialog names the task and states that permanent deletion cannot be undone.
- **Delete forever** confirms; **Cancel** closes without changes.
- On success remove the task from Trash. On failure leave it visible and show a retryable message.

## 7. Common button and control behavior

| Control | Behavior |
|---|---|
| App logo/name | On public pages, goes to `/`; in workspace, goes to `/app`. |
| Sign up / Get started | Opens `/signup`. |
| Log in | Opens `/login`, preserving a safe internal return path where applicable. |
| Add task | Opens a blank task form with list/category defaults from the current view. |
| Task checkbox | Marks active task complete; for completed view, reopens it. Provide progress and success feedback. |
| Task title | Opens task detail/edit form. |
| Task overflow menu | Provides task-specific actions such as edit, move to list, and move to Trash. |
| Search | Opens search; clear removes query and search filters as documented. |
| Filter chip remove | Removes only that filter and refreshes results. |
| Clear filters | Removes all filters and returns to the unfiltered view. |
| Sort selector | Changes result order without modifying task data. |
| Create list/category | Opens a validated creation dialog. |
| Rename | Opens a dialog prefilled with the current name. |
| Delete list/category | Shows consequence-specific confirmation, then applies the safe reassignment defined above. |
| Cancel | Closes without saving; if there are unsaved changes, asks whether to discard. |
| Retry | Repeats the failed read/write without clearing current user input or query. |
| Sign out | Ends session, clears private UI state, and returns to a public route. |

## 8. System and session states

- **Initial load:** show branded shell/skeleton; do not flash private content before session verification.
- **Session expired:** clear private cached data, show a session-expired message, route to login, and preserve a safe return path.
- **Offline/network failure:** keep the current view/form state, explain that the latest change did not save, and provide retry. Do not claim offline sync unless added later.
- **Unauthorized record:** show a generic not-found or access message; never reveal another user’s task/list/category.
- **Unexpected error:** show a friendly error page with **Retry** and **Go to Inbox**, and log only non-sensitive diagnostic details.
- **Successful operation:** update the visible list and announce the result to assistive technology; use toast or inline status without relying on color alone.

## 9. Payment and upgrade flow

No payment, subscription, or upgrade flow exists in version 1. Do not show pricing pages, upgrade buttons, billing settings, or payment collection.

## 10. Journey acceptance checklist

- Visitor can navigate from landing page to sign-up or log-in and back.
- New account can complete registration and the required email verification.
- Returning user can log in, recover a forgotten password, and reach the dashboard.
- Signed-out users cannot access workspace routes; signed-in users can sign out.
- User can create, edit, complete, reopen, search, filter, move, and send a task to Trash.
- User can restore a task from Trash or permanently delete it after confirmation.
- User can create, rename, and delete lists/categories without losing tasks unexpectedly.
- Empty, loading, validation, success, error, and not-found states are distinguishable.
- Refresh/back navigation behaves predictably for workspace routes and search state.
- Responsive mobile navigation and forms remain usable; reduced-motion preference is honored.
- No route or UI state exposes another account’s tasks, lists, or categories.

## 11. Assumptions to confirm during implementation

- Email verification is required before private workspace access; Supabase Auth sender and redirect settings must match that product rule.
- A task due date is a date only, with no time-of-day or timezone selection.
- Deleting a list moves its tasks to Inbox; deleting a category leaves tasks uncategorized.
- Inbox is a required default list and cannot be deleted.
- No payment, Google sign-in, reminders, collaboration, or account deletion flow is part of the MVP.




