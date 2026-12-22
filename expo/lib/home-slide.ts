import { useSyncExternalStore } from "react";

/** The edition the logo always leads to: Seoul. */
export const HOME_EDITION = "3127";

let requests = 0;
let entered = false;

/** Whether the opening page has been passed since the app started; until then home leads to it. */
export function hasEntered(): boolean {
  return entered;
}
const listeners = new Set<() => void>();

/** Asks the home slider to show the Seoul edition; the logo calls it on every tap. */
export function showHomeEdition(): void {
  entered = true;
  requests += 1;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const read = () => requests;

/** How many times the logo has asked for home; the slider turns to Seoul each time it grows. */
export function useHomeRequests(): number {
  return useSyncExternalStore(subscribe, read, read);
}
