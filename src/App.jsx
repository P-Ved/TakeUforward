import { useEffect, useMemo, useState } from "react";
import "./App.css";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const TODAY = startOfDay(new Date());
const DEFAULT_VIEW_DATE = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);

const VIEW_CONFIG = {
  month: {
    label: "Month",
    title: "Month Notes",
    prompt: "What are your goals for this month?",
  },
  range: {
    label: "Range",
    title: "Range Notes",
    prompt: "Add notes for your selected date range.",
  },
  day: {
    label: "Day",
    title: "Day Notes",
    prompt: "Capture your day-level notes here.",
  },
};

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function toDateKey(date) {
  return startOfDay(date).toISOString().slice(0, 10);
}

function parseDateKey(value) {
  if (!value || typeof value !== "string") return null;
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return startOfDay(parsed);
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function normalizeRange(a, b) {
  if (!a || !b) return null;
  return a.getTime() <= b.getTime() ? { start: a, end: b } : { start: b, end: a };
}

function isSameDay(a, b) {
  if (!a || !b) return false;
  return toDateKey(a) === toDateKey(b);
}

function isInRange(date, range) {
  if (!range) return false;
  const t = startOfDay(date).getTime();
  return t >= range.start.getTime() && t <= range.end.getTime();
}

function getRangeDays(range) {
  if (!range) return 0;
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.floor((range.end.getTime() - range.start.getTime()) / oneDay) + 1;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateShort(date) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function buildCalendarDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const firstOffset = firstDay.getDay();
  const monthDays = daysInMonth(year, monthIndex);
  const rowCount = Math.max(5, Math.ceil((firstOffset + monthDays) / 7));
  const totalCells = rowCount * 7;
  const gridStart = new Date(year, monthIndex, 1 - firstOffset);

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );

    return {
      date,
      inCurrentMonth: date.getFullYear() === year && date.getMonth() === monthIndex,
    };
  });
}

