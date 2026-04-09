import { useReducer, useEffect } from "react";
import type { CalendarState, CalendarAction, ActiveMonth } from "../types/calendar";

// ── Helpers ───────────────────────────────────────────────────────────────

function prevMonth(am: ActiveMonth): ActiveMonth {
  if (am.month === 0) return { year: am.year - 1, month: 11 };
  return { year: am.year, month: am.month - 1 };
}

function nextMonth(am: ActiveMonth): ActiveMonth {
  if (am.month === 11) return { year: am.year + 1, month: 0 };
  return { year: am.year, month: am.month + 1 };
}

/**
 * Range selection — three-phase click cycle:
 * Phase 1: nothing → click → set start
 * Phase 2: start set → click after start → set end | click before/same → reset start
 * Phase 3: both set → click → clear both
 */
function selectDate(
  prev: CalendarState,
  date: string
): Pick<CalendarState, "selectedRange"> {
  const { start, end } = prev.selectedRange;

  // Phase 3: both set → reset
  if (start && end) {
    return { selectedRange: { start: date, end: null } };
  }

  // Phase 1: nothing selected
  if (!start) {
    return { selectedRange: { start: date, end: null } };
  }

  // Phase 2: start set, no end
  if (date > start) {
    return { selectedRange: { start, end: date } };
  }
  if (date < start) {
    return { selectedRange: { start: date, end: null } };
  }
  // same day → clear
  return { selectedRange: { start: null, end: null } };
}

// ── Default State ─────────────────────────────────────────────────────────

function getDefaultState(): CalendarState {
  const now = new Date();
  return {
    activeMonth: { year: now.getFullYear(), month: now.getMonth() },
    selectedRange: { start: null, end: null },
    notes: {},
    theme: "light",
    isFlipping: false,
    flipDirection: "next",
  };
}

// ── Reducer ───────────────────────────────────────────────────────────────

function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case "PREV_MONTH":
      return { ...state, activeMonth: prevMonth(state.activeMonth), selectedRange: { start: null, end: null } };

    case "NEXT_MONTH":
      return { ...state, activeMonth: nextMonth(state.activeMonth), selectedRange: { start: null, end: null } };

    case "SELECT_DATE":
      return { ...state, ...selectDate(state, action.payload) };

    case "SET_NOTE":
      return {
        ...state,
        notes: { ...state.notes, [action.payload.key]: action.payload.text },
      };

    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "light" ? "dark" : "light" };

    case "SET_FLIPPING":
      return {
        ...state,
        isFlipping: action.payload.isFlipping,
        flipDirection: action.payload.direction,
      };

    default:
      return state;
  }
}

// ── Persistence Helpers ───────────────────────────────────────────────────

const STORAGE_KEY = "interactive_calendar_state";

function loadState(): CalendarState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const saved = JSON.parse(raw) as Partial<CalendarState>;
    const defaults = getDefaultState();
    // Merge saved into defaults (preserves new fields on upgrade)
    return {
      ...defaults,
      ...saved,
      isFlipping: false, // never persist animation state
    };
  } catch {
    return getDefaultState();
  }
}

function saveState(state: CalendarState): void {
  try {
    const { isFlipping: _, flipDirection: __, ...toSave } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // Silently ignore storage errors
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────

export function useCalendarState() {
  const [state, dispatch] = useReducer(calendarReducer, undefined, loadState);

  // Sync to localStorage whenever persistent state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  return { state, dispatch };
}
