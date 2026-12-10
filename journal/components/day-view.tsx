"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LIMITS, WORK_STATUSES, watchLabel } from "../lib/constants";
import { formatDate } from "../lib/dates";
import type { Idea, WatchId, Work, WorkStatus } from "../lib/types";

export type DayViewProps = {
  pageKey: string;
  date: string;
  watch: WatchId;
  voyage: string;
  plantNote: string;
  handover: string;
  works: Work[];
  ideas: Idea[];
  disabled: boolean;
  onVoyage: (value: string) => void;
  onPlant: (value: string) => void;
  onHandover: (value: string) => void;
  onFlush: () => void;
  onAddWork: (input: { title: string; system: string; status: WorkStatus; detail: string }) => Promise<void>;
  onUpdateWork: (work: Work) => Promise<void>;
  onDeleteWork: (id: string) => Promise<void>;
  onCarryWork: (id: string) => Promise<void>;
  onAddIdea: (title: string) => Promise<void>;
  onOpenIdea: (id: string) => void;
};

export default function DayView(props: DayViewProps) {
  const done = props.works.filter((work) => work.status === "done").length;
  const open = props.works.length - done;

  return (
    <article className="sheet" aria-labelledby="page-title">
      <header className="sheet-head">
        <p className="eyebrow">Watch page</p>
        <div>
          <h2 id="page-title">{formatDate(props.date)}</h2>
          <p className="watch-name">{watchLabel(props.watch)}</p>
        </div>
      </header>

      <label className="field">
        <span>Passage</span>
        <input
          value={props.voyage}
          maxLength={LIMITS.voyage}
          disabled={props.disabled}
          autoComplete="off"
          placeholder="Port, anchorage, or passage"
          onChange={(event) => props.onVoyage(event.target.value)}
          onBlur={props.onFlush}
        />
      </label>

      <label className="field">
        <span>Plant</span>
        <textarea
          value={props.plantNote}
          maxLength={LIMITS.note}
          disabled={props.disabled}
          rows={4}
          placeholder="What's running, and anything off normal: loads, temperatures, levels, UMS or harbour."
          onChange={(event) => props.onPlant(event.target.value)}
          onBlur={props.onFlush}
        />
      </label>

      <div className="section-head">
        <h3>Daily works</h3>
        <p>{props.works.length === 0 ? "Nothing logged yet" : `${done} done · ${open} still open`}</p>
      </div>

      <WorkComposer pageKey={props.pageKey} disabled={props.disabled} onAdd={props.onAddWork} />

      {props.works.length === 0 ? (
        <p className="empty">Add the work you did, or the job you are carrying into this watch.</p>
      ) : (
        <ul className="works">
          {props.works.map((work) => (
            <WorkRow
              key={work.id}
              work={work}
              disabled={props.disabled}
              onUpdate={props.onUpdateWork}
              onDelete={props.onDeleteWork}
              onCarry={props.onCarryWork}
            />
          ))}
        </ul>
      )}

      <label className="field">
        <span>Handover</span>
        <textarea
          value={props.handover}
          maxLength={LIMITS.note}
          disabled={props.disabled}
          rows={3}
          placeholder="What the next watch needs to know."
          onChange={(event) => props.onHandover(event.target.value)}
          onBlur={props.onFlush}
        />
      </label>

      <div className="section-head">
        <h3>Troubleshooting ideas</h3>
        <p>{props.ideas.length === 0 ? "None on this watch" : `${props.ideas.length} from this watch`}</p>
      </div>
      <IdeaCapture disabled={props.disabled} onAdd={props.onAddIdea} pageKey={props.pageKey} />
      {props.ideas.length > 0 && (
        <ul className="linked-ideas">
          {props.ideas.map((idea) => (
            <li key={idea.id}>
              <button type="button" onClick={() => props.onOpenIdea(idea.id)}>
                <span className={`pill status-${idea.status}`}>{labelForIdea(idea.status)}</span>
                <span>{idea.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function labelForIdea(status: Idea["status"]): string {
  if (status === "open") return "Open";
  if (status === "testing") return "Testing";
  if (status === "parked") return "Parked";
  return "Resolved";
}

function WorkComposer({
  pageKey,
  disabled,
  onAdd,
}: {
  pageKey: string;
  disabled: boolean;
  onAdd: DayViewProps["onAddWork"];
}) {
  const [title, setTitle] = useState("");
  const [system, setSystem] = useState("General");
  const [status, setStatus] = useState<WorkStatus>("done");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setTitle("");
    setSystem("General");
    setStatus("done");
  }, [pageKey]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = title.trim();
    if (!next || pending) return;
    setPending(true);
    try {
      await onAdd({ title: next, system: system.trim() || "General", status, detail: "" });
      setTitle("");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <label>
        <span className="sr-only">Status for the new job</span>
        <select value={status} disabled={disabled || pending} onChange={(event) => setStatus(event.target.value as WorkStatus)}>
          {WORK_STATUSES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">System</span>
        <input
          value={system}
          list="systems"
          maxLength={LIMITS.system}
          disabled={disabled || pending}
          autoComplete="off"
          aria-label="System"
          onChange={(event) => setSystem(event.target.value)}
        />
      </label>
      <label className="composer-title">
        <span className="sr-only">Job</span>
        <input
          value={title}
          maxLength={LIMITS.title}
          disabled={disabled || pending}
          autoComplete="off"
          placeholder="Job, defect, or round"
          aria-label="Job, defect, or round"
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <button className="btn" type="submit" disabled={disabled || pending || !title.trim()}>
        Add
      </button>
    </form>
  );
}

function WorkRow({
  work,
  disabled,
  onUpdate,
  onDelete,
  onCarry,
}: {
  work: Work;
  disabled: boolean;
  onUpdate: (work: Work) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onCarry: (id: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(work.title);
  const [system, setSystem] = useState(work.system);
  const [detail, setDetail] = useState(work.detail);
  const [noteOpen, setNoteOpen] = useState(Boolean(work.detail));
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setTitle(work.title);
    setSystem(work.system);
    setDetail(work.detail);
  }, [work.id, work.title, work.system, work.detail]);

  async function save(next: Work) {
    setPending(true);
    try {
      await onUpdate(next);
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="work">
      <label>
        <span className="sr-only">Status for {work.title}</span>
        <select
          className={`status-select status-${work.status}`}
          value={work.status}
          disabled={disabled || pending}
          onChange={(event) => void save({ ...work, title: title.trim() || work.title, system: system.trim() || "General", detail, status: event.target.value as WorkStatus })}
        >
          {WORK_STATUSES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <div className="work-main">
        <input
          className="work-title"
          value={title}
          maxLength={LIMITS.title}
          disabled={disabled || pending}
          aria-label={`Job: ${work.title}`}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => {
            const next = title.trim();
            if (!next) {
              setTitle(work.title);
              return;
            }
            if (next !== work.title) void save({ ...work, title: next, system: system.trim() || "General", detail });
          }}
        />
        <input
          className="work-system"
          value={system}
          list="systems"
          maxLength={LIMITS.system}
          disabled={disabled || pending}
          aria-label={`System for ${work.title}`}
          onChange={(event) => setSystem(event.target.value)}
          onBlur={() => {
            const next = system.trim() || "General";
            setSystem(next);
            if (next !== work.system) void save({ ...work, title: title.trim() || work.title, system: next, detail });
          }}
        />
        {noteOpen && (
          <textarea
            value={detail}
            maxLength={LIMITS.detail}
            disabled={disabled || pending}
            rows={3}
            aria-label={`Note for ${work.title}`}
            placeholder="Detail, measurement, or who is waiting on it."
            onChange={(event) => setDetail(event.target.value)}
            onBlur={() => {
              if (detail !== work.detail) void save({ ...work, title: title.trim() || work.title, system: system.trim() || "General", detail });
            }}
          />
        )}
        <div className="work-actions">
          <button type="button" disabled={disabled || pending} onClick={() => setNoteOpen((open) => !open)}>
            {noteOpen ? "Hide note" : work.detail ? "Note" : "Add note"}
          </button>
          {work.status !== "done" && (
            <button type="button" disabled={disabled || pending} onClick={() => void saveCarry()}>
              Next day
            </button>
          )}
          {confirming ? (
            <>
              <button type="button" className="danger-text" disabled={disabled || pending} onClick={() => void remove()}>
                Confirm remove
              </button>
              <button type="button" disabled={pending} onClick={() => setConfirming(false)}>
                Keep
              </button>
            </>
          ) : (
            <button type="button" disabled={disabled || pending} onClick={() => setConfirming(true)}>
              Remove
            </button>
          )}
        </div>
      </div>
    </li>
  );

  async function saveCarry() {
    setPending(true);
    try {
      await onCarry(work.id);
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    setPending(true);
    try {
      await onDelete(work.id);
    } finally {
      setPending(false);
    }
  }
}

function IdeaCapture({
  pageKey,
  disabled,
  onAdd,
}: {
  pageKey: string;
  disabled: boolean;
  onAdd: (title: string) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setTitle("");
  }, [pageKey]);

  return (
    <form
      className="idea-capture"
      onSubmit={async (event) => {
        event.preventDefault();
        const next = title.trim();
        if (!next || pending) return;
        setPending(true);
        try {
          await onAdd(next);
          setTitle("");
        } finally {
          setPending(false);
        }
      }}
    >
      <label>
        <span className="sr-only">Troubleshooting idea</span>
        <input
          value={title}
          maxLength={LIMITS.title}
          disabled={disabled || pending}
          autoComplete="off"
          placeholder="A fault to think through — captured on this watch"
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <button className="btn secondary" type="submit" disabled={disabled || pending || !title.trim()}>
        Add idea
      </button>
    </form>
  );
}
