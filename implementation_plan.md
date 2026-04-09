# Interactive Calendar Component — Folder Structure Plan

> Adapted from [CALENDAR_ARCHITECTURE.md](file:///c:/Web_Tech_Project/Interactive-Calendar-Component/CALENDAR_ARCHITECTURE.md) for **React + TypeScript + Tailwind CSS + CSS Animations**.

---

## Existing Project Foundation

The project is already scaffolded with **Vite + React + TypeScript**. Tailwind CSS still needs to be installed.

---

## Proposed Folder Structure

```
src/
├── App.tsx                            ← Root app, renders CalendarApp
├── main.tsx                           ← Entry point (already exists)
├── index.css                          ← Tailwind directives + CSS custom properties + theme tokens + keyframe animations
│
├── types/
│   └── calendar.ts                    ← Shared TypeScript interfaces & types
│                                         (CalendarState, DateRange, DayStatus, Theme, Holiday, etc.)
│
├── context/
│   └── CalendarContext.tsx             ← React Context + Provider wrapping useCalendarState
│
├── hooks/
│   ├── useCalendarState.ts            ← ALL shared state + localStorage sync (single source of truth)
│   └── useBreakpoint.ts               ← Returns "mobile" | "desktop" based on viewport width
│
├── data/
│   ├── monthImages.ts                 ← { 0: url, 1: url, … 11: url } — Unsplash/static images per month
│   └── holidays.ts                    ← Holiday[] — static list of { date, label } entries
│
├── components/
│   ├── CalendarApp/
│   │   └── CalendarApp.tsx            ← Root layout: wraps Provider, two-column desktop / stacked mobile
│   │
│   ├── HeroPanel/
│   │   ├── HeroPanel.tsx              ← Left panel: hero image + month/year label overlay
│   │   └── MonthImage.tsx             ← Swaps hero image per activeMonth (with fade/transition)
│   │
│   ├── CalendarPanel/
│   │   ├── CalendarPanel.tsx          ← Right panel: composes MonthNav + CalendarGrid + NotesSection
│   │   ├── MonthNav.tsx               ← ‹ Prev / Next › buttons, triggers page-flip animation
│   │   ├── CalendarGrid.tsx           ← 7-column grid, computes day statuses, renders DayCells
│   │   └── DayCell.tsx                ← Purely presentational: { day, status, isHoliday, onClick }
│   │
│   ├── NotesSection/
│   │   └── NotesSection.tsx           ← Textarea keyed to selected date range, localStorage-backed
│   │
│   └── extras/
│       ├── ThemeSwitcher.tsx           ← Dark / Light toggle button (persisted in state)
│       ├── PageFlipAnim.tsx            ← Wrapper that applies CSS rotateY flip on month change
│       ├── HolidayMarker.tsx           ← Dot badge + tooltip for holiday DayCells
│       └── SpiralBinding.tsx           ← Row of CSS circles mimicking physical calendar binding
│
└── assets/                             ← (already exists) Static assets — fonts, fallback images, icons
```

---

## Key Decisions & Notes

### TypeScript Adaptation
The architecture doc uses `.jsx` / `.js`. Since this is a TypeScript project, **all files use `.tsx` / `.ts`**. A dedicated `types/calendar.ts` file centralizes all shared interfaces.

### Tailwind CSS
- Tailwind will be installed and configured with the Vite plugin.
- Component styling will primarily use **Tailwind utility classes** inline.
- `index.css` will contain:
  - `@tailwind base; @components; @utilities;` directives
  - CSS custom properties (design tokens from the architecture doc)
  - `@keyframes` animations (page flip, fade, range highlight pulse)
  - Theme variants via `[data-theme="dark"]` selectors

### CSS Animations
All animations use pure CSS `@keyframes` — no JS animation libraries:
- **Page flip** (`rotateY`) on month navigation
- **Fade transitions** on hero image swap
- **Subtle pulse/scale** on day cell hover
- **Range highlight** slide-in effect

### Context vs Props
Following the architecture doc: all state lives in `useCalendarState` and is distributed via `CalendarContext`. **No prop drilling.**

### `SpiralBinding.tsx` (new)
Added as a dedicated component (the architecture doc describes it as pure CSS, but a component encapsulates the markup + styling cleanly).

---

## Files to Install / Configure

Before coding begins, these setup steps are needed:

| Step | What |
|------|------|
| 1 | Install Tailwind CSS v4 (`npm install tailwindcss @tailwindcss/vite`) |
| 2 | Configure Vite plugin for Tailwind in `vite.config.ts` |
| 3 | Add Tailwind import to `index.css` (`@import "tailwindcss"`) |
| 4 | Add Google Font (e.g. Inter or Outfit) via `index.html` or CSS `@import` |

---

## Build Order (from architecture doc, adapted)

1. **Types** — `types/calendar.ts`
2. **State** — `useCalendarState.ts` + `CalendarContext.tsx`
3. **Grid** — `CalendarGrid.tsx` + `DayCell.tsx` (core logic + range selection)
4. **Hero** — `HeroPanel.tsx` + `MonthImage.tsx` (visual polish)
5. **Notes** — `NotesSection.tsx` (textarea + localStorage)
6. **Nav** — `MonthNav.tsx` + `useBreakpoint.ts` (navigation + responsive)
7. **Layout** — `CalendarApp.tsx` + `CalendarPanel.tsx` (compose everything)
8. **Polish** — `index.css` tokens, range highlights, today indicator
9. **Extras** — `PageFlipAnim` → `ThemeSwitcher` → `HolidayMarker` → `SpiralBinding`

---

## Open Questions

> [!IMPORTANT]
> **Tailwind CSS Version** — The project doesn't have Tailwind installed yet. I'll use **Tailwind CSS v4** (latest, uses the Vite plugin). Let me know if you prefer v3 instead.

> [!NOTE]
> **Month Images** — The architecture doc uses `source.unsplash.com` URLs which are deprecated. I can either use static placeholder images, generate images with AI, or use a working image source like `picsum.photos`. What's your preference?
