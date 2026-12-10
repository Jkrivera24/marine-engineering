"use client";

import { useEffect, useRef, useState } from "react";
import { IDEA_STATUSES, LIMITS, ideaStatusLabel, watchLabel } from "../lib/constants";
import { formatDate } from "../lib/dates";
import type { Idea, IdeaStatus } from "../lib/types";

export type IdeaDraft = {
  title: string;
  system: string;
  symptom: string;
  hypothesis: string;
  nextCheck: string;
  finding: string;
  status: IdeaStatus;
};

export default function IdeasView({
  ideas,
  truncated,
  focusId,
  focusNonce,
  ideasPending,
  disabled,
  onCreate,
  onUpdate,
  onDelete,
  onOpenDay,
}: {
  ideas: Idea[];
  truncated: boolean;
  focusId: string | null;
  focusNonce: number;
  ideasPending: boolean;
  disabled: boolean;
  onCreate: (draft: IdeaDraft) => Promise<void>;
  onUpdate: (idea: Idea) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onOpenDay: (idea: Idea) => void;
}) {
  const [filter, setFilter] = useState<IdeaStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(focusId);
  const seenFocus = useRef(0);
  const visible = ideas.filter((idea) => filter === "all" || idea.status === filter);

  useEffect(() => {
    if (!focusId || !ideas.some((idea) => idea.id === focusId)) return;
    if (seenFocus.current === focusNonce) return;
    seenFocus.current = focusNonce;
    setExpanded(focusId);
    setFilter("all");
    const frame = requestAnimationFrame(() => {
      document.getElementById(`idea-${focusId}`)?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusId, focusNonce, ideas]);

  return (
    <section className="sheet" aria-labelledby="ideas-title">
      <header className="sheet-head">
        <p className="eyebrow">Fault book</p>
        <div>
          <h2 id="ideas-title">Troubleshooting ideas</h2>
          <p className="watch-name">Keep a hunch until it is proved, parked, or handed on.</p>
        </div>
      </header>

      <IdeaForm disabled={disabled} onCreate={onCreate} />

      <div className="filters" role="toolbar" aria-label="Filter ideas">
        <FilterButton current={filter} id="all" count={ideas.length} onClick={setFilter} label="All" />
        {IDEA_STATUSES.map((status) => (
          <FilterButton
            key={status.id}
            current={filter}
            id={status.id}
            count={ideas.filter((idea) => idea.status === status.id).length}
            onClick={setFilter}
            label={status.label}
          />
        ))}
      </div>

      {ideas.length === 0 && truncated === false && visible.length === 0 && filter === "all" && ideasPending ? (
        <p className="empty">Opening the fault book…</p>
      ) : visible.length === 0 ? (
        <p className="empty">
          {ideas.length === 0
            ? "Nothing here yet. Capture a symptom and the check that would prove it."
            : "Nothing in this filter."}
        </p>
      ) : (
        <ul className="idea-list">
          {visible.map((idea) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              expanded={expanded === idea.id}
              disabled={disabled}
              onToggle={() => setExpanded((current) => (current === idea.id ? null : idea.id))}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onOpenDay={onOpenDay}
            />
          ))}
        </ul>
      )}
      {truncated && <p className="footnote">Showing the 300 most recently updated ideas.</p>}
    </section>
  );
}

function FilterButton({
  current,
  id,
  count,
  label,
  onClick,
}: {
  current: IdeaStatus | "all";
  id: IdeaStatus | "all";
  count: number;
  label: string;
  onClick: (id: IdeaStatus | "all") => void;
}) {
  return (
    <button type="button" className="chip" aria-pressed={current === id} onClick={() => onClick(id)}>
      {label}
      <span>{count}</span>
    </button>
  );
}

function IdeaForm({ disabled, onCreate }: { disabled: boolean; onCreate: (draft: IdeaDraft) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState<IdeaDraft>({
    title: "",
    system: "General",
    symptom: "",
    hypothesis: "",
    nextCheck: "",
    finding: "",
    status: "open",
  });

  function patch(partial: Partial<IdeaDraft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  return (
    <form
      className="idea-form"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!draft.title.trim() || pending) return;
        setPending(true);
        try {
          await onCreate({ ...draft, title: draft.title.trim(), system: draft.system.trim() || "General" });
          setDraft({ title: "", system: "General", symptom: "", hypothesis: "", nextCheck: "", finding: "", status: "open" });
          setOpen(false);
        } finally {
          setPending(false);
        }
      }}
    >
      <label>
        <span className="sr-only">Idea</span>
        <input
          value={draft.title}
          maxLength={LIMITS.title}
          disabled={disabled || pending}
          autoComplete="off"
          placeholder="Jot a troubleshooting idea"
          onChange={(event) => patch({ title: event.target.value })}
        />
      </label>
      {open && (
        <div className="idea-fields">
          <label>
            <span>System</span>
            <input
              value={draft.system}
              list="systems"
              maxLength={LIMITS.system}
              disabled={disabled || pending}
              autoComplete="off"
              onChange={(event) => patch({ system: event.target.value })}
            />
          </label>
          <label>
            <span>Symptom</span>
            <textarea
              value={draft.symptom}
              maxLength={LIMITS.detail}
              disabled={disabled || pending}
              rows={2}
              placeholder="What you saw, heard, or trended."
              onChange={(event) => patch({ symptom: event.target.value })}
            />
          </label>
          <label>
            <span>Idea</span>
            <textarea
              value={draft.hypothesis}
              maxLength={LIMITS.detail}
              disabled={disabled || pending}
              rows={2}
              placeholder="What you think is going on."
              onChange={(event) => patch({ hypothesis: event.target.value })}
            />
          </label>
          <label>
            <span>Next check</span>
            <textarea
              value={draft.nextCheck}
              maxLength={LIMITS.detail}
              disabled={disabled || pending}
              rows={2}
              placeholder="The measurement or inspection that would prove it."
              onChange={(event) => patch({ nextCheck: event.target.value })}
            />
          </label>
        </div>
      )}
      <div className="form-actions">
        <button className="text-btn" type="button" onClick={() => setOpen((value) => !value)}>
          {open ? "Title only" : "Add detail"}
        </button>
        <button className="btn" type="submit" disabled={disabled || pending || !draft.title.trim()}>
          Save idea
        </button>
      </div>
    </form>
  );
}

