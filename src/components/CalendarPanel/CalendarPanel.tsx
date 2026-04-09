import { useCallback, useState } from "react";
import { useCalendar } from "../../context/CalendarContext";
import MonthNav from "./MonthNav";
import CalendarGrid from "./CalendarGrid";
import NotesSection from "../NotesSection/NotesSection";

export default function CalendarPanel() {
  const { dispatch } = useCalendar();
  const [flipKey, setFlipKey] = useState(0);

  const handleFlip = useCallback((dir: "prev" | "next") => {
    // Trigger animation by incrementing key (forces re-mount)
    setFlipKey((k) => k + 1);

    // Short delay so animation starts before state changes
    setTimeout(() => {
      dispatch({ type: dir === "next" ? "NEXT_MONTH" : "PREV_MONTH" });
    }, 80);
  }, [dispatch]);

  return (
    <div
      className="flex flex-col"
      style={{
        background: "var(--bg-card)",
        minHeight: 0,
        borderLeft: "1px solid rgba(0,0,0,0.06)",
      }}
    >
      <MonthNav onFlip={handleFlip} />

      {/* Animated content wrapper */}
      <div
        key={flipKey}
        className="flex flex-col flex-1 calendar-card"
        style={{ border: "none", boxShadow: "none", borderRadius: 0 }}
      >
        <CalendarGrid />
        <NotesSection />
      </div>
    </div>
  );
}
