# Todo NS — UI/UX Design Brief

**Status:** Initial draft  
**Product:** Todo NS  
**Related documents:** [PRD.md](PRD.md), [TRD.md](TRD.md), [APP_FLOW.md](APP_FLOW.md)  
**Last updated:** 9 December 2026

## 1. Design goal

Create a polished productivity application that feels focused, capable, and visually memorable. Its dashboard should make personal work and progress easy to understand at a glance, while everyday actions—especially adding and completing tasks—remain fast and clear.

The visual direction comes from the user-provided reference screenshots: a deep green and near-black environment with luminous emerald accents, layered glass-like panels, delicate borders, and animated visual elements. Adapt the atmosphere and motion to a personal todo app. Do not copy the reference’s team-management, finance, or performance-monitoring content.

## 2. Audience and experience principles

The product is for individual users managing work, study, and personal tasks. The experience should:

- Make the next useful action easy to spot.
- Balance an expressive dashboard with clear task lists and familiar controls.
- Use progress visuals to encourage reflection, never to shame users for unfinished tasks.
- Give every animated or decorative surface a clear purpose and keep all controls usable during motion.
- Preserve the user’s work and clearly communicate save status.
- Work consistently across desktop, tablet, and mobile.

## 3. Design style

### Direction

**Premium dark productivity interface with a luminous emerald system.** Use near-black and forest-green surfaces, subtle gradients, restrained translucency, fine green-tinted borders, and soft light blooms. The app should feel sophisticated and calm, with energy concentrated in the accent color and motion.

### Visual balance

- Keep the task content highly legible and visually dominant in task views.
- Use larger charts and progress panels in the dashboard, while leaving enough room for a useful “next tasks” area.
- Use glass effects selectively on elevated dashboard panels, navigation overlays, and dialogs; do not place every text surface on a translucent background.
- Keep glow behind or around components, never underneath body text where it reduces contrast.
- Use a consistent spacing rhythm and generous card padding.

## 4. Color palette

Use semantic tokens so dark and light themes share the same component logic. The hex values below are initial design tokens and can be tuned during implementation for contrast and visual consistency.

### Dark theme (default)

| Token | Suggested value | Use |
|---|---|---|
| `background` | `#06110D` | Main app canvas |
| `surface` | `#0A1A14` | Sidebar and base cards |
| `surface-raised` | `#10241B` | Raised cards, menus, drawers |
| `surface-glass` | `rgba(16, 43, 31, 0.76)` | Select glass panels, overlays |
| `border-subtle` | `#1B3A2C` | Card outlines and dividers |
| `text-primary` | `#F1F7F3` | Main text and headings |
| `text-secondary` | `#A8BDB1` | Supporting copy and metadata |
| `text-muted` | `#71897B` | Low-emphasis labels; maintain readable contrast |
| `accent` | `#19E68C` | Primary actions, active states, key chart series |
| `accent-soft` | `#78F2B7` | Secondary highlights, focus rings, chart comparison |
| `accent-deep` | `#087A4B` | Pressed/active accent surface |
| `warning` | `#F2B84B` | Due soon and attention states |
| `danger` | `#F27676` | Destructive actions and overdue error emphasis |
| `info` | `#79B8FF` | Informational states and supporting chart series |

### Light theme

| Token | Suggested value | Use |
|---|---|---|
| `background` | `#F4F8F5` | Main app canvas |
| `surface` | `#FFFFFF` | Cards and navigation |
| `surface-raised` | `#F7FBF8` | Raised panels and menus |
| `surface-glass` | `rgba(255, 255, 255, 0.82)` | Select panels and overlays |
| `border-subtle` | `#DCE9E0` | Card outlines and dividers |
| `text-primary` | `#14251B` | Main text and headings |
| `text-secondary` | `#536B5C` | Supporting copy and metadata |
| `text-muted` | `#73877B` | Low-emphasis labels |
| `accent` | `#078A52` | Primary actions and chart emphasis |
| `accent-soft` | `#24B973` | Secondary highlights |
| `accent-deep` | `#05683E` | Pressed/active accent surface |
| `warning` | `#A96300` | Due soon states |
| `danger` | `#B83B45` | Destructive actions and overdue states |
| `info` | `#1769AA` | Informational states |

### Color rules

- Default to dark theme for first-time visitors in the app; provide a visible theme setting with **Dark**, **Light**, and **System** options.
- Keep the dark theme as the public landing page’s main visual expression. The landing page may follow the saved user theme only when the user is signed in.
- Use accent green consistently for primary actions, selected navigation, progress, and positive activity; do not use it for every decoration.
- Never communicate priority, completion, or errors through color alone. Add labels, icons, or shape changes.
- Tune text and control contrast during implementation, especially on glass surfaces and muted text.

