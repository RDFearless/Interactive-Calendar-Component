import { useCalendar } from "../../context/CalendarContext";

export default function ThemeSwitcher() {
  const { state, dispatch } = useCalendar();
  const isDark = state.theme === "dark";

  return (
    <button
      id="theme-switcher"
      onClick={() => dispatch({ type: "TOGGLE_THEME" })}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
      style={{
        background: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)",
        color: isDark ? "#f0f4f8" : "#1a1a2e",
        border: "1px solid rgba(0,0,0,0.08)",
      }}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      <span className="theme-btn text-lg leading-none" key={state.theme}>
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  );
}
