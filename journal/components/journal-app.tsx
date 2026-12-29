"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError, api } from "./api";
import DayView from "./day-view";
import IdeasView, { type IdeaDraft } from "./ideas-view";
import LogView from "./log-view";
import { SUGGESTED_SYSTEMS, WATCHES, watchLabel } from "../lib/constants";
import { addDays, formatDate, todayISO, watchForNow } from "../lib/dates";
import type {
  Day,
  DayPayload,
  DaySummary,
  Idea,
  SearchResults,
  Summary,
  WatchId,
  Work,
  WorkStatus,
} from "../lib/types";

type View = "day" | "ideas" | "log";
type SaveState = "idle" | "saved" | "saving" | "unsaved" | "error";

type PageSnap = {
  date: string;
  watch: WatchId;
  voyage: string;
  plant: string;
  handover: string;
  dirty: boolean;
  dayId: string | null;
};

type IdeaList = { ideas: Idea[]; truncated: boolean };

const SAVE_LABEL: Record<SaveState, string> = {
  idle: "",
  saved: "Saved",
  saving: "Saving",
  unsaved: "Unsaved",
  error: "Not saved",
};

export default function JournalApp({ initialName, signedIn }: { initialName: string; signedIn: boolean }) {
  const initialDate = useMemo(() => todayISO(), []);
  const [view, setView] = useState<View>("day");
  const [date, setDate] = useState(initialDate);
  const [watch, setWatch] = useState<WatchId>("day");
  const [voyage, setVoyage] = useState("");
  const [plant, setPlant] = useState("");
  const [handover, setHandover] = useState("");
  const [dayId, setDayId] = useState<string | null>(null);
  const [works, setWorks] = useState<Work[]>([]);
  const [dayIdeas, setDayIdeas] = useState<Idea[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [ideasLoaded, setIdeasLoaded] = useState(false);
  const [ideasTruncated, setIdeasTruncated] = useState(false);
  const [days, setDays] = useState<DaySummary[]>([]);
  const [openIdeas, setOpenIdeas] = useState(0);
  const [ready, setReady] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [search, setSearch] = useState("");
  const [resultsOpen, setResultsOpen] = useState(false);
  const [hits, setHits] = useState<SearchResults | null>(null);
  const [focusIdea, setFocusIdea] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);

  const dirtyRef = useRef(false);
  const switchingRef = useRef(false);
  const mountedRef = useRef(true);
  const ideasLoadedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const searchSeq = useRef(0);
  const pageRef = useRef<PageSnap>({
    date: initialDate,
    watch: "day",
    voyage: "",
    plant: "",
    handover: "",
    dirty: false,
    dayId: null,
  });

  pageRef.current = {
    date,
    watch,
    voyage,
    plant,
    handover,
    dirty: dirtyRef.current,
    dayId,
  };
  ideasLoadedRef.current = ideasLoaded;

  const systems = useMemo(() => {
    const extra = new Set<string>();
    for (const work of works) extra.add(work.system);
    for (const idea of [...dayIdeas, ...ideas]) extra.add(idea.system);
    return [...SUGGESTED_SYSTEMS, ...[...extra].filter((system) => system && !SUGGESTED_SYSTEMS.includes(system)).sort()];
  }, [works, dayIdeas, ideas]);

  function messageOf(caught: unknown): string {
    if (caught instanceof ApiError) return caught.message;
    return "The journal could not be reached.";
  }

  async function refreshSummary() {
    try {
      const summary = await api<Summary>("/api/summary");
      if (!mountedRef.current) return;
      setDays(summary.days);
      setOpenIdeas(summary.openIdeas);
    } catch {
      // The entry is already stored. The contents list catches up on the next load.
    }
  }

  function applyPayload(payload: DayPayload) {
    dirtyRef.current = false;
    pageRef.current = {
      date: payload.day?.logDate ?? pageRef.current.date,
      watch: payload.day?.watch ?? pageRef.current.watch,
      voyage: payload.day?.voyage ?? "",
      plant: payload.day?.plantNote ?? "",
      handover: payload.day?.handover ?? "",
      dirty: false,
      dayId: payload.day?.id ?? null,
    };
    setVoyage(payload.day?.voyage ?? "");
    setPlant(payload.day?.plantNote ?? "");
    setHandover(payload.day?.handover ?? "");
    setDayId(payload.day?.id ?? null);
    setWorks(payload.works);
    setDayIdeas(payload.ideas);
  }

  async function load() {
    setLoadError(null);
    try {
      const snap = pageRef.current;
      await api<{ name: string }>("/api/session");
      const [summary, payload] = await Promise.all([
        api<Summary>("/api/summary"),
        api<DayPayload>(`/api/day?date=${encodeURIComponent(snap.date)}&watch=${encodeURIComponent(snap.watch)}`),
      ]);
      if (!mountedRef.current) return;
      setDays(summary.days);
      setOpenIdeas(summary.openIdeas);
      applyPayload(payload);
      setReady(true);
    } catch (caught) {
      if (mountedRef.current) setLoadError(messageOf(caught));
    }
  }

  async function writeLatest() {
    const snap = { ...pageRef.current };
    if (!snap.dirty) return;
    dirtyRef.current = false;
    pageRef.current = { ...pageRef.current, dirty: false };
    setSaveState("saving");
    try {
      const saved = await api<{ day: Day }>("/api/day", {
        method: "POST",
        body: JSON.stringify({
          date: snap.date,
          watch: snap.watch,
          voyage: snap.voyage,
          plantNote: snap.plant,
          handover: snap.handover,
        }),
      });
      if (!mountedRef.current) return;
      const samePage = pageRef.current.date === snap.date && pageRef.current.watch === snap.watch;
      if (samePage && !pageRef.current.dirty) {
        setDayId(saved.day.id);
        pageRef.current = { ...pageRef.current, dayId: saved.day.id };
        setSaveState("saved");
      }
      if (!snap.dayId) void refreshSummary();
      if (samePage && pageRef.current.dirty) await writeLatest();
    } catch (caught) {
      if (!mountedRef.current) return;
      if (pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) {
        dirtyRef.current = true;
        pageRef.current = { ...pageRef.current, dirty: true };
        setSaveState("error");
        setError(messageOf(caught));
      }
    }
  }

  function persist() {
    chainRef.current = chainRef.current.then(() => writeLatest());
    return chainRef.current;
  }

  function scheduleSave() {
    if (switchingRef.current) return;
    dirtyRef.current = true;
    pageRef.current = { ...pageRef.current, dirty: true };
    setSaveState("unsaved");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void persist();
    }, 600);
  }

  function onVoyage(value: string) {
    if (switchingRef.current) return;
    setVoyage(value);
    pageRef.current = { ...pageRef.current, voyage: value };
    scheduleSave();
  }

  function onPlant(value: string) {
    if (switchingRef.current) return;
    setPlant(value);
    pageRef.current = { ...pageRef.current, plant: value };
    scheduleSave();
  }

  function onHandover(value: string) {
    if (switchingRef.current) return;
    setHandover(value);
    pageRef.current = { ...pageRef.current, handover: value };
    scheduleSave();
  }

  async function openDay(nextDate: string, nextWatch: WatchId) {
    if (switchingRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    switchingRef.current = true;
    setSwitching(true);
    setError(null);
    try {
      await persist();
      if (pageRef.current.date === nextDate && pageRef.current.watch === nextWatch) {
        setView("day");
        return;
      }
      const payload = await api<DayPayload>(
        `/api/day?date=${encodeURIComponent(nextDate)}&watch=${encodeURIComponent(nextWatch)}`,
      );
      dirtyRef.current = false;
      pageRef.current = {
        date: nextDate,
        watch: nextWatch,
        voyage: payload.day?.voyage ?? "",
        plant: payload.day?.plantNote ?? "",
        handover: payload.day?.handover ?? "",
        dirty: false,
        dayId: payload.day?.id ?? null,
      };
      setDate(nextDate);
      setWatch(nextWatch);
      setVoyage(payload.day?.voyage ?? "");
      setPlant(payload.day?.plantNote ?? "");
      setHandover(payload.day?.handover ?? "");
      setDayId(payload.day?.id ?? null);
      setWorks(payload.works);
      setDayIdeas(payload.ideas);
      setView("day");
      setSaveState(payload.day ? "saved" : "idle");
    } catch (caught) {
      setError(messageOf(caught));
    } finally {
      switchingRef.current = false;
      setSwitching(false);
    }
  }

  function rememberIdea(idea: Idea) {
    const snap = pageRef.current;
    if (idea.logDate === snap.date && idea.watch === snap.watch) {
      setDayIdeas((list) => {
        const exists = list.some((item) => item.id === idea.id);
        return exists ? list.map((item) => (item.id === idea.id ? idea : item)) : [...list, idea];
      });
    } else {
      setDayIdeas((list) => list.filter((item) => item.id !== idea.id));
    }
    if (ideasLoadedRef.current) {
      setIdeas((list) => {
        const without = list.filter((item) => item.id !== idea.id);
        return [idea, ...without];
      });
    }
  }

  async function onAddWork(input: { title: string; system: string; status: WorkStatus; detail: string }) {
    const snap = { ...pageRef.current };
    try {
      const created = await api<{ work: Work }>("/api/works", {
        method: "POST",
        body: JSON.stringify({ date: snap.date, watch: snap.watch, ...input }),
      });
      if (pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) {
        setWorks((list) => [...list, created.work]);
        if (!snap.dayId) setDayId("pending");
      }
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      throw caught;
    }
  }

  async function onUpdateWork(next: Work) {
    const snap = { ...pageRef.current };
    setWorks((list) => list.map((work) => (work.id === next.id ? next : work)));
    try {
      const saved = await api<{ work: Work }>("/api/works", {
        method: "PATCH",
        body: JSON.stringify(next),
      });
      if (pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) {
        setWorks((list) => list.map((work) => (work.id === saved.work.id ? saved.work : work)));
      }
      setError(null);
      if (next.status === "done" || next.status === "carried") void refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      if (pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) {
        const payload = await api<DayPayload>(
          `/api/day?date=${encodeURIComponent(snap.date)}&watch=${encodeURIComponent(snap.watch)}`,
        ).catch(() => null);
        if (payload && pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) setWorks(payload.works);
      }
      throw caught;
    }
  }

  async function onDeleteWork(id: string) {
    const snap = { ...pageRef.current };
    setWorks((list) => list.filter((work) => work.id !== id));
    try {
      await api(`/api/works?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      const payload = await api<DayPayload>(
        `/api/day?date=${encodeURIComponent(snap.date)}&watch=${encodeURIComponent(snap.watch)}`,
      ).catch(() => null);
      if (payload && pageRef.current.date === snap.date && pageRef.current.watch === snap.watch) setWorks(payload.works);
      throw caught;
    }
  }

  async function onCarryWork(id: string) {
    try {
      const result = await api<{ work: Work; destinationDate: string; alreadyThere: boolean }>("/api/works/carry", {
        method: "POST",
        body: JSON.stringify({ id }),
      });
      setWorks((list) => list.map((work) => (work.id === result.work.id ? result.work : work)));
      setNotice(
        result.alreadyThere
          ? `Already on ${formatDate(result.destinationDate)}. Marked carried over.`
          : `Copied onto ${formatDate(result.destinationDate)}.`,
      );
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      throw caught;
    }
  }

  async function onAddDayIdea(title: string) {
    const snap = { ...pageRef.current };
    try {
      const created = await api<{ idea: Idea }>("/api/ideas", {
        method: "POST",
        body: JSON.stringify({
          title,
          system: "General",
          symptom: "",
          hypothesis: "",
          nextCheck: "",
          finding: "",
          status: "open",
          date: snap.date,
          watch: snap.watch,
        }),
      });
      rememberIdea(created.idea);
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      throw caught;
    }
  }

  async function onCreateIdea(draft: IdeaDraft) {
    try {
      const created = await api<{ idea: Idea }>("/api/ideas", {
        method: "POST",
        body: JSON.stringify({ ...draft, finding: "", date: null, watch: null }),
      });
      rememberIdea(created.idea);
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      throw caught;
    }
  }

  async function onUpdateIdea(next: Idea) {
    try {
      const saved = await api<{ idea: Idea }>("/api/ideas", {
        method: "PATCH",
        body: JSON.stringify({
          id: next.id,
          title: next.title,
          system: next.system,
          symptom: next.symptom,
          hypothesis: next.hypothesis,
          nextCheck: next.nextCheck,
          finding: next.finding,
          status: next.status,
        }),
      });
      rememberIdea(saved.idea);
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      throw caught;
    }
  }

  async function onDeleteIdea(id: string) {
    setIdeas((list) => list.filter((idea) => idea.id !== id));
    setDayIdeas((list) => list.filter((idea) => idea.id !== id));
    try {
      await api(`/api/ideas?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setError(null);
      await refreshSummary();
    } catch (caught) {
      setError(messageOf(caught));
      setIdeasLoaded(false);
      throw caught;
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    if (signedIn) void load();
    const onHide = () => {
      if (document.visibilityState === "hidden") void persist();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", onHide);
      if (timerRef.current) clearTimeout(timerRef.current);
      void persist();
    };
    // The journal loads once for this signed-in session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!ready || view !== "ideas" || ideasLoaded) return;
    let cancelled = false;
    api<IdeaList>("/api/ideas")
      .then((result) => {
        if (cancelled) return;
        setIdeas(result.ideas);
        setIdeasTruncated(result.truncated);
        setIdeasLoaded(true);
      })
      .catch((caught) => {
        if (!cancelled) setError(messageOf(caught));
      });
    return () => {
      cancelled = true;
    };
  }, [ready, view, ideasLoaded]);

  useEffect(() => {
    const query = search.trim();
    if (!ready || !resultsOpen || query.length < 2) {
      setHits(null);
      return;
    }
    const timer = setTimeout(() => {
      const seq = ++searchSeq.current;
      api<SearchResults>(`/api/search?q=${encodeURIComponent(query)}`)
        .then((result) => {
          if (searchSeq.current === seq) setHits(result);
        })
        .catch((caught) => {
          if (searchSeq.current === seq) setError(messageOf(caught));
        });
    }, 250);
    return () => clearTimeout(timer);
  }, [ready, search, resultsOpen]);

  if (!signedIn) {
    return (
      <>
        <div className="atmosphere" aria-hidden="true" />
        <main className="gate">
          <p className="eyebrow">Marine engineering</p>
          <h1>Engine Journal</h1>
          <p>Sign in to open this journal.</p>
        </main>
      </>
    );
  }

  const today = todayISO();
  const currentWatch = watchForNow();
  const pageKey = `${date}:${watch}`;

  return (
    <>
      <div className="atmosphere" aria-hidden="true" />
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <div className="brand-text">
              <p className="eyebrow">Marine engineering</p>
              <h1>Engine Journal</h1>
              <p className="tagline">Daily works and troubleshooting ideas</p>
            </div>
          </div>
          <div className="who">
            {SAVE_LABEL[saveState] && (
              <p className={`save save-${saveState}`} role="status">
                {SAVE_LABEL[saveState]}
              </p>
            )}
            <p className="viewer">{initialName}</p>
          </div>
        </header>

        <div className="toolbar">
          <div className="date-nav">
            <button type="button" className="step" aria-label="Previous day" disabled={!ready || switching} onClick={() => void openDay(addDays(date, -1), watch)}>
              ‹
            </button>
            <input
              type="date"
              value={date}
              aria-label="Date"
              min="1990-01-01"
              max="2100-12-31"
              disabled={!ready || switching}
              onChange={(event) => {
                if (event.target.value) void openDay(event.target.value, watch);
              }}
            />
            <button type="button" className="step" aria-label="Next day" disabled={!ready || switching} onClick={() => void openDay(addDays(date, 1), watch)}>
              ›
            </button>
            <label>
              <span className="sr-only">Watch</span>
              <select
                aria-label="Watch"
                value={watch}
                disabled={!ready || switching}
                onChange={(event) => void openDay(date, event.target.value as WatchId)}
              >
                {WATCHES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            {date !== today && (
              <button type="button" className="text-btn" disabled={!ready || switching} onClick={() => void openDay(today, "day")}>
                Today
              </button>
            )}
            {date === today && watch !== currentWatch && (
              <button type="button" className="text-btn" disabled={!ready || switching} onClick={() => void openDay(today, currentWatch)}>
                This watch · {watchLabel(currentWatch)}
              </button>
            )}
          </div>

          <div className="tabs" role="tablist" aria-label="Journal">
            {(
              [
                ["day", "Day"],
                ["ideas", openIdeas > 0 ? `Ideas ${openIdeas}` : "Ideas"],
                ["log", "Log"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                aria-label={id === "ideas" ? `Ideas, ${openIdeas} open` : label}
                onClick={() => setView(id)}
              >
                {id === "ideas" ? "Ideas" : label}
                {id === "ideas" && openIdeas > 0 && <span className="badge">{openIdeas}</span>}
              </button>
            ))}
          </div>

          <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
            <label>
              <span className="sr-only">Search jobs and ideas</span>
              <input
                value={search}
                placeholder="Search jobs and ideas"
                autoComplete="off"
                onChange={(event) => {
                  setSearch(event.target.value);
                  setResultsOpen(true);
                }}
                onFocus={() => setResultsOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setResultsOpen(false);
                }}
              />
            </label>
            {search && (
              <button
                type="button"
                className="clear-search"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setHits(null);
                  setResultsOpen(false);
                }}
              >
                ×
              </button>
            )}
          </form>
        </div>

        {error && (
          <p className="banner" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        {resultsOpen && search.trim().length >= 2 && hits && (
          <section className="hits" aria-label="Search results">
            {hits.works.length === 0 && hits.ideas.length === 0 ? (
              <p className="empty">Nothing matches that.</p>
            ) : (
              <>
                {hits.works.length > 0 && (
                  <div>
                    <h2>Jobs</h2>
                    <ul>
                      {hits.works.map((work) => (
                        <li key={work.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setHits(null);
                              setResultsOpen(false);
                              void openDay(work.logDate, work.watch);
                            }}
                          >
                            <strong>{work.title}</strong>
                            <span>
                              {formatDate(work.logDate)} · {watchLabel(work.watch)} · {work.system}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {hits.ideas.length > 0 && (
                  <div>
                    <h2>Ideas</h2>
                    <ul>
                      {hits.ideas.map((idea) => (
                        <li key={idea.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setHits(null);
                              setResultsOpen(false);
                              setFocusIdea(idea.id);
                              setFocusNonce((nonce) => nonce + 1);
                              setView("ideas");
                            }}
                          >
                            <strong>{idea.title}</strong>
                            <span>{idea.system}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        <div className="layout">
          <aside className="rail" aria-label="Recent pages">
            <p className="eyebrow">Recent</p>
            {days.length === 0 ? (
              <p className="empty">No earlier pages.</p>
            ) : (
              <ul>
                {days.map((day) => (
                  <li key={day.id}>
                    <button
                      type="button"
                      className={view === "day" && day.logDate === date && day.watch === watch ? "selected" : ""}
                      onClick={() => void openDay(day.logDate, day.watch)}
                    >
                      <strong>{formatDate(day.logDate)}</strong>
                      <span>{watchLabel(day.watch)}</span>
                      <span>
                        {day.workCount === 0 ? "No jobs" : `${day.doneCount}/${day.workCount} done`}
                        {day.ideaCount > 0 ? ` · ${day.ideaCount} idea${day.ideaCount === 1 ? "" : "s"}` : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <main>
            {!ready && !loadError && <p className="empty sheet waiting">Opening this page…</p>}
            {loadError && (
              <div className="sheet waiting">
                <p className="empty">{loadError}</p>
                <button className="btn" type="button" onClick={() => void load()}>
                  Try again
                </button>
              </div>
            )}
            {ready && (
              <>
                <div hidden={view !== "day"}>
                  <DayView
                    pageKey={pageKey}
                    date={date}
                    watch={watch}
                    voyage={voyage}
                    plantNote={plant}
                    handover={handover}
                    works={works}
                    ideas={dayIdeas}
                    disabled={switching}
                    onVoyage={onVoyage}
                    onPlant={onPlant}
                    onHandover={onHandover}
                    onFlush={() => void persist()}
                    onAddWork={onAddWork}
                    onUpdateWork={onUpdateWork}
                    onDeleteWork={onDeleteWork}
                    onCarryWork={onCarryWork}
                    onAddIdea={onAddDayIdea}
                    onOpenIdea={(id) => {
                      setFocusIdea(id);
                      setFocusNonce((nonce) => nonce + 1);
                      setView("ideas");
                    }}
                  />
                </div>
                <div hidden={view !== "ideas"}>
                  <IdeasView
                    ideas={ideas}
                    truncated={ideasTruncated}
                    focusId={focusIdea}
                    focusNonce={focusNonce}
                    ideasPending={!ideasLoaded}
                    disabled={switching}
                    onCreate={onCreateIdea}
                    onUpdate={onUpdateIdea}
                    onDelete={onDeleteIdea}
                    onOpenDay={(idea) => {
                      if (idea.logDate && idea.watch) void openDay(idea.logDate, idea.watch);
                    }}
                  />
                </div>
                <div hidden={view !== "log"}>
                  <LogView days={days} onOpen={(day) => void openDay(day.logDate, day.watch)} />
                </div>
              </>
            )}
          </main>
        </div>
        <p className="footnote">
          {initialName === "This browser"
            ? "Entries on this link stay in this browser. Jobs stay on the watch. Ideas stay until you resolve or park them."
            : "Each engineer keeps their own pages. Jobs stay on the watch. Ideas stay until you resolve or park them."}
        </p>
      </div>
      <datalist id="systems">
        {systems.map((system) => (
          <option key={system} value={system} />
        ))}
      </datalist>
    </>
  );
}
