// Week helpers. Week 1 is the first 7 days after idea.createdAt. Used everywhere.
const DAY = 24 * 60 * 60 * 1000;

/** Start of the local calendar day for an ISO date or Date. */
function dayStart(d: string | Date): number {
  const x = typeof d === 'string' ? new Date(d.length === 10 ? `${d}T00:00:00` : d) : new Date(d);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
}

/** Week number (1-based) of `date` counted from `createdAt`. Dates before the start count as week 1. */
export function weekOf(createdAt: string, date: string | Date): number {
  const diff = Math.floor((dayStart(date) - dayStart(createdAt)) / DAY);
  return Math.max(1, Math.floor(diff / 7) + 1);
}

/** Today as YYYY-MM-DD in local time. */
export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** YYYY-MM-DD for a date `days` away from `from`. */
export function shiftDays(from: Date, days: number): string {
  return todayISO(new Date(from.getTime() + days * DAY));
}

/** Short label like "Dec 7". */
export function shortDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
