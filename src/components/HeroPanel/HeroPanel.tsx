import { useCalendar } from "../../context/CalendarContext";
import { monthNames } from "../../data/monthImages";
import MonthImage from "./MonthImage";

export default function HeroPanel() {
  const { state } = useCalendar();
  const { year, month } = state.activeMonth;

  return (
    <div className="relative w-full flex flex-col" style={{ background: "var(--bg-card)" }}>
      {/*
        Hero photo — height is viewport-relative so it never overflows.
        min() clamps it: never taller than 32vh, never shorter than 140px.
      */}
      <div
        className="w-full relative overflow-hidden"
        style={{ height: "min(32vh, 260px)" }}
      >
        <MonthImage month={month} />
      </div>

      {/* Blue chevron wave — proportional to viewport */}
      <div
        className="relative w-full"
        style={{ height: "min(9vh, 70px)", marginTop: -1 }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <polygon points="0,0 42,0 30,100 0,100"  fill="var(--accent)" />
          <polygon points="30,100 42,0 58,0 48,100" fill="var(--bg-card)" />
          <polygon points="48,100 58,0 100,0 100,100" fill="var(--accent)" />
        </svg>

        {/* Year + Month text over right chevron */}
        <div
          className="absolute top-0 right-0 h-full flex flex-col items-end justify-center"
          style={{ width: "46%", paddingRight: "clamp(10px, 4%, 22px)" }}
          aria-label={`${monthNames[month]} ${year}`}
        >
          <span
            className="text-white font-light leading-none opacity-90"
            style={{ fontSize: "clamp(10px, 1.8vh, 15px)", letterSpacing: "0.18em" }}
          >
            {year}
          </span>
          <span
            className="text-white font-black uppercase leading-tight"
            style={{ fontSize: "clamp(15px, 3.5vh, 26px)", letterSpacing: "0.04em" }}
          >
            {monthNames[month]}
          </span>
        </div>
      </div>
    </div>
  );
}