## 5. Typography

- Use a clean sans-serif UI family such as **Inter** or the platform sans-serif stack, with a geometric but readable character.
- Use a display face from the same family or a compatible geometric sans for large landing-page headlines and dashboard totals.
- Use medium/semibold weights for page titles, card headings, task titles, and primary actions; regular weights for notes and supporting copy.
- Use tabular numerals for dashboard metrics, dates, and chart labels so values align cleanly.
- Keep body copy comfortable to scan: approximately 15–16 px on desktop, with mobile sizing adjusted for readability.
- Use short labels and sentence case. Reserve all-caps for small decorative labels only.
- Set a clear type scale: display/hero, page title, section title, card title, body, metadata, and micro-label.

## 6. Layout and navigation

### Desktop workspace

- Use a full-height application shell with a fixed or collapsible left sidebar and a scrollable main content area.
- Sidebar width target: about 240–272 px expanded; compact mode may reduce to icon navigation with accessible names.
- Main content uses a centered max-width container around 1440 px, with flexible gutters.
- Use a 12-column grid for the dashboard; cards align to a consistent grid and share radius, border, and padding tokens.
- Maintain a clear hierarchy: page title and period/context first, dashboard overview second, task actions and lists next.
- Keep a persistent **Add task** action visible in the dashboard/task workspace.

### Mobile and tablet

- At tablet widths, collapse the sidebar to icons or a drawer and reduce dashboard columns.
- At phone widths, use a compact top bar and navigation drawer or bottom navigation for primary destinations.
- Reflow charts and cards into a single column; prioritize a compact summary, the next tasks, and the primary add action.
- Ensure task rows and controls have comfortable touch targets and do not rely on hover.
- Forms and task details use full-screen sheets or pages when a dialog would feel cramped.

### Spacing and surfaces

- Use a base spacing unit of 4 px and build common gaps around 8, 12, 16, 24, 32, and 48 px.
- Cards use consistent corner radii (roughly 16–22 px for major panels and 10–14 px for compact controls).
- Use subtle outlines and layered shadows rather than heavy drop shadows.
- Separate groups using spacing and surface changes before adding extra dividers.

## 7. Dashboard design direction

The signed-in dashboard should feel visual and informative, as requested, while retaining useful task control.

### Suggested dashboard hierarchy

1. **Greeting and date/context:** Friendly heading, current date or selected time period, and a concise progress line.
2. **Overview cards:** Tasks due today, active tasks, completed this week, and overdue tasks (only when nonzero). Use readable numerals and small supporting labels.
3. **Weekly activity chart:** A compact line or bar chart showing task completions across the week. Use one bright emerald series with restrained secondary context.
4. **Task distribution panel:** A simple chart showing tasks by priority, list, or category. Avoid presenting more than one breakdown at a time on small screens.
5. **Next tasks / today’s tasks:** A practical task list with completion controls, due date, priority, and quick edit.
6. **Progress panel:** A small weekly completion goal or completion summary, presented as optional encouragement rather than a score or streak penalty.

### Chart and data rules

- Every chart has a clear title, period, labels, and accessible text summary.
- Provide empty states when there is not enough user activity to form a meaningful chart; explain what data the view will show after tasks are completed.
- Use mock/demo data only on the public landing preview and clearly treat it as illustrative; signed-in charts must use the signed-in user’s own task data.
- Do not show team comparisons, financial graphs, or unsupported productivity claims.
- Keep chart animation short and tied to view entry or data updates; never continuously animate values in a way that distracts from tasks.

## 8. Component style

### Buttons

- **Primary:** Filled emerald button with high-contrast text, rounded corners, and a restrained glow or gradient edge. Use for one main action per section, such as **Add task** or **Create account**.
- **Secondary:** Transparent or raised surface with a fine border; use for supporting actions.
- **Tertiary/ghost:** Minimal text/icon treatment for low-emphasis controls.
- **Destructive:** Danger color and explicit wording; use confirmation for irreversible deletion.
- Provide hover, focus-visible, pressed, disabled, and loading states. Motion should be brief and not shift surrounding layout.

### Cards and panels

- Dashboard cards use layered dark/light surfaces, fine tinted outlines, and modest corner radii.
- Use subtle background gradients or localized emerald bloom for hero/featured cards; keep most cards quiet.
- Metric cards emphasize the value, then label, then context.
- Glass effects are limited to key panels and overlays; preserve opaque fallbacks for legibility.

