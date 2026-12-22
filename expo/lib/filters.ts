import { useSyncExternalStore } from "react";

import type { WorldPart } from "./shoe";

// What the Find tab is narrowed to: the search text and the "Part of the world" (null is "All").
// Pattern, material and colour placement are not here: a capital's edition chooser holds them itself.
export type Filters = { query: string; part: WorldPart | null };

let state: Filters = { query: "", part: null };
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
