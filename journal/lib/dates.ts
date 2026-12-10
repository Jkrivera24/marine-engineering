export function todayISO(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function formatDate(iso: string, today = todayISO()): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const formatted = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
  if (iso === today) return `Today · ${formatted}`;
  if (year !== Number(today.slice(0, 4))) return `${formatted} ${year}`;
  return formatted;
}

/** Watch the clock is in now, using four-hour sea watches. */
export function watchForNow(now = new Date()): "00-04" | "04-08" | "08-12" | "12-16" | "16-20" | "20-24" {
  const start = Math.floor(now.getHours() / 4) * 4;
  const end = start + 4;
  return `${String(start).padStart(2, "0")}-${String(end).padStart(2, "0")}` as
    | "00-04"
    | "04-08"
    | "08-12"
    | "12-16"
    | "16-20"
    | "20-24";
}
