import type { IdeaStatus, WatchId, WorkStatus } from "./types";

export const WATCHES: { id: WatchId; label: string }[] = [
  { id: "day", label: "Day work" },
  { id: "00-04", label: "00–04" },
  { id: "04-08", label: "04–08" },
  { id: "08-12", label: "08–12" },
  { id: "12-16", label: "12–16" },
  { id: "16-20", label: "16–20" },
  { id: "20-24", label: "20–24" },
];

export const WORK_STATUSES: { id: WorkStatus; label: string }[] = [
  { id: "planned", label: "Planned" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
  { id: "carried", label: "Carried over" },
  { id: "blocked", label: "Blocked" },
];

export const IDEA_STATUSES: { id: IdeaStatus; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "testing", label: "Testing" },
  { id: "parked", label: "Parked" },
  { id: "resolved", label: "Resolved" },
];

export const SUGGESTED_SYSTEMS = [
  "General",
  "Main engine",
  "Aux engine",
  "Boiler",
  "Fuel",
  "Lube oil",
  "Cooling water",
  "Compressed air",
  "Purifier",
  "Pumps",
  "Steering",
  "Electrical",
  "Automation",
  "Ventilation",
  "Deck machinery",
];

export const LIMITS = {
  title: 180,
  system: 48,
  detail: 4000,
  voyage: 240,
  note: 8000,
};

export const CAPS = {
  days: 2500,
  worksPerDay: 80,
  ideas: 800,
};

export function watchLabel(id: string): string {
  return WATCHES.find((watch) => watch.id === id)?.label ?? id;
}

export function workStatusLabel(id: string): string {
  return WORK_STATUSES.find((status) => status.id === id)?.label ?? id;
}

export function ideaStatusLabel(id: string): string {
  return IDEA_STATUSES.find((status) => status.id === id)?.label ?? id;
}

export function isWatch(value: string): value is WatchId {
  return WATCHES.some((watch) => watch.id === value);
}

export function isWorkStatus(value: string): value is WorkStatus {
  return WORK_STATUSES.some((status) => status.id === value);
}

export function isIdeaStatus(value: string): value is IdeaStatus {
  return IDEA_STATUSES.some((status) => status.id === value);
}
