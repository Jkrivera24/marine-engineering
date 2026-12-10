import "server-only";
import { CAPS, isIdeaStatus, isWatch, isWorkStatus, LIMITS } from "./constants";
import type { IdeaStatus, WatchId, WorkStatus } from "./types";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

/** Refuse cross-site mutations. Same-origin fetches and address-bar requests stay allowed. */
export function rejectCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return json({ error: "That request was refused." }, 403);
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return json({ error: "That request was refused." }, 403);
  return null;
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > 100_000) {
    throw new HttpError(400, "That entry is too large.");
  }
  let text: string;
  try {
    text = await request.text();
  } catch {
    throw new HttpError(400, "Could not read that entry.");
  }
  if (text.length > 100_000) throw new HttpError(400, "That entry is too large.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, "Could not read that entry.");
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Could not read that entry.");
  }
  return value as Record<string, unknown>;
}

export function clip(value: unknown, max: number, label: string): string {
  if (value == null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${label} should be text.`);
  const clean = value.replace(/\0/g, "").trim();
  if (clean.length > max) throw new HttpError(400, `${label} is too long.`);
  return clean;
}

export function assertDate(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, "Enter a real date.");
  }
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1990 || year > 2100) throw new HttpError(400, "Enter a real date.");
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new HttpError(400, "Enter a real date.");
  }
  return value;
}

export function assertWatch(value: unknown): WatchId {
  if (typeof value !== "string" || !isWatch(value)) throw new HttpError(400, "Choose a watch.");
  return value;
}

export function assertId(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    throw new HttpError(400, "That record is not on this journal.");
  }
  return value.toLowerCase();
}

export function assertWorkStatus(value: unknown): WorkStatus {
  if (typeof value !== "string" || !isWorkStatus(value)) throw new HttpError(400, "Choose a work status.");
  return value;
}

export function assertIdeaStatus(value: unknown): IdeaStatus {
  if (typeof value !== "string" || !isIdeaStatus(value)) throw new HttpError(400, "Choose an idea status.");
  return value;
}

export function systemOf(value: unknown): string {
  const text = clip(value, LIMITS.system, "System");
  return text || "General";
}

export function likePattern(value: string): string {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export function flag(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

export function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

export function capMessage(kind: "days" | "works" | "ideas"): string {
  if (kind === "days") return "This journal has as many pages as it can hold.";
  if (kind === "works") return `This page already has ${CAPS.worksPerDay} jobs. Move some on before adding more.`;
  return "The idea list is full. Resolve or remove some before adding more.";
}
