import { useState } from "react";
import type { DayCellProps } from "../../types/calendar";

export default function DayCell({
  day,
  dateString,
  status,
  isOverflow,
  isHoliday,
  holidayLabel,
  onClick,
}: DayCellProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const isWeekend = (() => {
    const d = new Date(dateString + "T00:00:00");
    const dow = d.getDay();
    return dow === 0 || dow === 6;
  })();

  const handleClick = () => {
    if (!isOverflow) onClick(dateString);
  };

  const classes: string[] = ["day-cell"];
  if (isOverflow) {
    classes.push("day-cell--overflow");
  } else {
    if (status === "today")    classes.push("day-cell--today");
    if (status === "start")    classes.push("day-cell--start");
    if (status === "end")      classes.push("day-cell--end");
    if (status === "in-range") classes.push("day-cell--in-range");
    if (isHoliday)             classes.push("day-cell--holiday");
  }

  const weekendColor =
    !isOverflow && isWeekend && (status === "idle" || status === "holiday")
      ? "var(--text-weekend)"
      : undefined;

  return (
    <div
      className={`${classes.join(" ")} w-full text-[12px] font-medium select-none`}
      style={{
        height: 40,
        color: weekendColor,
        position: "relative",
        zIndex: showTooltip ? 100 : "auto",
      }}
      onClick={handleClick}
      onMouseEnter={() => !isOverflow && isHoliday && setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      aria-label={isHoliday ? `${dateString}: ${holidayLabel}` : dateString}
      role="button"
      tabIndex={isOverflow ? -1 : 0}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
    >
      {day}

      {/* 
        Holiday tooltip — z-index 9999 ensures it renders above
        the day-header row and the card overflow boundary.
        The .day-cell has overflow:visible so this escapes the cell.
      */}
      {isHoliday && showTooltip && !isOverflow && (
        <div className="holiday-tooltip" role="tooltip">
          {holidayLabel}
        </div>
      )}
    </div>
  );
}
