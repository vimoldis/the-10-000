import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { cleanId, decode } from "./shoe";

// What this phone remembers: the pair picked as "My pair" and the number last on the dial.
const MY_PAIR = "the10000.my-pair";
const CURRENT = "the10000.current-id";

type State = { myPair: string | null; current: string; touched: boolean };
let state: State = { myPair: null, current: "3147", touched: false };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

AsyncStorage.multiGet([MY_PAIR, CURRENT])
  .then(([[, mine], [, current]]) => {
    const next: Partial<State> = {};
    if (mine && decode(mine)) next.myPair = mine;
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
