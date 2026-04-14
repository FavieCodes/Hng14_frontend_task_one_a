# ✅ Todo Task Card — Stage 1a

An interactive, stateful Todo Card component built for HNG 14 Internship Stage 1a. Extends Stage 0 with editing mode, status transitions, priority indicators, expand/collapse, and granular overdue time tracking.

## 📋 Live Demo

[View Live Demo](https://hng14-frontend-task-zero.vercel.app/)

---

## 🆕 What Changed from Stage 0

### New Features
- **Edit mode** — full form with title, description, priority, and due date inputs; save updates the card, cancel restores previous values
- **Status control** — dropdown lets users set Pending / In Progress / Done; stays synced with the checkbox in both directions
- **Priority indicator** — colored left-border accent on the card updates dynamically per priority level (High / Medium / Low)
- **Expand / collapse** — long descriptions collapse by default; a toggle button reveals the full text with smooth animation
- **Overdue indicator** — pulsing badge appears when the task is past its due date
- **Granular time display** — now shows minutes, hours, or days (e.g. "Due in 45 minutes", "Overdue by 2 hours"); updates every 30 seconds
- **Done state** — time updates stop, "Completed" is displayed; title gets strikethrough and card mutes

### New `data-testid` Attributes
| Test ID | Element |
|---|---|
| `test-todo-edit-form` | Edit mode container |
| `test-todo-edit-title-input` | Title input |
| `test-todo-edit-description-input` | Description textarea |
| `test-todo-edit-priority-select` | Priority select |
| `test-todo-edit-due-date-input` | Due date input |
| `test-todo-save-button` | Save button |
| `test-todo-cancel-button` | Cancel button |
| `test-todo-status-control` | Status dropdown |
| `test-todo-priority-indicator` | Priority left-border accent |
| `test-todo-expand-toggle` | Expand/collapse button |
| `test-todo-collapsible-section` | Collapsible description container |
| `test-todo-overdue-indicator` | Overdue badge |

All Stage 0 test IDs remain unchanged.

---

## 🎨 Design Decisions

- **Central state object + render()** — a single `state` object drives all DOM updates; every handler updates state then calls `render()`. This keeps sync logic simple and predictable.
- **Left-border priority indicator** — chosen over colored dots or background fills because it works at any card width without introducing layout shift.
- **`max-height` CSS transition for collapse** — avoids JS height calculations; silky-smooth with a cubic-bezier curve.
- **`datetime-local` for due date editing** — native browser input; no external library needed.
- **Focus management** — edit form moves focus to the title input on open, returns focus to the Edit button on save/cancel.
- **DM Sans + DM Mono** — DM Sans for readability, DM Mono for status/priority/time badges to give them a data-label feel.

---

## ♿ Accessibility Notes

- Edit form fields all have `<label for="...">` associations
- Status dropdown has `aria-label`
- Expand toggle uses `aria-expanded` and `aria-controls` with a matching `id` on the collapsible section
- Time remaining wrapper uses `aria-live="polite"` for screen-reader announcements
- Overdue indicator uses `role="alert"` + `aria-live="assertive"`
- Focus trap in edit mode keeps Tab cycling within the form (bonus)
- Focus returns to Edit button when form closes
- Keyboard tab order: checkbox → status control → expand toggle → edit → delete; in edit mode: title → description → priority → due date → save → cancel

---

## ⚠️ Known Limitations

- Tags are not editable in edit mode (static for now; could be added in Stage 2)
- Delete action shows a `confirm()` dialog — no undo; card is removed from DOM only (no persistence)
- `datetime-local` input appearance varies across browsers; no custom styling applied
- No transition animation on card removal in Firefox (CSS `opacity`+`transform` still runs, just no repaint guarantee)

---

## 🛠️ Tech Stack

- HTML5 (Semantic)
- CSS3 (Custom Properties, Flexbox, Grid, CSS transitions)
- Vanilla JavaScript (No frameworks, no dependencies)

---

## 📁 Project Structure

```
todo-card-stage1a/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

---

## 🚀 Setup

```bash
git clone https://github.com/FavieCodes/Hng14_frontend_task_zero
cd Hng14_frontend_task_zero
# Open index.html in any modern browser — no build step needed
```

---

## 📱 Responsive Breakpoints

| Device | Width | Notes |
|---|---|---|
| Mobile | ≤ 640px | Stacked layout, full-width buttons, edit fields single column |
| Tablet | 641–1024px | Max-width 480px, adjusted padding |
| Desktop | ≥ 1025px | Max-width 500px, hover lift effect |

---

## 🧪 Manual Test Checklist

| Test | Expected |
|---|---|
| Click Edit | Form appears with current values pre-filled |
| Edit + Save | Card updates to new values |
| Edit + Cancel | Card restores original values |
| Checkbox checked | Status → Done, strikethrough, time → "Completed" |
| Status dropdown → Done | Checkbox checks, same visual changes |
| Status dropdown → In Progress | Badge + indicator update |
| Priority changed in edit | Left border and badge update |
| Long description | Collapsed by default; toggle reveals full text |
| Past due date | Overdue badge appears, time shows "Overdue by X" |
| Keyboard Tab | Cycles in correct order through all controls |

---

## 👨‍💻 Author

[Imo Emmanuel Udoh](https://github.com/FavieCodes)  
Built for HNG 14 Internship — [hng.tech/internship](https://hng.tech/internship)