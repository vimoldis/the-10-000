import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { AVAILABLE, isAvailable } from "./photos";
import { cleanId } from "./shoe";

// What this phone remembers: the pair picked as "My pair" and the number last on the dial.
const MY_PAIR = "the10000.my-pair";
const CURRENT = "the10000.current-id";

type State = { myPair: string | null; current: string; touched: boolean; compare: string[] };
let state: State = { myPair: null, current: AVAILABLE[0] ?? "", touched: false, compare: AVAILABLE.slice(0, 2) };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

AsyncStorage.multiGet([MY_PAIR, CURRENT])
  .then(([[, mine], [, current]]) => {
    const next: Partial<State> = {};
    if (mine && isAvailable(mine)) next.myPair = mine;
    // The number typed before storage answered wins over the saved one.
    if (!state.touched && current && cleanId(current) === current) next.current = current;
    set(next);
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

export function useCurrentId(): string {
  return useSyncExternalStore(subscribe, () => state.current, () => state.current);
}

export function setCurrentId(id: string) {
  set({ current: id, touched: true });
  AsyncStorage.setItem(CURRENT, id).catch(() => {});
}

/** The pairs on the Compare tab (two, or fewer while few editions are open); they stay put while the person looks elsewhere. */
export function useComparePair(): string[] {
  return useSyncExternalStore(subscribe, () => state.compare, () => state.compare);
}

export function setComparePair(pair: string[]) {
  set({ compare: pair });
}
