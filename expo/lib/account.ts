import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { ApiError, getMe, regeneratePhoto, setMyPair as saveMyPair } from "./api.gen";
import { type PhotoKind, setStoredPhoto } from "./photos";

// What the signed-in account holds: the picked pair and whether this is the owner.
// The server decides both; the app only shows them. Photos are read without an account (lib/photos.ts).

export type { PhotoKind };

type State = {
  /** The signed-in person, or null while signed out. */
  userId: string | null;
  email: string | null;
  canRegenerate: boolean;
  myPair: string | null;
};

const EMPTY: State = { userId: null, email: null, canRegenerate: false, myPair: null };
// The pick made on this phone before accounts existed; moved to the account once, then removed.
const DEVICE_PAIR = "the10000.my-pair";

let state: State = EMPTY;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function use<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => pick(state), () => pick(state));
}

/** Called when someone signs in: reads their account. A failed read leaves no pick. */
export async function loadAccount(userId: string): Promise<void> {
  if (state.userId !== userId) set({ ...EMPTY, userId });
  try {
    const me = await getMe();
    if (state.userId !== userId) return;
    set({ email: me.email, canRegenerate: me.canRegenerate, myPair: state.myPair ?? me.myPair });
    if (!me.myPair) {
      const onDevice = await AsyncStorage.getItem(DEVICE_PAIR).catch(() => null);
      if (onDevice && /^\d{4}$/.test(onDevice) && state.userId === userId && !state.myPair) await setMyPair(onDevice);
    }
    AsyncStorage.removeItem(DEVICE_PAIR).catch(() => {});
  } catch {
    // Offline or a preview without a server: the app still shows the pairs.
  }
}

/** Called on sign-out: nothing of the account stays on screen. */
export function clearAccount() {
  set(EMPTY);
}

/** Whether someone is signed in. Browsing needs no account; picking a pair does. */
export function useSignedIn(): boolean {
  return use((s) => s.userId !== null);
}

export function isSignedIn(): boolean {
  return state.userId !== null;
}

export function useAccountEmail(): string | null {
  return use((s) => s.email);
}

export function useCanRegenerate(): boolean {
  return use((s) => s.canRegenerate);
}

export function useMyPair(): string | null {
  return use((s) => s.myPair);
}

export function getMyPair(): string | null {
  return state.myPair;
}

/** Shows the pick at once and saves it to the account; false when the save failed and the pick was put back. */
export async function setMyPair(id: string | null): Promise<boolean> {
  const before = state.myPair;
  set({ myPair: id });
  try {
    await saveMyPair({ pairId: id });
    return true;
  } catch {
    if (state.myPair === id) set({ myPair: before });
    return false;
  }
}

/** Owner only, and the server checks it: makes one photo again. Returns a line to show when it did not work. */
export async function regenerate(id: string, kind: PhotoKind): Promise<string | null> {
  try {
    const photo = await regeneratePhoto({ editionId: id, kind });
    setStoredPhoto(id, kind, photo.url);
    return null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      set({ canRegenerate: false });
      return "Only the owner's account can regenerate photos.";
    }
    return "The new photo couldn't be made. Try again.";
  }
}
