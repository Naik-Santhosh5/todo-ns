# Todo NS — Product Requirements Document

**Status:** Initial draft  
**Product name:** Todo NS  
**Version:** 1.0 / MVP  
**Last updated:** 9 December 2026

## 1. Product overview

### One-line idea

A polished, account-based productivity web app that helps people capture, organize, prioritize, and complete their personal tasks from any device.

### Summary

The product combines a public landing page with a signed-in personal task workspace. Visitors can understand the product and create an account. Registered users can manage tasks with due dates, priorities, notes, categories, and custom lists; find tasks through search and filters; and review completed work. The signed-in home is a visual dashboard, with Inbox available as a separate task view. User data is saved to their account and available across devices.

The app should feel substantial and carefully designed while keeping everyday task management quick and clear. The visual reference is a dark, premium productivity interface: deep forest-green and near-black backgrounds, layered translucent surfaces, fine borders, soft green lighting, and vivid emerald highlights. Motion should give the interface polish and help explain product value without slowing down task work.

## 2. Target users

- Individuals who want one dependable place to manage personal, study, or work tasks.
- People who use more than one device and expect their task list to follow their account.
- Users who want more organization than a basic checklist but do not need a team project-management system.

Version 1 is for individual accounts. Each account owns its private tasks and lists.

## 3. Problem statement

People often spread reminders and to-dos across notes, messages, and several apps. Basic checklists can be too limited for deadlines and prioritization, while larger project tools can feel heavy for everyday personal planning. Users need a focused tool that makes it easy to capture tasks, decide what matters, find the right list, and see what they have finished.

## 4. Product goals

1. Make creating and completing a task fast and dependable.
2. Give users enough structure to manage a growing task list.
3. Keep each user’s data available after signing in on another device.
4. Present the product clearly to visitors through a landing page and a straightforward sign-up path.
5. Use refined visual design and restrained animation to make the product feel memorable and trustworthy.

## 5. Roles and access

| Role | Access |
|---|---|
| Visitor | View the public landing page, create an account, or sign in. Cannot view private task data. |
| Registered user | Manage their own profile, tasks, lists, categories, and completed tasks. Cannot access another user’s data. |
| Administrator | No product-facing administrator role is required for the MVP. Operational access, if needed by the implementation, must not expose user data through the normal app. |

## 6. Main features and requirements

### 6.1 Public landing page

- Explain the product’s value in a concise hero section.
- Show a representative product preview using the dark green visual direction.
- Describe core benefits such as organizing tasks, setting priorities, and tracking progress.
- Provide clear **Sign up** and **Log in** actions.
- Work on desktop and mobile screen sizes.
- Use purposeful animation in the hero/product preview, with a reduced-motion alternative.

The landing page is a product introduction and conversion path, not a separate marketing CMS or pricing system.

### 6.2 Account access

- Allow anyone to register with an email address and password.
- Require email verification before granting access to the signed-in workspace.
- Require at least 8 characters for passwords; do not impose arbitrary character-composition rules beyond the auth provider's supported policy.
- Allow registered users to sign in and sign out.
- Provide a password reset path.
- Keep each account’s data private and isolated from other accounts.
- Preserve a signed-in user’s tasks when they return on a different device.

### 6.3 Task management

- Create, view, edit, complete, reopen, and move a task to Trash.
- Require a task title; support optional notes, due date, priority, category, and list.
- Limit task titles to 200 characters and notes to 10,000 characters; trim surrounding whitespace and reject an empty title.
- Support at least three priority levels: low, medium, and high.
- Show due dates clearly, including overdue tasks.
- Save changes persistently and give clear feedback when a save fails.
- Make task creation and completion quick from the main task view.

### 6.4 Lists and categories

- Let a user create, rename, and delete personal lists and categories.
- Limit list and category names to 80 characters and reject blank names.
- Assign a task to a list and optionally to a category.
- Provide a default inbox or equivalent list so new tasks always have a home.
- Prevent deleting a list or category from silently deleting its tasks; ask the user to choose a safe outcome or move tasks to the default list/uncategorized state.

### 6.5 Search and filtering

- Search a user’s task titles and notes with case-insensitive partial matching.
- Filter by completion state, due date, priority, list, and category.
- Sort by due date, priority, and recently created/updated.
- Make active filters visible and easy to clear.

### 6.6 Completed tasks

- Provide a completed-tasks view.
- Allow users to reopen or move a completed task to Trash.
- Preserve completion state and completion time where available.

### 6.7 Trash and recovery

- Move deleted tasks to a recoverable Trash instead of immediately removing them.
- Allow users to restore tasks or permanently delete selected tasks from Trash.
- Keep trashed tasks out of active, completed, dashboard, and search views until restored.
- Retain trashed tasks until the user restores or permanently deletes them; automatic purge is not part of version 1.

### 6.8 Preferences and responsive behavior

- Provide a profile/settings area for display name, theme preference, and sign-out.
- Support dark, light, and system theme preference.
- Use the selected dark green theme consistently in the signed-in app.
- Keep core task actions usable on mobile as well as desktop.
- Provide clear empty, loading, success, and error states.

## 7. Visual direction and motion

### Style reference

Use the supplied screenshots as visual inspiration for the composition and atmosphere:

- Near-black and deep forest-green base colors.
- Layered dark panels with subtle translucency, soft gradients, fine borders, and rounded corners.
- Emerald and mint highlights for active controls, progress, and key calls to action.
- High-contrast, clean typography and generous spacing so the dark surfaces remain readable.
- Restrained glow effects around selected panels and key visual elements.
- Product-focused layouts with dashboard previews and small data visualizations on the public landing page.

