# Interactive Calendar Component — Architecture Plan

> Hand this file to Claude Sonnet 4.6 in VS Code and say:
> **"Build this component following the architecture below. Start with the file structure, then implement each piece in order."**

---

## Objective

Build a polished, interactive React component that looks and feels like a physical wall calendar. It must support date range selection, an integrated notes section, and be fully responsive across desktop and mobile.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React (Next.js or Vite — your call) |
| Styling | CSS Modules or Tailwind CSS |
| Animation | CSS keyframes (`@keyframes`) |
| Persistence | `localStorage` only — no backend |
| Data | Static mock data (no API calls) |

---

## File & Folder Structure

```
src/
├── components/
│   ├── CalendarApp.jsx              ← root, composes all panels
│   │
│   ├── HeroPanel/
│   │   ├── HeroPanel.jsx            ← left panel: image + month label
│   │   └── MonthImage.jsx           ← swaps hero image per month
│   │
│   ├── CalendarPanel/
│   │   ├── CalendarPanel.jsx        ← right panel: nav + grid + notes
│   │   ├── MonthNav.jsx             ← prev / next month buttons
│   │   ├── CalendarGrid.jsx         ← day cell grid + range highlight + holidays
│   │   └── DayCell.jsx              ← single day (purely presentational)
│   │
│   ├── NotesSection/
│   │   └── NotesSection.jsx         ← textarea keyed to selected range
│   │
│   └── extras/
│       ├── ThemeSwitcher.jsx        ← dark / light toggle
│       ├── PageFlipAnim.jsx         ← CSS flip on month change
│       └── HolidayMarker.jsx        ← badge on holiday DayCells
│
├── hooks/
│   ├── useCalendarState.js          ← ALL shared state + localStorage sync
│   └── useBreakpoint.js             ← returns "mobile" | "desktop"
│
├── data/
│   ├── monthImages.js               ← { 0: url, 1: url, … 11: url }
│   └── holidays.js                  ← [{ date: "YYYY-MM-DD", label: "…" }]
│
├── styles/
│   └── globals.css                  ← CSS custom properties / theme tokens
│
└── App.jsx
```

---

## State — `useCalendarState` (single source of truth)

All state lives in one custom hook and is provided to the tree via React Context. No prop drilling.

```js
const state = {
  activeMonth: { year: number, month: number },  // 0-indexed month
  selectedRange: { start: string | null, end: string | null }, // "YYYY-MM-DD"
  notes: {},       // { "YYYY-MM-DD_YYYY-MM-DD": "note text", ... }
  theme: "light"   // "light" | "dark"
}
```

### localStorage persistence

```js
// Inside useCalendarState
useEffect(() => {
  localStorage.setItem("calendar_state", JSON.stringify(state));
}, [state]);

// On init — load from storage if present
const saved = localStorage.getItem("calendar_state");
const initial = saved ? JSON.parse(saved) : defaultState;
```

---

## Component Responsibilities

### `CalendarApp.jsx`
- Wraps everything in the Context Provider
- Renders the two-column desktop layout (or stacked mobile layout)
- Applies theme class to root element

### `HeroPanel`
- Displays the hero image for `activeMonth` from `monthImages.js`
- Shows the month name + year in large typography, overlaid on or below the image
- On mobile: renders at reduced height above the calendar

### `MonthNav`
- Prev (`‹`) and Next (`›`) arrow buttons
- On click: updates `activeMonth` in state
- Triggers the `PageFlipAnim` transition

### `CalendarGrid`
- Renders a 7-column grid (Mon–Sun header row + day cells)
- For each day, computes a `status` prop and passes it to `DayCell`:
  - `"idle"` — normal day
  - `"today"` — current date
  - `"start"` — range start
  - `"end"` — range end
  - `"in-range"` — between start and end
  - `"holiday"` — matches an entry in `holidays.js`
- Days from previous/next month shown as faded overflow cells

### `DayCell` — purely presentational
- Receives `{ day, status, onClick }` — contains NO logic
- Renders visual state via CSS class derived from `status`
- Fires `onClick(dateString)` on click/tap

```jsx
// Example visual states
.day-cell.start      { background: var(--accent); border-radius: 50% 0 0 50%; }
.day-cell.end        { background: var(--accent); border-radius: 0 50% 50% 0; }
.day-cell.in-range   { background: var(--accent-light); }
.day-cell.today      { font-weight: bold; border: 2px solid var(--accent); }
.day-cell.holiday    { /* small dot or badge via ::after */ }
```

### Range Selection Logic (inside `CalendarGrid` / hook)

Three-phase click cycle:

```
Phase 1: Nothing selected
  → click any day → sets range.start, clears range.end

Phase 2: Start set, no end
  → click a day AFTER start → sets range.end
  → click a day BEFORE/same as start → resets, sets new start

Phase 3: Both set
  → any click → clears both, starts over from Phase 1
```

### `NotesSection`
- Renders a `<textarea>` for notes
- Note is keyed by `"${range.start}_${range.end}"` (or just `range.start` if no end)
- Reads and writes to the `notes` map in state
- Shows a placeholder like `"Notes for Jan 5 – Jan 12…"` based on current selection
- On mobile: appears below the calendar grid

---

## Responsive Layout

### Desktop (≥ 768px)
```
┌─────────────────────┬──────────────────────────┐
│                     │  ‹  January 2025  ›       │
│   Hero Image        │  Mo Tu We Th Fr Sa Su     │
│                     │   1  2  3  4  5  6  7     │
│   JANUARY           │   8  9 10 11 12 13 14     │
│   2025              │  15 16 17 18 19 20 21     │
│                     │  22 23 24 25 26 27 28     │
│                     │  29 30 31                 │
│   [ Notes ]         │                           │
│   _______________   │  Notes for Jan 5–12:      │
│   _______________   │  ________________________ │
└─────────────────────┴──────────────────────────┘
```

