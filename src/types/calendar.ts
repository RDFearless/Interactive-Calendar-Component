// ── Calendar Shared Types ─────────────────────────────────────────────────

export type Theme = "light" | "dark";

export type DayStatus =
  | "idle"
  | "today"
  | "start"
  | "end"
  | "in-range"
  | "holiday";

export interface ActiveMonth {
  year: number;
  month: number; // 0-indexed (0 = January)
}

export interface DateRange {
  start: string | null; // "YYYY-MM-DD"
  end: string | null;   // "YYYY-MM-DD"
}

export interface Holiday {
  date: string; // "YYYY-MM-DD"
  label: string;
}

export interface NotesMap {
  [rangeKey: string]: string; // "YYYY-MM-DD_YYYY-MM-DD" → note text
}

export interface CalendarState {
  activeMonth: ActiveMonth;
  selectedRange: DateRange;
  notes: NotesMap;
  theme: Theme;
  isFlipping: boolean;   // true while page-flip animation is playing
  flipDirection: "next" | "prev"; // which direction the flip goes
}

// ── Action types for state reducer ───────────────────────────────────────

export type CalendarAction =
  | { type: "PREV_MONTH" }
  | { type: "NEXT_MONTH" }
  | { type: "SELECT_DATE"; payload: string } // "YYYY-MM-DD"
  | { type: "SET_NOTE"; payload: { key: string; text: string } }
  | { type: "TOGGLE_THEME" }
  | { type: "SET_FLIPPING"; payload: { isFlipping: boolean; direction: "next" | "prev" } };

// ── Context value shape ───────────────────────────────────────────────────

export interface CalendarContextValue {
  state: CalendarState;
  dispatch: React.Dispatch<CalendarAction>;
}

// ── DayCell prop interface ────────────────────────────────────────────────

export interface DayCellProps {
  day: number;
  dateString: string;  // "YYYY-MM-DD"
  status: DayStatus;
  isOverflow: boolean; // day from prev/next month
  isHoliday: boolean;
  holidayLabel: string;
  onClick: (dateString: string) => void;
}
