import { useState, useRef, useEffect, useCallback } from "react";
import { useCalendar } from "../../context/CalendarContext";
import { shortMonthNames } from "../../data/monthImages";

/** General-purpose note key when no date is selected */
const GENERAL_KEY = "__general__";

function formatRange(start: string | null, end: string | null): string {
  if (!start) return "";
  const s = new Date(start + "T00:00:00");
  const startLabel = `${shortMonthNames[s.getMonth()]} ${s.getDate()}`;
  if (end) {
    const e = new Date(end + "T00:00:00");
    return `${startLabel} – ${shortMonthNames[e.getMonth()]} ${e.getDate()}`;
  }
  return startLabel;
}

/** Number of visible ruled lines in the note area */
const LINE_COUNT = 9;
/** Must match --note-line-height in index.css (24px) */
const LINE_H = 24;

export default function NotesSection() {
  const { state, dispatch } = useCalendar();
  const { selectedRange, notes } = state;

  // The active note key: range key if selection exists, else general
  const rangeKey = selectedRange.start
    ? selectedRange.end
      ? `${selectedRange.start}_${selectedRange.end}`
      : selectedRange.start
    : null;

  // Local draft text — starts from whatever is stored
  const [draftKey, setDraftKey] = useState<string>(rangeKey ?? GENERAL_KEY);
  const [draftText, setDraftText] = useState<string>(
    () => notes[rangeKey ?? GENERAL_KEY] ?? ""
  );
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // When the range selection changes, load the note for that range into the draft
  useEffect(() => {
    const key = rangeKey ?? GENERAL_KEY;
    setDraftKey(key);
    setDraftText(notes[key] ?? "");
    setSaved(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeKey]);

  // Auto-save draft to store after 800ms of no typing
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      dispatch({ type: "SET_NOTE", payload: { key: draftKey, text: draftText } });
    }, 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [draftText, draftKey, dispatch]);

  const handleSaveNow = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    dispatch({ type: "SET_NOTE", payload: { key: draftKey, text: draftText } });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [dispatch, draftKey, draftText]);

  const rangeLabel = formatRange(selectedRange.start, selectedRange.end);
  const isRangeNote = !!rangeKey;

  return (
    <div
      className="flex flex-col"
      style={{ padding: "10px 10px 8px 12px", height: "100%", minHeight: 0 }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <p
          className="text-[10px] font-bold uppercase tracking-widest"
          style={{ color: "var(--text-secondary)" }}
        >
          Notes
        </p>

        {/* Save badge — appears when a range is active */}
        {isRangeNote && (
          <button
            className={`save-note-btn${saved ? " saved" : ""}`}
            onClick={handleSaveNow}
            aria-label="Save note for selected range"
            title={`Save note for ${rangeLabel}`}
          >
            {saved ? "✓ Saved" : "Save"}
          </button>
        )}
      </div>

      {/* Range label chip */}
      {isRangeNote && (
        <div
          className="flex items-center gap-1.5 mb-2.5 px-2 py-1 rounded-md text-[10px] font-semibold truncate"
          style={{
            background: "var(--accent-light)",
            color: "var(--accent-dark)",
            maxWidth: "100%",
          }}
          title={rangeLabel}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="truncate">{rangeLabel}</span>
        </div>
      )}

      {/* General note hint when nothing selected */}
      {!isRangeNote && (
        <p
          className="text-[9px] mb-2 italic"
          style={{ color: "var(--text-muted)" }}
        >
          Select a date to link note
        </p>
      )}

      {/*
        Notepad area: ruled lines background + transparent textarea on top.
        Line height in CSS (--note-line-height: 32px) MUST match
        the textarea's line-height so text sits precisely on each line.
      */}
      <div
        className="relative flex-1 rounded-sm"
        style={{
          minHeight: 0,          /* let it shrink — height comes from flex parent */
          background: "var(--bg-card)",
          overflow: "hidden",
        }}
      >
        {/* Ruled lines — absolutely positioned behind textarea */}
        <div
          className="absolute inset-0 flex flex-col pointer-events-none"
          style={{ paddingTop: 4 }}
        >
          {Array.from({ length: LINE_COUNT }).map((_, i) => (
            <div
              key={i}
              className="notes-line"
              style={{ flexShrink: 0 }}
            />
          ))}
        </div>

        {/* Textarea — transparent background, line-height synced to LINE_H */}
        <textarea
          id="calendar-notes"
          value={draftText}
          onChange={(e) => {
            setDraftText(e.target.value);
            setSaved(false);
          }}
          placeholder={isRangeNote ? `Notes for ${rangeLabel}…` : "Write a note…"}
          className="absolute inset-0 w-full h-full resize-none bg-transparent outline-none px-2 text-[12.5px]"
          style={{
            color: "var(--text-primary)",
            fontFamily: "var(--font-main)",
            lineHeight: `${LINE_H}px`,
            paddingTop: 2,
            paddingBottom: 2,
          }}
          aria-label={isRangeNote ? `Note for ${rangeLabel}` : "General note"}
          spellCheck
        />
      </div>

      {/* Auto-save indicator */}
      <p
        className="text-[9px] mt-1.5 text-right"
        style={{ color: "var(--text-muted)" }}
      >
        {saved ? "✓ Saved" : isRangeNote ? "Auto-saving…" : "No date selected"}
      </p>
    </div>
  );
}