function App() {
  const [viewDate, setViewDate] = useState(DEFAULT_VIEW_DATE);
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(TODAY));
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [hoverDateKey, setHoverDateKey] = useState("");
  const [activeView, setActiveView] = useState("day");

  // Temporary in-memory entries only (not persisted).
  const [entries, setEntries] = useState([]);
  const [entryDraft, setEntryDraft] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [currentTime, setCurrentTime] = useState(() => new Date());

  const [flipDirection, setFlipDirection] = useState("next");
  const [flipTick, setFlipTick] = useState(0);

  const year = viewDate.getFullYear();
  const monthIndex = viewDate.getMonth();
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long" }).format(viewDate);
  const hourText = String(currentTime.getHours()).padStart(2, "0");
  const minuteText = String(currentTime.getMinutes()).padStart(2, "0");
  const secondText = String(currentTime.getSeconds()).padStart(2, "0");
  const yearOptions = useMemo(() => {
    const anchor = TODAY.getFullYear();
    const years = [];
    for (let y = anchor - 25; y <= anchor + 25; y += 1) {
      years.push(y);
    }
    if (!years.includes(year)) years.push(year);
    years.sort((a, b) => a - b);
    return years;
  }, [year]);

  const selectedDate = useMemo(() => parseDateKey(selectedDateKey), [selectedDateKey]);
  const calendarDays = useMemo(() => buildCalendarDays(year, monthIndex), [year, monthIndex]);
  const calendarRows = calendarDays.length / 7;

  const completedRange = useMemo(() => normalizeRange(rangeStart, rangeEnd), [rangeStart, rangeEnd]);

  const previewRange = useMemo(() => {
    if (completedRange) return completedRange;
    if (!rangeStart || !hoverDateKey) return null;

    const hoverDate = parseDateKey(hoverDateKey);
    if (!hoverDate) return null;

    return normalizeRange(rangeStart, hoverDate);
  }, [completedRange, rangeStart, hoverDateKey]);

  const monthNoteKey = `month:${monthKey(viewDate)}`;
  const dayNoteKey = selectedDate ? `day:${toDateKey(selectedDate)}` : "";
  const rangeNoteKey = completedRange
    ? `range:${toDateKey(completedRange.start)}__${toDateKey(completedRange.end)}`
    : "";

  const currentEntryKey =
    activeView === "month" ? monthNoteKey : activeView === "day" ? dayNoteKey : rangeNoteKey;

  const entryLookup = useMemo(() => {
    const lookup = {};
    for (const entry of entries) {
      lookup[entry.key] = entry.text;
    }
    return lookup;
  }, [entries]);

  const rangeSummary = (() => {
    if (!rangeStart) return "Select start date and end date from the calendar.";
    if (!rangeEnd) return `Start selected: ${formatDate(rangeStart)}. Pick an end date.`;
    if (!completedRange) return "Select a valid range.";

    return `${formatDate(completedRange.start)} - ${formatDate(completedRange.end)} (${getRangeDays(completedRange)} days)`;
  })();

  useEffect(() => {
    if (!selectedDate || selectedDate.getFullYear() !== year || selectedDate.getMonth() !== monthIndex) {
      setSelectedDateKey(toDateKey(new Date(year, monthIndex, 1)));
    }
  }, [selectedDate, year, monthIndex]);

  useEffect(() => {
    setEntryDraft(currentEntryKey ? entryLookup[currentEntryKey] ?? "" : "");
    setSaveMessage("");
  }, [currentEntryKey, entryLookup]);

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => window.clearInterval(timerId);
  }, []);

  function jumpToMonthYear(nextYear, nextMonthIndex) {
    const target = new Date(nextYear, nextMonthIndex, 1);
    if (target.getTime() === viewDate.getTime()) return;

    const direction = target.getTime() >= viewDate.getTime() ? "next" : "prev";
    setFlipDirection(direction);
    setFlipTick((current) => current + 1);
    setViewDate(target);
  }

  function handleMonthPickerChange(event) {
    jumpToMonthYear(year, Number(event.target.value));
  }

  function handleYearPickerChange(event) {
    jumpToMonthYear(Number(event.target.value), monthIndex);
  }

  function shiftMonthBy(step) {
    setFlipDirection(step >= 0 ? "next" : "prev");
    setFlipTick((current) => current + 1);
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  }

  function handleDayClick(dayInfo) {
    const clickedDate = startOfDay(dayInfo.date);
    const clickedKey = toDateKey(clickedDate);

    if (!dayInfo.inCurrentMonth) {
      const targetMonth = new Date(clickedDate.getFullYear(), clickedDate.getMonth(), 1);
      const direction = targetMonth.getTime() >= viewDate.getTime() ? "next" : "prev";
      setFlipDirection(direction);
      setFlipTick((current) => current + 1);
      setViewDate(targetMonth);
    }

    setSelectedDateKey(clickedKey);
    setHoverDateKey("");

    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clickedDate);
      setRangeEnd(null);
      return;
    }

    setRangeEnd(clickedDate);
  }

  function handleDayHover(dayInfo) {
    if (!rangeStart || rangeEnd) return;
    setHoverDateKey(toDateKey(dayInfo.date));
  }

  function clearHoverRange() {
    setHoverDateKey("");
  }

  function clearRangeSelection() {
    setRangeStart(null);
    setRangeEnd(null);
    setHoverDateKey("");
  }

  function jumpToToday() {
    const today = startOfDay(new Date());
    const targetMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    if (targetMonth.getTime() !== viewDate.getTime()) {
      const direction = targetMonth.getTime() >= viewDate.getTime() ? "next" : "prev";
      setFlipDirection(direction);
      setFlipTick((current) => current + 1);
      setViewDate(targetMonth);
    }

    setSelectedDateKey(toDateKey(today));
    setActiveView("day");
  }

  function saveEntry() {
    if (!currentEntryKey) return;

    setEntries((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        key: currentEntryKey,
        view: activeView,
        text: entryDraft,
        savedAt: new Date().toISOString(),
      },
    ]);

    setSaveMessage("Saved (temporary)");
    window.setTimeout(() => setSaveMessage(""), 1400);
  }

  const noteHeading =
    activeView === "month"
      ? `${monthLabel} ${VIEW_CONFIG[activeView].title}`
      : activeView === "day"
        ? `${selectedDate ? formatDate(selectedDate) : monthLabel} ${VIEW_CONFIG[activeView].title}`
        : completedRange
          ? `${formatDateShort(completedRange.start)} - ${formatDateShort(completedRange.end)} ${VIEW_CONFIG[activeView].title}`
          : "Select Range Notes";

  const disableNoteEdit = activeView === "range" && !completedRange;
  const sheetAnimationClass = flipTick > 0 ? `flip-${flipDirection}` : "";

  return (
    <div className="journey-shell">
      <div className="journey-frame">
        <section className="hero-board" aria-hidden="true">
          <img
            className="hero-image"
            src="/images/hero-climb.jpg"
            alt="Mountain climbing visual for calendar"
          />
          <div className="hero-image-mask" />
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

            <p className="range-status">{rangeSummary}</p>

            <div className="note-title">
              <strong>{noteHeading}</strong>
            </div>

            <textarea
              id="journey-note"
              aria-label="Journey notes"
              value={entryDraft}
              onChange={(event) => setEntryDraft(event.target.value)}
              disabled={disableNoteEdit}
              placeholder={
                disableNoteEdit
                  ? "Select a complete range (start + end) to write range notes."
                  : VIEW_CONFIG[activeView].prompt
              }
            />

            <button type="button" className="save-btn" onClick={saveEntry} disabled={disableNoteEdit}>
              Save Entry
            </button>

            <p className={`save-state ${saveMessage ? "visible" : ""}`}>{saveMessage || " "}</p>
          </aside>

          <main className="calendar-panel">
            <div className="calendar-stage" key={`${year}-${monthIndex}-${flipTick}`}>
              <div className={`calendar-sheet ${sheetAnimationClass}`}>
                <header className="calendar-header">
                  <div className="calendar-title-wrap">
                    <div className="month-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false">
                        <path d="M12 4 L20 19 H4 Z" />
                      </svg>
                    </div>
                    <div className="calendar-title-live">
                      <label className="title-picker-wrap month" aria-label="Select month">
                        <span className="title-display-month">{monthLabel}</span>
                        <select
                          className="title-native-picker"
                          value={monthIndex}
                          onChange={handleMonthPickerChange}
                          aria-label="Select month"
                        >
                          {MONTH_OPTIONS.map((monthName, index) => (
                            <option key={monthName} value={index}>
                              {monthName}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="title-picker-wrap year" aria-label="Select year">
                        <span className="title-display-year">{year}</span>
                        <select
                          className="title-native-picker"
                          value={year}
                          onChange={handleYearPickerChange}
                          aria-label="Select year"
                        >
                          {yearOptions.map((optionYear) => (
                            <option key={optionYear} value={optionYear}>
                              {optionYear}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {/* <div
                      className="header-clock"
                      role="status"
                      aria-live="polite"
                      aria-label={`Current time ${hourText}:${minuteText}:${secondText}`}
                    >
                      <div className="flip-panel">
                        <span className="flip-digits">{hourText}</span>
                      </div>
                      <div className="flip-panel">
                        <span className="flip-digits">{minuteText}</span>
                      </div>
                      <div className="flip-panel">
                        <span className="flip-digits">{secondText}</span>
                      </div>
                    </div> */}
                  </div>

                  <div className="month-nav" aria-label="Month controls">
                    <button type="button" onClick={() => shiftMonthBy(-1)} aria-label="Previous month">
                      &lsaquo;
                    </button>
                    <button type="button" onClick={() => shiftMonthBy(1)} aria-label="Next month">
                      &rsaquo;
                    </button>
                  </div>
                </header>

                <div className="range-legend">
                  <span>
                    <i className="chip start" /> Start
                  </span>
                  <span>
                    <i className="chip middle" /> In Range
                  </span>
                  <span>
                    <i className="chip end" /> End
                  </span>
                  <div className="range-actions">
                    <button type="button" className="range-action-btn" onClick={jumpToToday}>
                      Now
                    </button>
                    <button type="button" className="range-action-btn" onClick={clearRangeSelection}>
                      Reset Range
                    </button>
                  </div>
                </div>

                <div className="weekday-row">
                  {DAY_LABELS.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>

                <div className="day-grid" style={{ "--rows": calendarRows }} onMouseLeave={clearHoverRange}>
                  {calendarDays.map((dayInfo) => {
                    const dayDate = dayInfo.date;
                    const dayKey = toDateKey(dayDate);

                    const isRangeStart = rangeStart ? isSameDay(dayDate, rangeStart) : false;
                    const isRangeEnd = rangeEnd ? isSameDay(dayDate, rangeEnd) : false;
                    const isInRangeDay = previewRange
                      ? isInRange(dayDate, previewRange) && !isRangeStart && !isRangeEnd
                      : false;

                    const isSelectedDay =
                      activeView === "day" && selectedDate ? isSameDay(dayDate, selectedDate) : false;

                    const isPreviewEnd = !rangeEnd && hoverDateKey === dayKey && rangeStart;

                    const className = [
                      dayInfo.inCurrentMonth ? "" : "outside",
                      isSelectedDay ? "selected" : "",
                      isRangeStart ? "range-start" : "",
                      isRangeEnd ? "range-end" : "",
                      isInRangeDay ? "in-range" : "",
                      isPreviewEnd ? "preview-end" : "",
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <button
                        key={`${dayDate.getFullYear()}-${dayDate.getMonth()}-${dayDate.getDate()}`}
                        type="button"
                        className={className}
                        onClick={() => handleDayClick(dayInfo)}
                        onMouseEnter={() => handleDayHover(dayInfo)}
                        onFocus={() => handleDayHover(dayInfo)}
                        aria-label={`Select ${dayDate.toDateString()}`}
                      >
                        {dayDate.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </main>
        </section>
      </div>
    </div>
  );
}

export default App;