function IdeaCard({
  idea,
  expanded,
  disabled,
  onToggle,
  onUpdate,
  onDelete,
  onOpenDay,
}: {
  idea: Idea;
  expanded: boolean;
  disabled: boolean;
  onToggle: () => void;
  onUpdate: (idea: Idea) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onOpenDay: (idea: Idea) => void;
}) {
  const [draft, setDraft] = useState(idea);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setDraft(idea);
  }, [idea]);

  async function commit(next: Idea) {
    if (
      next.title === idea.title &&
      next.system === idea.system &&
      next.symptom === idea.symptom &&
      next.hypothesis === idea.hypothesis &&
      next.nextCheck === idea.nextCheck &&
      next.finding === idea.finding &&
      next.status === idea.status
    ) {
      return;
    }
    const title = next.title.trim();
    if (!title) {
      setDraft(idea);
      return;
    }
    setPending(true);
    try {
      await onUpdate({ ...next, title, system: next.system.trim() || "General" });
    } finally {
      setPending(false);
    }
  }

  return (
    <li id={`idea-${idea.id}`} className="idea" data-status={idea.status}>
      <div className="idea-top">
        <span className={`pill status-${idea.status}`}>{ideaStatusLabel(idea.status)}</span>
        <span className="idea-system">{idea.system}</span>
        {idea.logDate && idea.watch ? (
          <button type="button" className="text-btn" onClick={() => onOpenDay(idea)}>
            {formatDate(idea.logDate)} · {watchLabel(idea.watch)}
          </button>
        ) : (
          <span className="muted">Not tied to a watch</span>
        )}
      </div>
      <button type="button" className="idea-title" aria-expanded={expanded} onClick={onToggle}>
        {idea.title}
      </button>
      {!expanded && <IdeaFacts idea={idea} />}
      {expanded && (
        <div className="idea-fields">
          <label>
            <span>Title</span>
            <input
              value={draft.title}
              maxLength={LIMITS.title}
              disabled={disabled || pending}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft })}
            />
          </label>
          <label>
            <span>System</span>
            <input
              value={draft.system}
              list="systems"
              maxLength={LIMITS.system}
              disabled={disabled || pending}
              onChange={(event) => setDraft({ ...draft, system: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft, system: draft.system.trim() || "General" })}
            />
          </label>
          <label>
            <span>Status</span>
            <select
              value={draft.status}
              disabled={disabled || pending}
              onChange={(event) => {
                const status = event.target.value as IdeaStatus;
                const next = { ...draft, status };
                setDraft(next);
                void commit({ ...idea, ...next });
              }}
            >
              {IDEA_STATUSES.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Symptom</span>
            <textarea
              value={draft.symptom}
              maxLength={LIMITS.detail}
              rows={2}
              disabled={disabled || pending}
              onChange={(event) => setDraft({ ...draft, symptom: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft })}
            />
          </label>
          <label>
            <span>Idea</span>
            <textarea
              value={draft.hypothesis}
              maxLength={LIMITS.detail}
              rows={2}
              disabled={disabled || pending}
              onChange={(event) => setDraft({ ...draft, hypothesis: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft })}
            />
          </label>
          <label>
            <span>Next check</span>
            <textarea
              value={draft.nextCheck}
              maxLength={LIMITS.detail}
              rows={2}
              disabled={disabled || pending}
              onChange={(event) => setDraft({ ...draft, nextCheck: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft })}
            />
          </label>
          <label>
            <span>What you found</span>
            <textarea
              value={draft.finding}
              maxLength={LIMITS.detail}
              rows={2}
              disabled={disabled || pending}
              placeholder="Leave this until the fault is proved."
              onChange={(event) => setDraft({ ...draft, finding: event.target.value })}
              onBlur={() => void commit({ ...idea, ...draft })}
            />
          </label>
          <div className="work-actions">
            {confirming ? (
              <>
                <button type="button" className="danger-text" disabled={pending} onClick={() => void remove()}>
                  Confirm remove
                </button>
                <button type="button" disabled={pending} onClick={() => setConfirming(false)}>
                  Keep
                </button>
              </>
            ) : (
              <button type="button" disabled={pending} onClick={() => setConfirming(true)}>
                Remove idea
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );

  async function remove() {
    setPending(true);
    try {
      await onDelete(idea.id);
    } finally {
      setPending(false);
    }
  }
}

function IdeaFacts({ idea }: { idea: Idea }) {
  const facts = [
    ["Symptom", idea.symptom],
    ["Idea", idea.hypothesis],
    ["Next check", idea.nextCheck],
    ["Found", idea.finding],
  ].filter(([, value]) => value.trim());
  if (facts.length === 0) return null;
  return (
    <dl className="facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
