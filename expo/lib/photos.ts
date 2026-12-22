// The fixed photo set. An edition is open only when its main photo exists; every other ID shows "Coming soon".
// The owner's first five are files in assets/editions. Every other hero edition's photos were made once and are
// read from storage, as links the server lists. Nothing here ever makes a photo: looking costs nothing.

import { useSyncExternalStore } from "react";

import { getEditionPhotos } from "./api.gen";
import { closeUpTitles, patternFamily, RELEASED } from "./shoe";

export type PhotoKind = "main" | "heel-tab" | "symbol" | "lace-tag";
export const CLOSE_UPS = ["heel-tab", "symbol", "lace-tag"] as const;

type Source = number;
type Bundled = { main: Source; /** The main photo, smaller, for grids. */ thumb: Source } & Record<(typeof CLOSE_UPS)[number], Source>;

const BUNDLED: Record<string, Bundled> = {
  "3127": {
    main: require("../assets/editions/3127-main.jpg"),
    thumb: require("../assets/editions/3127-thumb.jpg"),
    "heel-tab": require("../assets/editions/3127-heel-tab.jpg"),
    symbol: require("../assets/editions/3127-symbol.jpg"),
    "lace-tag": require("../assets/editions/3127-lace-tag.jpg"),
  },
  "2913": {
    main: require("../assets/editions/2913-main.jpg"),
    thumb: require("../assets/editions/2913-thumb.jpg"),
    "heel-tab": require("../assets/editions/2913-heel-tab.jpg"),
    symbol: require("../assets/editions/2913-symbol.jpg"),
    "lace-tag": require("../assets/editions/2913-lace-tag.jpg"),
  },
  "0040": {
    main: require("../assets/editions/0040-main.jpg"),
    thumb: require("../assets/editions/0040-thumb.jpg"),
    "heel-tab": require("../assets/editions/0040-heel-tab.jpg"),
    symbol: require("../assets/editions/0040-symbol.jpg"),
    "lace-tag": require("../assets/editions/0040-lace-tag.jpg"),
  },
  "7085": {
    main: require("../assets/editions/7085-main.jpg"),
    thumb: require("../assets/editions/7085-thumb.jpg"),
    "heel-tab": require("../assets/editions/7085-heel-tab.jpg"),
    symbol: require("../assets/editions/7085-symbol.jpg"),
    "lace-tag": require("../assets/editions/7085-lace-tag.jpg"),
  },
  "8268": {
    main: require("../assets/editions/8268-main.jpg"),
    thumb: require("../assets/editions/8268-thumb.jpg"),
    "heel-tab": require("../assets/editions/8268-heel-tab.jpg"),
    symbol: require("../assets/editions/8268-symbol.jpg"),
    "lace-tag": require("../assets/editions/8268-lace-tag.jpg"),
  },
};

// "id/kind" → link of a photo in storage. For the first five it replaces the built-in file (a regenerated photo).
let stored: Record<string, string> = {};
let available: readonly string[] = RELEASED.filter((id) => BUNDLED[id] !== undefined);
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function set(next: Record<string, string>) {
  stored = next;
  available = RELEASED.filter((id) => BUNDLED[id] !== undefined || next[`${id}/main`] !== undefined);
  listeners.forEach((l) => l());
}

/** Reads the list of stored photos. Called when the app opens, signed in or not; a failed read keeps what is shown. */
export async function loadPhotos(): Promise<void> {
  try {
    const { photos } = await getEditionPhotos();
    const next: Record<string, string> = {};
    for (const photo of photos) next[`${photo.editionId}/${photo.kind}`] = photo.url;
    set(next);
  } catch {
    // Offline or a preview without a server: the built-in five still show.
  }
}

/** A photo the owner just made again shows at once. */
export function setStoredPhoto(id: string, kind: PhotoKind, url: string) {
  set({ ...stored, [`${id}/${kind}`]: url });
}

/** What to show for one photo of one edition: the stored one, else the built-in file, else nothing yet. */
export function usePhotoSource(id: string, kind: PhotoKind, thumb = false): { uri: string } | number | undefined {
  const uri = useSyncExternalStore(subscribe, () => stored[`${id}/${kind}`], () => stored[`${id}/${kind}`]);
  if (uri) return { uri };
  const bundled = BUNDLED[id];
  if (!bundled) return undefined;
  return kind === "main" && thumb ? bundled.thumb : bundled[kind];
}

/** The editions people can open today, in order: the owner's five, then A to Z. Re-renders as photos arrive. */
export function useAvailable(): readonly string[] {
  return useSyncExternalStore(subscribe, () => available, () => available);
}

/** The editions that ship inside the app and are open before anything is read. */
export const BUILT_IN: readonly string[] = available;

/** Whether an edition can be opened: a hero edition with its main photo, or a pattern edition whose photo is stored. */
export function isAvailable(id: string): boolean {
  return available.includes(id) || (patternFamily(id) !== null && stored[`${id}/main`] !== undefined);
}

/** Another open edition than the ones given, or null when there is none. */
export function randomAvailable(not: readonly string[] = []): string | null {
  const rest = available.filter((id) => !not.includes(id));
  return rest.length ? rest[Math.floor(Math.random() * rest.length)] : null;
}

export { closeUpTitles };
