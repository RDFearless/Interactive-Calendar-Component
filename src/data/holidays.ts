import type { Holiday } from "../types/calendar";

export const holidays: Holiday[] = [
  // 2025
  { date: "2025-01-01", label: "New Year's Day" },
  { date: "2025-01-26", label: "Republic Day" },
  { date: "2025-03-14", label: "Holi" },
  { date: "2025-04-14", label: "Ambedkar Jayanti" },
  { date: "2025-04-18", label: "Good Friday" },
  { date: "2025-05-01", label: "Labour Day" },
  { date: "2025-08-15", label: "Independence Day" },
  { date: "2025-10-02", label: "Gandhi Jayanti" },
  { date: "2025-10-20", label: "Dussehra" },
  { date: "2025-11-12", label: "Diwali" },
  { date: "2025-12-25", label: "Christmas Day" },
  // 2026
  { date: "2026-01-01", label: "New Year's Day" },
  { date: "2026-01-26", label: "Republic Day" },
  { date: "2026-03-03", label: "Holi" },
  { date: "2026-04-03", label: "Good Friday" },
  { date: "2026-04-14", label: "Ambedkar Jayanti" },
  { date: "2026-04-08", label: "Today (Demo)" },
  { date: "2026-05-01", label: "Labour Day" },
  { date: "2026-08-15", label: "Independence Day" },
  { date: "2026-10-02", label: "Gandhi Jayanti" },
  { date: "2026-12-25", label: "Christmas Day" },
];

/** Build a fast lookup Set of holiday dates */
export const holidaySet: Set<string> = new Set(holidays.map((h) => h.date));

/** Get the label for a given date string, or empty string */
export function getHolidayLabel(dateStr: string): string {
  return holidays.find((h) => h.date === dateStr)?.label ?? "";
}
