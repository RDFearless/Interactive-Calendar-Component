import { createContext, useContext } from "react";
import type { CalendarContextValue } from "../types/calendar";

export const CalendarContext = createContext<CalendarContextValue | null>(null);

/** Must be used inside CalendarApp (which provides the context). */
export function useCalendar(): CalendarContextValue {
  const ctx = useContext(CalendarContext);
  if (!ctx) {
    throw new Error("useCalendar must be used within <CalendarApp>");
  }
  return ctx;
}
