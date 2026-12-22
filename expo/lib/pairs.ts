import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { AVAILABLE, isAvailable } from "./photos";

// What this phone remembers: the pair picked as "My pair".
const MY_PAIR = "the10000.my-pair";

type State = { myPair: string | null; compare: string[] };
let state: State = { myPair: null, compare: AVAILABLE.slice(0, 2) };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

AsyncStorage.getItem(MY_PAIR)
  .then((mine) => {
    // A pick made before storage answered wins over the saved one.
    if (mine && isAvailable(mine) && state.myPair === null) set({ myPair: mine });
  })
  .catch(() => {});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useMyPair(): string | null {
  return useSyncExternalStore(subscribe, () => state.myPair, () => state.myPair);
}

export function getMyPair(): string | null {
  return state.myPair;
}

export function setMyPair(id: string | null) {
  set({ myPair: id });
  (id ? AsyncStorage.setItem(MY_PAIR, id) : AsyncStorage.removeItem(MY_PAIR)).catch(() => {});
}

/** The two pairs on the Compare tab; they stay put while the person looks elsewhere. */
export function useComparePair(): string[] {
  return useSyncExternalStore(subscribe, () => state.compare, () => state.compare);
}

export function setComparePair(pair: string[]) {
  set({ compare: pair });
}
