import { useSyncExternalStore } from "react";

import type { EditionFilter, WorldPart } from "./shoe";

// What the Find tab is narrowed to. The edition filters travel with the person into a capital's edition chooser.
// Pattern, Material and Colour placement hold one choice each: an empty list means none is chosen.
// `part` is the Find tab's "Part of the world": null is "All".
export type Filters = EditionFilter & { query: string; part: WorldPart | null };

const NONE = { part: null, patterns: [], materials: [], bases: [] } as const;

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

/** One choice per group: tapping another button moves the choice to it, tapping the active one turns it off. */
export function choose<T>(chosen: readonly T[], value: T): T[] {
  return chosen.includes(value) ? [] : [value];
}
