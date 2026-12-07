// Load, save, export and import the app state in localStorage, validated with zod.
// Browser only (uses window.localStorage); the schema itself lives in schema.ts.
import { StateSchema, STATE_VERSION } from './schema';
import type { State } from './types';

export const KEY = 'killswitch:v1';
export const BACKUP_KEY = 'killswitch:backup';

export type LoadResult = { state: State | null; error: string | null };

/** Parse and validate any JSON text as a State. */
export function parseState(text: string): { state: State | null; error: string | null } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { state: null, error: 'This file is not valid JSON.' };
  }
  const res = StateSchema.safeParse(raw);
  if (!res.success) {
    const first = res.error.issues[0];
    return { state: null, error: `This is not Kill Switch data (${first?.path.join('.') || 'root'}: ${first?.message}).` };
  }
  return { state: res.data, error: null };
}

/** Load the saved state. If it is invalid, back it up and start empty instead of crashing. */
export function loadState(): LoadResult {
  if (typeof window === 'undefined') return { state: null, error: null };
  let text: string | null = null;
  try {
    text = window.localStorage.getItem(KEY);
  } catch {
    return { state: null, error: 'Your browser blocks storage, so data will not be saved.' };
  }
  if (!text) return { state: null, error: null };
  const { state, error } = parseState(text);
  if (state) return { state, error: null };
  try {
    window.localStorage.setItem(BACKUP_KEY, text);
    window.localStorage.removeItem(KEY);
  } catch { /* ignore */ }
  return { state: null, error: `Saved data was broken, so we kept a backup and started fresh. ${error ?? ''}`.trim() };
}

/** Save the state with a fresh updatedAt. Returns the saved state. */
export function saveState(state: State): State {
  const next = { ...state, version: STATE_VERSION, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* storage full or blocked: the app keeps working in memory */ }
  return next;
}

export function clearState() {
  try {
    window.localStorage.removeItem(KEY);
  } catch { /* ignore */ }
}

/** Download the state as a JSON file. */
export function downloadState(state: State, filename = 'killswitch.json') {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Read a picked file and validate it. */
export async function readStateFile(file: File) {
  if (file.size > 2_000_000) return { state: null, error: 'This file is too big to be Kill Switch data.' };
  return parseState(await file.text());
}

/** New id for logs, signals and criteria. */
export function uid(prefix = 'id') {
  const r = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${r}`;
}

/**
 * Other ideas you are not working on right now. The active idea always stays in KEY (the file Claude reads);
 * switching swaps one in and puts the current one here. Each entry is validated on load.
 */
export const SHELF_KEY = 'killswitch:shelf';

export function loadShelf(): State[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SHELF_KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((x) => {
      const r = StateSchema.safeParse(x);
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
}

export function saveShelf(list: State[]) {
  try {
    window.localStorage.setItem(SHELF_KEY, JSON.stringify(list));
  } catch { /* ignore */ }
  return list;
}
