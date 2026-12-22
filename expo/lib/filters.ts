import { useSyncExternalStore } from "react";

import type { EditionFilter } from "./shoe";

// What the Find tab is narrowed to. The edition filters travel with the person into a capital's grid.
// Several regions can be on at once; Pattern, Material and Base hold one choice each. An empty list means any.
export type Filters = EditionFilter & { query: string; regions: readonly number[] };

const NONE = { regions: [], patterns: [], materials: [], bases: [] } as const;

let state: Filters = { query: "", ...NONE };
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useFilters(): Filters {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function getFilters(): Filters {
  return state;
}

export function setFilters(next: Partial<Filters>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** "Clear": every filter button off. The search text stays. */
export function clearFilters() {
  setFilters(NONE);
}

/** Tapping a button turns its value on, tapping it again turns it off; the others stay as they are. */
export function toggle<T>(chosen: readonly T[], value: T): T[] {
  return chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value];
}

/** One choice per group: tapping another button moves the choice to it, tapping the active one turns it off. */
export function choose<T>(chosen: readonly T[], value: T): T[] {
  return chosen.includes(value) ? [] : [value];
}