### Task rows

- Show title, due date where present, priority indicator with a text label or accessible description, and category/list metadata where useful.
- Keep the completion control clearly separate from opening the task.
- Hover/focus reveals secondary row actions on desktop; on touch, provide an explicit overflow menu.
- Completed tasks use a clear completed state and remain legible in the completed view.

### Forms and dialogs

- Use visible labels, concise helper text, inline validation, and clear required/optional signals.
- Dialogs have a clear title, action hierarchy, and keyboard focus behavior.
- Destructive dialogs state the consequence plainly and make **Cancel** easy to find.

### Inputs, filters, and navigation

- Inputs use raised surfaces, fine borders, visible focus rings, and clear error states.
- Search should be easy to reach from the dashboard/task views.
- Filter chips use a quiet surface, readable label, and explicit remove control.
- Active navigation uses a tinted emerald surface or slim indicator, not glow alone.

## 9. Motion and animation

The user requested more noticeable animation both throughout the app and on the landing page. Motion should be a consistent visual feature, with clear timing and purpose.

### Motion language

- Use smooth easing, gentle spring-like movement for card reveals, and controlled opacity/position transitions.
- Landing page: animate the product preview with sequential card reveals, flowing emerald highlights, a gently moving graph, and soft background light movement. Avoid rapid infinite loops.
- Dashboard entry: overview cards can reveal in a short stagger; charts can draw or fade into place once when loaded.
- Task completion: use a satisfying check animation and a brief row transition, with an undo action available where feasible.
- Task detail/dialog: use a short fade-and-rise or slide transition, with a clear focus handoff.
- Navigation: use a short active-state transition and page-content crossfade/slide only when it does not impede orientation.
- Buttons and cards: use gentle hover lift, focus glow, or border change; do not move controls enough to cause misclicks.
- Loading: use lightweight skeleton shimmer sparingly; prefer a stable skeleton for reduced motion.

### Motion limits and accessibility

- No animation may delay a task save, route transition, or control response.
- Avoid layout shifts, flashing, rapid pulsing, and continuous motion near task content.
- Honor `prefers-reduced-motion`: replace movement with static states or brief opacity changes.
- Make motion preferences available in settings via **System**, **Reduced**, and **Full** only if the implementation can support them consistently; otherwise follow the system setting.
- Respect contrast and focus visibility while cards animate.

## 10. Landing page direction

- Use a high-impact dark green hero with the app name, a concise benefit statement, a prominent **Get started** button, and a secondary **Log in** link.
- Pair the hero with an animated dashboard preview that clearly shows personal tasks, due dates, task completion, and progress charts.
- Follow with concise feature sections for task capture, organization, priorities/due dates, search, and progress.
- Include a final sign-up call to action and simple footer links.
- Do not include pricing tables, testimonials, or performance claims unless supplied and approved later.
- Keep the page responsive and fast; the animation must have a static fallback and not block signup.

## 11. Overall UX and interaction principles

- One clear primary action per screen area.
- Keep add/complete actions fast and predictable.
- Provide immediate feedback for saves, completion, filters, and errors.
- Do not confuse empty data with a failed request.
- Keep destructive outcomes explicit and recoverable where feasible.
- Preserve entered data after recoverable network errors.
- Use plain language, short labels, and familiar task patterns.
- Use animation to orient, reward, and add polish; keep it subordinate to content and task completion.
- Ensure keyboard users can reach every action and assistive technology receives meaningful status announcements.

## 12. Inspiration references

- **Primary visual reference:** User-provided screenshots of a Dribbble productivity platform concept. Use its dark forest-green palette, luminous emerald accents, glass-like panels, high-end dashboard composition, and animated preview as inspiration.
- **Adaptation:** Replace team/member and finance/performance content with personal tasks, lists, due dates, completion activity, and user-owned progress.
- **Source files:** `Screenshot 2026-12-08 192508.png` and `Screenshot 2026-12-08 192532.png` supplied in the conversation.

## 13. Design acceptance checklist

- Dark theme is the default and a light theme can be selected.
- Dashboard contains large, legible progress visuals and a useful task area.
- Primary task actions remain easy to find at desktop and mobile widths.
- The visual system uses semantic color tokens, readable typography, consistent surfaces, and clear active/focus/error states.
- Animation is noticeable across the landing page and app but never blocks interaction or causes layout shift.
- Reduced-motion settings produce a complete, understandable experience.
- Charts represent the user’s own data and include labels/empty states.
- The signed-in product feels personal; no team or financial dashboard content is added.


