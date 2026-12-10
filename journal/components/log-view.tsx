"use client";

import { watchLabel } from "../lib/constants";
import { formatDate } from "../lib/dates";
import type { DaySummary } from "../lib/types";

export default function LogView({
  days,
  onOpen,
}: {
  days: DaySummary[];
  onOpen: (day: DaySummary) => void;
}) {
  return (
    <section className="sheet" aria-labelledby="log-title">
      <header className="sheet-head">
        <p className="eyebrow">Contents</p>
        <div>
          <h2 id="log-title">Past watches</h2>
          <p className="watch-name">Pages appear once they hold a note, a job, or an idea.</p>
        </div>
      </header>
      {days.length === 0 ? (
        <p className="empty">Nothing filed yet. The watch you are writing will show up here.</p>
      ) : (
        <ul className="log-list">
          {days.map((day) => (
            <li key={day.id}>
              <button type="button" onClick={() => onOpen(day)}>
                <span className="log-date">{formatDate(day.logDate)}</span>
                <span className="log-watch">{watchLabel(day.watch)}</span>
                <span className="log-counts">
                  {day.workCount === 0 ? "No jobs" : `${day.doneCount} of ${day.workCount} done`}
                  {day.ideaCount > 0 ? ` · ${day.ideaCount} idea${day.ideaCount === 1 ? "" : "s"}` : ""}
                </span>
                <span className="log-voyage">{day.voyage || (day.hasPlant ? "Plant note" : day.hasHandover ? "Handover written" : "")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
