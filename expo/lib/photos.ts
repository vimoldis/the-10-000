// The fixed photo set. An edition is open only when its photos are here; every other ID shows "Coming soon".
// Photos are files in assets/editions, made once and never generated inside the app.

import { closeUpTitles, RELEASED } from "./shoe";

type Source = number;
export type EditionPhotos = {
  main: Source;
  /** The main photo, smaller, for grids. */
  thumb: Source;
  closeUps: { key: "heel-tab" | "symbol" | "lace-tag"; source: Source }[];
};

const PHOTOS: Record<string, EditionPhotos> = {
  "3127": {
    main: require("../assets/editions/3127-main.jpg"),
    thumb: require("../assets/editions/3127-thumb.jpg"),
    closeUps: [
      { key: "heel-tab", source: require("../assets/editions/3127-heel-tab.jpg") },
      { key: "symbol", source: require("../assets/editions/3127-symbol.jpg") },
      { key: "lace-tag", source: require("../assets/editions/3127-lace-tag.jpg") },
    ],
  },
};

export function photosOf(id: string): EditionPhotos | undefined {
  return RELEASED.includes(id) ? PHOTOS[id] : undefined;
}

/** The editions people can open today, in the owner's order. */
export const AVAILABLE: readonly string[] = RELEASED.filter((id) => PHOTOS[id] !== undefined);

export function isAvailable(id: string): boolean {
  return AVAILABLE.includes(id);
}

/** Another open edition than the ones given, or null when there is none. */
export function randomAvailable(not: readonly string[] = []): string | null {
  const rest = AVAILABLE.filter((id) => !not.includes(id));
  return rest.length ? rest[Math.floor(Math.random() * rest.length)] : null;
}

export { closeUpTitles };
