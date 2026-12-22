import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { ApiError, getMe, regeneratePhoto, setMyPair as saveMyPair } from "./api.gen";

// What the signed-in account holds: the picked pair, whether this is the owner, and the regenerated photos.
// The server decides all three; the app only shows them.

export type PhotoKind = "main" | "heel-tab" | "symbol" | "lace-tag";

type State = {
  /** The signed-in person, or null while signed out. */
  userId: string | null;
  email: string | null;
  canRegenerate: boolean;
  myPair: string | null;
  /** "id/kind" → link of a regenerated photo that replaces the built-in one. */
  photos: Record<string, string>;
};

const EMPTY: State = { userId: null, email: null, canRegenerate: false, myPair: null, photos: {} };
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

/** Called when someone signs in: reads their account. A failed read leaves the built-in photos and no pick. */
export async function loadAccount(userId: string): Promise<void> {
  if (state.userId !== userId) set({ ...EMPTY, userId });
  try {
    const me = await getMe();
    if (state.userId !== userId) return;
    const photos: Record<string, string> = {};
    for (const photo of me.photos) photos[`${photo.editionId}/${photo.kind}`] = photo.url;
    set({ email: me.email, canRegenerate: me.canRegenerate, myPair: state.myPair ?? me.myPair, photos });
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

/** The regenerated photo for this image, when the owner has made one. */
export function usePhotoOverride(id: string, kind: PhotoKind): string | undefined {
  return use((s) => s.photos[`${id}/${kind}`]);
}

/** Owner only, and the server checks it: makes one photo again. Returns a line to show when it did not work. */
export async function regenerate(id: string, kind: PhotoKind): Promise<string | null> {
  try {
    const photo = await regeneratePhoto({ editionId: id, kind });
    set({ photos: { ...state.photos, [`${id}/${kind}`]: photo.url } });
    return null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      set({ canRegenerate: false });
      return "Only the owner's account can regenerate photos.";
    }
    return "The new photo couldn't be made. Try again.";
  }
}
