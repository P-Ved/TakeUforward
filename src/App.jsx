import { useEffect, useMemo, useState } from "react";
import { monthDestinations } from "./data/monthData";
import "./App.css";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STORAGE_KEY = "journey-dark-planner-v1";
const DEFAULT_VIEW_DATE = new Date(2025, 8, 1);

const VIEW_CONFIG = {
  month: {
    label: "Month",
    title: "Notes",
    prompt: "What are your goals for this month's journey?",
  },
  range: {
    label: "Range",
    title: "Range Notes",
    prompt: "What dates and milestones are important in this range?",
  },
  day: {
    label: "Day",
    title: "Daily Notes",
    prompt: "What did you explore today?",
  },
};

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function buildCalendarDays(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const offset = first.getDay();
  const totalDays = daysInMonth(year, monthIndex);
  const rows = Math.max(5, Math.ceil((offset + totalDays) / 7));
  const cellCount = rows * 7;
  const start = new Date(year, monthIndex, 1 - offset);

  return Array.from({ length: cellCount }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return {
      date,
      inCurrentMonth: date.getMonth() === monthIndex && date.getFullYear() === year,
    };
  });
}

function loadInitialState() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const year = Number(parsed.viewYear);
    const month = Number(parsed.viewMonth);
    const selectedDay = Number(parsed.selectedDay);

    const viewDate =
      Number.isInteger(year) && Number.isInteger(month) && month >= 0 && month <= 11
        ? new Date(year, month, 1)
        : null;

    return {
      viewDate,
      selectedDay: Number.isInteger(selectedDay) ? selectedDay : 1,
      activeView: typeof parsed.activeView === "string" ? parsed.activeView : "month",
      notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
    };
  } catch {
    return null;
  }
}

function noteKey(activeView, date, selectedDay) {
  const key = monthKey(date);

  if (activeView === "month") return `${key}:month`;
  if (activeView === "range") return `${key}:range`;
  return `${key}:day:${selectedDay}`;
}

function App() {
  const cached = useMemo(() => loadInitialState(), []);

  const [viewDate, setViewDate] = useState(() => cached?.viewDate ?? DEFAULT_VIEW_DATE);
  const [selectedDay, setSelectedDay] = useState(() => cached?.selectedDay ?? 1);
  const [activeView, setActiveView] = useState(() =>
    VIEW_CONFIG[cached?.activeView] ? cached.activeView : "month",
  );
  const [notes, setNotes] = useState(() => cached?.notes ?? {});
  const [draft, setDraft] = useState("");
  const [saveState, setSaveState] = useState("");

  const year = viewDate.getFullYear();
  const monthIndex = viewDate.getMonth();
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long" }).format(viewDate);
  const destination = monthDestinations[monthIndex]?.place ?? "Spiti Valley";

  const calendarDays = useMemo(() => buildCalendarDays(year, monthIndex), [year, monthIndex]);
  const currentNoteKey = useMemo(
    () => noteKey(activeView, viewDate, selectedDay),
    [activeView, viewDate, selectedDay],
  );

  useEffect(() => {
    const maxDays = daysInMonth(year, monthIndex);
    setSelectedDay((day) => Math.min(Math.max(day, 1), maxDays));
  }, [year, monthIndex]);

  useEffect(() => {
    setDraft(notes[currentNoteKey] ?? "");
    setSaveState("");
  }, [currentNoteKey, notes]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        viewYear: year,
        viewMonth: monthIndex,
        selectedDay,
        activeView,
        notes,
      }),
    );
  }, [year, monthIndex, selectedDay, activeView, notes]);

  function moveMonth(step) {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  }

  function handleDayClick(dayInfo) {
    const { date, inCurrentMonth } = dayInfo;

    if (!inCurrentMonth) {
      setViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
    }

    setSelectedDay(date.getDate());
    setActiveView("day");
  }

  function saveEntry() {
    setNotes((prev) => ({
      ...prev,
      [currentNoteKey]: draft,
    }));

    setSaveState("Saved");
    window.setTimeout(() => setSaveState(""), 1400);
  }

  const noteHeading =
    activeView === "day"
      ? `${monthLabel} ${selectedDay} ${VIEW_CONFIG[activeView].title}`
      : `${monthLabel} ${VIEW_CONFIG[activeView].title}`;

  return (
    <div className="journey-shell">
      <div className="journey-frame">
        <section className="hero-board" aria-hidden="true">
          <svg className="hero-wave" viewBox="0 0 1200 250" preserveAspectRatio="none">
            <path d="M0 178 C210 136 390 210 560 186 C760 160 850 70 1010 78 C1110 80 1162 102 1200 115" />
          </svg>
          <span className="hero-marker" />
        </section>

        <section className="planner-board">
          <aside className="log-panel">
            <h2>My Journey Log</h2>

            <div className="view-toggle" role="tablist" aria-label="Entry mode">
              {Object.entries(VIEW_CONFIG).map(([key, view]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeView === key}
                  className={activeView === key ? "active" : ""}
                  onClick={() => setActiveView(key)}
                >
                  {view.label}
                </button>
              ))}
            </div>

            <div className="note-title">
              <span className="note-icon" aria-hidden="true" />
              <strong>{noteHeading}</strong>
            </div>

            <label className="note-box-label" htmlFor="journey-note">
              {VIEW_CONFIG[activeView].prompt}
            </label>
            <textarea
              id="journey-note"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write your entry here..."
            />

            <button type="button" className="save-btn" onClick={saveEntry}>
              Save Entry
            </button>

            <p className={`save-state ${saveState ? "visible" : ""}`}>{saveState || " "}</p>
          </aside>

          <main className="calendar-panel">
            <header className="calendar-header">
              <div className="calendar-title-wrap">
                <div className="month-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="M12 4 L20 19 H4 Z" />
                  </svg>
                </div>
                <div>
                  <h1>
                    {monthLabel} <span>{year}</span>
                  </h1>
                  <p>{destination}</p>
                </div>
              </div>

              <div className="month-nav" aria-label="Month controls">
                <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month">
                  &lsaquo;
                </button>
                <button type="button" onClick={() => moveMonth(1)} aria-label="Next month">
                  &rsaquo;
                </button>
              </div>
            </header>

            <div className="weekday-row">
              {DAY_LABELS.map((dayLabel) => (
                <span key={dayLabel}>{dayLabel}</span>
              ))}
            </div>

            <div className="day-grid">
              {calendarDays.map((dayInfo) => {
                const dayNumber = dayInfo.date.getDate();
                const isSelected =
                  dayInfo.inCurrentMonth &&
                  dayInfo.date.getFullYear() === year &&
                  dayInfo.date.getMonth() === monthIndex &&
                  dayNumber === selectedDay;

                return (
                  <button
                    key={dayInfo.date.toISOString()}
                    type="button"
                    className={`${dayInfo.inCurrentMonth ? "" : "outside"} ${isSelected ? "selected" : ""}`.trim()}
                    onClick={() => handleDayClick(dayInfo)}
                    aria-label={`Select ${dayInfo.date.toDateString()}`}
                  >
                    {dayNumber}
                  </button>
                );
              })}
            </div>
          </main>
        </section>
      </div>
    </div>
  );
}

export default App;