### Mobile (< 768px)
```
┌─────────────────────┐
│   Hero Image        │
│   JANUARY 2025      │
├─────────────────────┤
│  ‹  January 2025  › │
│  Mo Tu We Th Fr Sa  │
│   1  2  3  4  5  6  │
│   ...               │
├─────────────────────┤
│  Notes:             │
│  __________________ │
└─────────────────────┘
```

Use `useBreakpoint` for any JS-level branching. CSS Grid/Flexbox handles everything else:

```css
.calendar-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;   /* desktop */
}

@media (max-width: 768px) {
  .calendar-layout {
    grid-template-columns: 1fr;      /* mobile: stacked */
  }
}
```

---

## Static Mock Data

### `monthImages.js`
```js
// Use free Unsplash source URLs — no API key needed
export const monthImages = {
  0:  "https://source.unsplash.com/800x600/?winter,january",
  1:  "https://source.unsplash.com/800x600/?february,snow",
  2:  "https://source.unsplash.com/800x600/?spring,march",
  3:  "https://source.unsplash.com/800x600/?april,flowers",
  4:  "https://source.unsplash.com/800x600/?may,green",
  5:  "https://source.unsplash.com/800x600/?june,summer",
  6:  "https://source.unsplash.com/800x600/?july,sun",
  7:  "https://source.unsplash.com/800x600/?august,beach",
  8:  "https://source.unsplash.com/800x600/?september,autumn",
  9:  "https://source.unsplash.com/800x600/?october,fall",
  10: "https://source.unsplash.com/800x600/?november,fog",
  11: "https://source.unsplash.com/800x600/?december,christmas",
};
```

### `holidays.js`
```js
export const holidays = [
  { date: "2025-01-01", label: "New Year's Day" },
  { date: "2025-01-26", label: "Republic Day" },
  { date: "2025-08-15", label: "Independence Day" },
  { date: "2025-10-02", label: "Gandhi Jayanti" },
  { date: "2025-12-25", label: "Christmas" },
  // add more as needed
];
```

---

## Bonus / Creative Features

These are additive — implement core first, then layer these in.

### 1. Page Flip Animation (`PageFlipAnim`)
Trigger a CSS `rotateY` transition when `activeMonth` changes, making it feel like turning a real calendar page.

```css
@keyframes flipPage {
  0%   { transform: rotateY(0deg);    opacity: 1; }
  50%  { transform: rotateY(-90deg);  opacity: 0; }
  100% { transform: rotateY(0deg);    opacity: 1; }
}
.flip-enter { animation: flipPage 0.4s ease-in-out; }
```

### 2. Theme Switcher (`ThemeSwitcher`)
- Toggle between `"light"` and `"dark"` via a button
- Apply a `data-theme` attribute on `<html>` and define CSS variables for each:

```css
[data-theme="dark"] {
  --bg: #1a1a2e;
  --text: #e0e0e0;
  --accent: #4f8ef7;
}
```

### 3. Holiday Markers (`HolidayMarker`)
- In `DayCell`, check if `date` matches any entry in `holidays.js`
- Render a small colored dot via CSS `::after` pseudo-element
- Show the holiday label in a tooltip on hover

### 4. Spiral Binding Detail (pure CSS)
Add a row of circles at the top of the calendar card to mimic a physical wall calendar's spiral binding — a small but memorable visual touch.

```css
.binding {
  display: flex;
  justify-content: space-evenly;
  padding: 6px 20px;
}
.binding-ring {
  width: 14px; height: 14px;
  border: 3px solid var(--ring-color);
  border-radius: 50%;
}
```

---

## Build Order (recommended)

1. `useCalendarState` hook + Context setup
2. `CalendarGrid` + `DayCell` (core calendar logic + range selection)
3. `HeroPanel` + `MonthImage` (visual polish)
4. `NotesSection` (textarea + localStorage)
5. `MonthNav` + `useBreakpoint` (navigation + responsive)
6. CSS polish: wall calendar aesthetic, range highlight, today indicator
7. Bonus: `PageFlipAnim` → `ThemeSwitcher` → `HolidayMarker` → spiral binding

---

## CSS Design Tokens (suggested)

```css
:root {
  --bg-card:         #ffffff;
  --bg-page:         #f0ece4;      /* aged paper feel */
  --text-primary:    #1a1a1a;
  --text-muted:      #888888;
  --accent:          #1a73e8;      /* range start/end */
  --accent-light:    #d2e3fc;      /* in-range fill */
  --today-border:    #e53935;
  --holiday-dot:     #f4b400;
  --ring-color:      #c0c0c0;      /* spiral binding */
  --shadow:          0 4px 24px rgba(0,0,0,0.10);
  --radius:          12px;
}
```

---

## Evaluation Checklist

Before submitting, verify:

- [ ] Wall calendar aesthetic with hero image visible
- [ ] Click one day → start selected (highlighted)
- [ ] Click second day → full range highlighted (start, in-range, end)
- [ ] Click again → range resets
- [ ] Notes textarea saves and reloads per range (localStorage)
- [ ] Prev/Next navigation changes month and updates hero image
- [ ] Desktop: two-column side-by-side layout
- [ ] Mobile: stacked single-column layout, all features usable by touch
- [ ] Today's date visually distinct
- [ ] No backend, no API calls
