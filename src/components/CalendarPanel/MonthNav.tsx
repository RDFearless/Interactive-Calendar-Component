import { useCallback, useRef } from "react";
import { useCalendar } from "../../context/CalendarContext";

interface MonthNavProps {
  onFlip: (dir: "prev" | "next") => void;
}

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

/** Left chevron SVG icon */
function ChevronLeft() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

/** Right chevron SVG icon */
function ChevronRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function MonthNav({ onFlip }: MonthNavProps) {
  const { state } = useCalendar();
  const isFlipping = useRef(false);
  const { year, month } = state.activeMonth;

  const handlePrev = useCallback(() => {
    if (isFlipping.current) return;
    isFlipping.current = true;
    onFlip("prev");
    setTimeout(() => { isFlipping.current = false; }, 500);
  }, [onFlip]);

  const handleNext = useCallback(() => {
    if (isFlipping.current) return;
    isFlipping.current = true;
    onFlip("next");
    setTimeout(() => { isFlipping.current = false; }, 500);
  }, [onFlip]);

  return (
    <div
      className="month-nav-bar flex items-center justify-between px-5 py-2"
    >
      <button
        className="nav-btn"
        onClick={handlePrev}
        aria-label="Previous month"
        title="Previous month"
      >
        <ChevronLeft />
      </button>

      <p
        className="text-sm font-semibold tracking-wide"
        style={{ color: "var(--text-primary)" }}
        aria-live="polite"
      >
        {MONTH_NAMES[month]}&nbsp;
        <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>{year}</span>
      </p>

      <button
        className="nav-btn"
        onClick={handleNext}
        aria-label="Next month"
        title="Next month"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
