import { useCalendar } from "../../context/CalendarContext";
import { holidaySet, getHolidayLabel } from "../../data/holidays";
import type { DayStatus } from "../../types/calendar";
import DayCell from "./DayCell";

const DAY_HEADERS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function toDateString(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isBetween(date: string, start: string, end: string): boolean {
  return date > start && date < end;
}

export default function CalendarGrid() {
  const { state, dispatch } = useCalendar();
  const { activeMonth, selectedRange } = state;
  const { year, month } = activeMonth;

  const today = new Date();
  const todayStr = toDateString(today.getFullYear(), today.getMonth(), today.getDate());

  // Mon-based first day offset
  const firstDow = new Date(year, month, 1).getDay();
  const mondayBased = (firstDow + 6) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: Array<{ day: number; dateString: string; isOverflow: boolean }> = [];

  // Leading overflow
  for (let i = mondayBased - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevM = month === 0 ? 11 : month - 1;
    const prevY = month === 0 ? year - 1 : year;
    cells.push({ day: d, dateString: toDateString(prevY, prevM, d), isOverflow: true });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, dateString: toDateString(year, month, d), isOverflow: false });
  }

  // Trailing overflow
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let d = 1; d <= trailing; d++) {
      const nextM = month === 11 ? 0 : month + 1;
      const nextY = month === 11 ? year + 1 : year;
      cells.push({ day: d, dateString: toDateString(nextY, nextM, d), isOverflow: true });
    }
  }

  function getStatus(dateStr: string, isOverflow: boolean): DayStatus {
    if (isOverflow) return "idle";
    if (dateStr === selectedRange.start) return "start";
    if (dateStr === selectedRange.end) return "end";
    if (
      selectedRange.start &&
      selectedRange.end &&
      isBetween(dateStr, selectedRange.start, selectedRange.end)
    )
      return "in-range";
    if (dateStr === todayStr) return "today";
    if (holidaySet.has(dateStr)) return "holiday";
    return "idle";
  }

  const handleDayClick = (dateStr: string) => {
    dispatch({ type: "SELECT_DATE", payload: dateStr });
  };

  return (
    <div
      className="px-3 pb-2 pt-2"
      role="grid"
      aria-label="Calendar grid"
      style={{ overflow: "visible" }}
    >
      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_HEADERS.map((h) => (
          <div
            key={h}
            className="flex items-center justify-center text-[10px] font-bold tracking-widest py-1"
            style={{
              color:
                h === "SAT" || h === "SUN"
                  ? "var(--text-weekend)"
                  : "var(--text-secondary)",
            }}
          >
            {h}
          </div>
        ))}
      </div>

      {/* Day cells — overflow:visible so tooltips can float above headers */}
      <div
        className="grid grid-cols-7"
        style={{ gap: "0px 1px", overflow: "visible" }}
      >
        {cells.map((cell, idx) => {
          const status = getStatus(cell.dateString, cell.isOverflow);
          return (
            <DayCell
              key={`${cell.dateString}-${idx}`}
              day={cell.day}
              dateString={cell.dateString}
              status={status}
              isOverflow={cell.isOverflow}
              isHoliday={!cell.isOverflow && holidaySet.has(cell.dateString)}
              holidayLabel={getHolidayLabel(cell.dateString)}
              onClick={handleDayClick}
            />
          );
        })}
      </div>
    </div>
  );
}
