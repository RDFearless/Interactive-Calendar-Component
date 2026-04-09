import { useCallback, useState } from "react";
import type { CalendarAction } from "../../types/calendar";
import { CalendarContext, useCalendar } from "../../context/CalendarContext";
import { useCalendarState } from "../../hooks/useCalendarState";
import HeroPanel from "../HeroPanel/HeroPanel";
import CalendarGrid from "../CalendarPanel/CalendarGrid";
import MonthNav from "../CalendarPanel/MonthNav";
import NotesSection from "../NotesSection/NotesSection";
import SpiralBinding from "../extras/SpiralBinding";
import ThemeSwitcher from "../extras/ThemeSwitcher";

// ── Inner component — consumes CalendarContext ──────────────────────────

function CalendarContent({ dispatch }: { dispatch: React.Dispatch<CalendarAction> }) {
  const [flipKey, setFlipKey] = useState(0);

  const handleFlip = useCallback(
    (dir: "prev" | "next") => {
      setFlipKey((k) => k + 1);
      setTimeout(() => {
        dispatch({ type: dir === "next" ? "NEXT_MONTH" : "PREV_MONTH" });
      }, 80);
    },
    [dispatch]
  );

  return (
    /*
      The content fills the card height via flex-col.
      Hero panel takes a fixed proportion, bottom section grows to fill rest.
    */
    <div className="flex flex-col" style={{ flex: 1, minHeight: 0 }}>
      {/* Hero image + spiral binding overlay — clipped by inner container */}
      <div className="calendar-card-inner" style={{ flex: "0 0 auto", position: "relative" }}>
        <HeroPanel />
        {/* Binding rings float on top of the photo, flush with card top */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 }}>
          <SpiralBinding count={16} transparent />
        </div>
      </div>

      {/* Month nav — compact, never grows */}
      <MonthNav onFlip={handleFlip} />

      {/*
        Bottom section: Notes (left) | Calendar Grid (right)
        flex:1 + minHeight:0 makes it fill exactly the remaining height.
        The key re-mount triggers the CSS flipPage animation.
      */}
      <div
        key={flipKey}
        className="calendar-card flex"
        style={{
          border: "none",
          boxShadow: "none",
          borderRadius: 0,
          flex: 1,
          minHeight: 0,          // critical: lets flex shrink below content height
          overflow: "visible",   // tooltips must escape
        }}
      >
        {/* Notes column */}
        <div
          className="flex flex-col shrink-0"
          style={{ width: "38%", background: "var(--bg-card)" }}
        >
          <NotesSection />
        </div>

        {/* Calendar grid column */}
        <div
          className="flex-1 min-w-0 flex flex-col"
          style={{ overflow: "visible" }}
        >
          <CalendarGrid />
        </div>
      </div>
    </div>
  );
}

// ── Root CalendarApp — provides context ──────────────────────────────────

export default function CalendarApp() {
  const { state, dispatch } = useCalendarState();

  return (
    <CalendarContext.Provider value={{ state, dispatch }}>
      {/*
        Outer wrapper: full viewport height, no scroll.
        Centers the card horizontally with a small vertical padding.
      */}
      <div
        className="flex items-center justify-center px-4"
        style={{
          height: "100dvh",
          background: "var(--bg-page)",
          overflow: "hidden",
        }}
      >
        {/* Theme toggle */}
        <div className="fixed top-4 right-4 z-50">
          <ThemeSwitcher />
        </div>

        {/*
          Calendar card fills available height minus 32px breathing room.
          flex-col so inner content stacks and fills the height correctly.
          overflow:visible keeps tooltip escape working.
        */}
        <div
          className="calendar-card flex flex-col w-full"
          style={{
            maxWidth: 520,
            height: "calc(100dvh - 32px)",
            overflow: "visible",
          }}
        >
          {/* All calendar content fills remaining card height */}
          <CalendarContent dispatch={dispatch} />

          {/* Hard cover strip — gray backing board visible at the bottom */}
          <div className="hardcover-strip" />
        </div>
      </div>
    </CalendarContext.Provider>
  );
}

export { useCalendar };
