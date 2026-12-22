import { useSyncExternalStore } from "react";

import { AVAILABLE } from "./photos";

export { getMyPair, setMyPair, useMyPair } from "./account";

// The two pairs on the Compare tab; they stay put while the person looks elsewhere.
let compare: string[] = AVAILABLE.slice(0, 2);
const listeners = new Set<() => void>();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useComparePair(): string[] {
  return useSyncExternalStore(subscribe, () => compare, () => compare);
}

export function setComparePair(pair: string[]) {
  compare = pair;
  listeners.forEach((l) => l());
}
