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
  "2913": {
    main: require("../assets/editions/2913-main.jpg"),
    thumb: require("../assets/editions/2913-thumb.jpg"),
    closeUps: [
      { key: "heel-tab", source: require("../assets/editions/2913-heel-tab.jpg") },
      { key: "symbol", source: require("../assets/editions/2913-symbol.jpg") },
      { key: "lace-tag", source: require("../assets/editions/2913-lace-tag.jpg") },
    ],
  },
  "0040": {
    main: require("../assets/editions/0040-main.jpg"),
    thumb: require("../assets/editions/0040-thumb.jpg"),
    closeUps: [
      { key: "heel-tab", source: require("../assets/editions/0040-heel-tab.jpg") },
      { key: "symbol", source: require("../assets/editions/0040-symbol.jpg") },
      { key: "lace-tag", source: require("../assets/editions/0040-lace-tag.jpg") },
    ],
  },
  "7085": {
    main: require("../assets/editions/7085-main.jpg"),
    thumb: require("../assets/editions/7085-thumb.jpg"),
    closeUps: [
      { key: "heel-tab", source: require("../assets/editions/7085-heel-tab.jpg") },
      { key: "symbol", source: require("../assets/editions/7085-symbol.jpg") },
      { key: "lace-tag", source: require("../assets/editions/7085-lace-tag.jpg") },
    ],
  },
  "8268": {
    main: require("../assets/editions/8268-main.jpg"),
    thumb: require("../assets/editions/8268-thumb.jpg"),
    closeUps: [
      { key: "heel-tab", source: require("../assets/editions/8268-heel-tab.jpg") },
      { key: "symbol", source: require("../assets/editions/8268-symbol.jpg") },
      { key: "lace-tag", source: require("../assets/editions/8268-lace-tag.jpg") },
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
