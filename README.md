# Testable Todo Item Card — Stage 1

A highly accessible, responsive, and automated-test-ready Todo Card component. Built with a modern dark-mode aesthetic using semantic HTML, pure CSS, and vanilla JavaScript.

---

## What Changed from Stage 0

| Feature | Stage 0 | Stage 1 |
|---|---|---|
| Edit mode | `prompt()` dialogs | Full in-card edit form |
| Status | Display-only badge | Interactive dropdown (Pending / In Progress / Done) |
| Priority | Badge only | Badge + left-border accent color indicator |
| Description | Always fully visible | Collapsible if > 200 chars |
| Overdue indicator | Red text only on time label | Dedicated pulsing badge + red time text |
| Time granularity | Hours / days | Minutes, hours, days with compound labels |
| Time update interval | 60 seconds | 30 seconds |
| Done state | Time keeps updating | Time stops; shows "Completed" |
| Focus management | None | Edit form traps focus; returns to Edit button on close |
| Status sync | Checkbox only | Checkbox ↔ Dropdown ↔ Badge all in sync |

---

## Features

- ✨ **Modern Aesthetic** — Slate dark-mode, gradient title, smooth transitions, and vibrant priority accent borders.
- ♿ **Accessible (a11y)** — Semantic `<article>`, `<time>`, `<form>`, proper `<label for="">` bindings, `aria-expanded`, `aria-controls`, `aria-live="polite"`, `role="status"`, keyboard focus trap in edit mode, visible focus rings.
- 📱 **Fully Responsive** — 320px → 1024px+ handled via Flexbox/Grid. Edit form stacks vertically on mobile.
- 🧪 **Automation Ready** — All Stage 0 test IDs preserved; all new Stage 1 test IDs implemented.
- ⏱️ **Smart Time Logic** — Granular relative time (minutes, hours, days), updates every 30s, freezes with "Completed" label when Done.

---

## All Test IDs

### Stage 0 (preserved)

| TestID | Element | Purpose |
|---|---|---|
| `test-todo-card` | `<article>` | Root card container |
| `test-todo-title` | `<h2>` | Task title |
| `test-todo-description` | `<p>` | Task description |
| `test-todo-priority` | `<span>` | Priority badge (High / Medium / Low) |
| `test-todo-status` | `<span>` | Status badge (Pending / In Progress / Done) |
| `test-todo-due-date` | `<time>` | Formatted due date |
| `test-todo-time-remaining` | `<span>` | Dynamic relative time label |
| `test-todo-complete-toggle` | `<input type="checkbox">` | Completion checkbox |
| `test-todo-tags` | `<ul>` | Tags container |
| `test-todo-tag-work` | `<li>` | Work tag |
| `test-todo-tag-urgent` | `<li>` | Urgent tag |
| `test-todo-edit-button` | `<button>` | Opens edit mode |
| `test-todo-delete-button` | `<button>` | Deletes the card |

### Stage 1 (new)

| TestID | Element | Purpose |
|---|---|---|
| `test-todo-edit-form` | `<form>` | Edit mode form container |
| `test-todo-edit-title-input` | `<input>` | Title field in edit mode |
| `test-todo-edit-description-input` | `<textarea>` | Description field in edit mode |
| `test-todo-edit-priority-select` | `<select>` | Priority selector in edit mode |
| `test-todo-edit-due-date-input` | `<input type="datetime-local">` | Due date input in edit mode |
| `test-todo-save-button` | `<button>` | Saves edits |
| `test-todo-cancel-button` | `<button>` | Cancels edits and restores previous values |
| `test-todo-status-control` | `<select>` | Live status dropdown (Pending / In Progress / Done) |
| `test-todo-priority-indicator` | `<div>` | Colored left-border priority indicator |
| `test-todo-expand-toggle` | `<button>` | Expand / collapse toggle for long descriptions |
| `test-todo-collapsible-section` | `<div>` | Collapsible description wrapper |
| `test-todo-overdue-indicator` | `<div>` | Pulsing "Overdue" badge (hidden when not overdue) |

---

## Design Decisions

### Priority Indicator
Implemented as a 4px left-border strip (`position: absolute`) inside the card, changing color between green (Low), yellow (Medium), and red (High). The card also gets a matching `data-priority` attribute for CSS scoping.

### Status Sync
Three elements are kept in sync at all times:
1. **Checkbox** — native boolean toggler
2. **Status dropdown** — `<select>` for keyboard and mouse access
3. **Status badge** — visual `<span>` with ARIA label

All three call `applyStatus()` which is the single source of truth.

### Expand / Collapse
- Descriptions ≤ 200 characters: toggle button hidden, content fully visible.
- Descriptions > 200 characters: collapsed by default with CSS `max-height` + mask fade, expanded on click. Button uses `aria-expanded` + `aria-controls` pointing to the collapsible section's `id`.

### Edit Mode
- Opens in-place (removes view mode, shows form).
- Snapshot of previous values taken on open; restored on Cancel.
- Focus moves to title input on open, returns to Edit button on close.
- Escape key closes the form without saving.
- Tab key trapped inside the form while open.

### Time Updates
- Updates every **30 seconds** via `setInterval`.
- Granular format: `"Due in 45 minutes"`, `"Due in 3 hours"`, `"Due in 2 days"`, `"Overdue by 1 hour"`.
- When status is **Done**, the interval still runs but `formatTimeRemaining()` short-circuits to `"Completed"`. The interval is cleared on card delete.

---

## Accessibility Notes

- All form inputs have explicit `<label for="">` bindings — IDs are unique per card (generated with a random suffix).
- Expand toggle uses `aria-expanded="true/false"` and `aria-controls="[id]"` pointing to the collapsible section.
- Overdue indicator uses `role="status"` and `aria-live="polite"`.
- Time remaining span uses `aria-live="polite"` — updates announced gracefully.
- Focus trapped inside edit form (Tab / Shift+Tab loop). Escape exits without saving.
- Status dropdown has accessible name via `<label>` linked with `for`.
- All interactive buttons have `aria-label` attributes describing their action.

**Keyboard Tab order (view mode):**
1. Checkbox
2. Status control (dropdown)
3. Expand toggle (if visible)
4. Edit button
5. Delete button

**Keyboard Tab order (edit mode):**
1. Title input
2. Description textarea
3. Priority select
4. Due date input
5. Save button
6. Cancel button

---

## Known Limitations

- The **Add Task** flow still uses `prompt()` for quick entry, and does not open an edit form. A future stage could replace this with a dedicated modal or inline form.
- Tags are not editable in Stage 1.
- Due date field uses `<input type="datetime-local">` which has inconsistent styling across browsers (especially Safari). A custom date picker could improve this.
- Collapse uses `max-height` animation which may stutter for extremely long descriptions (> ~5000 chars).

---

## How to Use

Open `index.html` directly in any modern browser. No build step, compilation, or dependencies required.
