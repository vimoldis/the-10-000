import { useSyncExternalStore } from "react";

import type { Base, EditionFilter } from "./shoe";

// What the Find tab is narrowed to. The edition filters travel with the person into a capital's grid.
export type Filters = EditionFilter & { query: string; region: number | null };

let state: Filters = { query: "", region: null, pattern: null, material: null, base: null };
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useFilters(): Filters {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function setFilters(next: Partial<Filters>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Tapping the chosen value again clears it. */
export function toggle<T extends number | Base>(current: T | null, value: T): T | null {
  return current === value ? null : value;
}