The example artwork contains team and performance concepts. Those are visual references only; version 1 remains an individual task manager and does not include team collaboration or performance analytics.

### Animation principles

- Use short, smooth transitions for navigation, opening task details, completing a task, and revealing panels.
- On the landing page, use a subtle animated product preview: gently shifting glow, progress/graph movement, or sequentially appearing interface elements.
- Keep motion secondary to reading and task actions; do not make users wait for decorative animation.
- Respect the operating system’s reduced-motion preference and provide static equivalents.
- Avoid flashing, distracting loops, and motion that causes layout shifts.

## 8. User stories

1. As a visitor, I want to understand the app from its landing page so I can decide whether to create an account.
2. As a new user, I want to register so my tasks can be saved to my own account.
3. As a returning user, I want to sign in and see my saved tasks on another device.
4. As a user, I want to quickly add a task so I can capture something before I forget it.
5. As a user, I want to add a due date and priority so I can decide what needs attention first.
6. As a user, I want to add notes and a category so a task has enough context.
7. As a user, I want to organize tasks into lists so different areas of my life stay manageable.
8. As a user, I want to search and filter tasks so I can find a specific task or focus on what is relevant.
9. As a user, I want to mark a task complete and later review it so I can track what I have finished.
10. As a user, I want to edit, reopen, or delete my tasks so the list stays accurate.
11. As a mobile user, I want the main task actions to work on a small screen so I can manage tasks away from my computer.

## 9. MVP scope

### Included in version 1

- Public landing page with product overview, feature highlights, product preview, sign-up and log-in calls to action.
- Account registration, sign-in, sign-out, and password reset.
- Private per-user task data with persistence and cross-device access.
- Task create, read, update, delete, complete, and reopen actions.
- Task title, notes, due date, priority, category, and list fields.
- Personal lists and categories, including a default inbox.
- Search, filters, sorting, active tasks, completed tasks, and recoverable Trash.
- Restore tasks from Trash and permanently delete tasks with explicit confirmation.
- Responsive desktop and mobile layouts.
- Dark green visual theme and purposeful, accessible motion.
- Basic profile/settings and useful loading, empty, error, and success states.

### Not included in version 1

- Shared lists, team workspaces, task assignment, comments, or collaboration.
- Calendar integrations or two-way calendar sync.
- Push, email, SMS, or recurring reminders and scheduled notifications.
- Recurring tasks, subtasks, dependencies, and project plans.
- AI task generation, summaries, or prioritization.
- Third-party integrations, public APIs, and automation rules.
- Billing, subscriptions, or multiple paid plans.
- Advanced reporting, productivity scoring, or team performance dashboards.
- Native desktop or mobile apps; version 1 is a responsive web application.

## 10. Success metrics

Initial targets are proposed for the MVP and should be reviewed after real usage data is available.

- **Activation:** At least 60% of newly registered users create a first task in their first session.
- **Organization adoption:** At least 30% of users who create a task use a list, category, due date, or priority within their first week.
- **Return use:** At least 25% of activated users return within seven days.
- **Task completion:** At least 40% of users who create tasks complete one or more tasks within their first week.
- **Reliability:** At least 99.5% of task save operations succeed, excluding user connectivity failures.
- **Landing page conversion:** Track the percentage of unique landing-page visitors who begin registration; set a target after establishing a baseline.
- **Usability:** Users can add and complete a task without assistance, on both desktop and mobile.

## 11. MVP acceptance criteria

- A visitor can reach the landing page and find sign-up and log-in actions.
- A new user can create an account, sign in, and reset a forgotten password.
- A user can create a task with a title, save optional task details, and see it after refreshing or signing in on another device.
- A user can edit, complete, reopen, and move a task to Trash.
- Deleting a task moves it to Trash, where it can be restored or permanently deleted.
- A user can create and manage personal lists and categories, and assign tasks to them.
- Search, filters, and sorting return only the signed-in user’s matching tasks.
- Completed tasks are available in a separate view and can be reopened.
- One user cannot read or change another user’s tasks through the application.
- The interface works at desktop and mobile widths, provides understandable error feedback, and honors reduced-motion preferences.

## 12. Assumptions and open decisions

- **Product name:** Todo NS.
- **Workspace home:** The dashboard is the default signed-in route; Inbox is a separate view.
- **Email verification:** Required before access to the signed-in workspace.
- **Search behavior:** Case-insensitive partial matching in task titles and notes.
- **Accounts:** Anyone can sign up; the app is intended for personal use in version 1.
- **Sync:** Account data is available across devices after sign-in.
- **Feature selection:** The task features listed by the user—due dates, priority, notes, categories, lists, search, filters, and completed tasks—are treated as MVP requirements.
- **Visual style:** The supplied screenshots define the dark green, glowing, layered productivity aesthetic and animated product-preview direction.
- **Notifications:** Reminders are excluded from version 1 unless added later as an explicit requirement.
- **Task recovery:** Trash retains tasks until the user restores or permanently deletes them.

## 13. Risks and mitigations

- **Scope growth:** “Complete productivity tool” can expand quickly. Keep MVP anchored to the included features and defer advanced integrations and collaboration.
- **Dark-theme readability:** Glow and translucent layers can reduce contrast. Maintain clear text contrast and readable controls throughout.
- **Animation performance/accessibility:** Heavy motion can distract or affect some users. Keep animation light, avoid layout shifts, and support reduced motion.
- **Account data safety:** Cross-device persistence requires reliable access control and recovery. Scope implementation around private per-user data and password reset.


