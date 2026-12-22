// The words that describe one edition's product photo, built from its ID. Pure text: nothing here calls a service.

import type { Shoe } from "./shoe";

const FINISH = {
  Leather: "smooth full-grain leather with visible grain",
  Suede: "soft suede with a visible brushed nap",
  Canvas: "tightly woven canvas with a visible weave",
  Mesh: "breathable engineered mesh with a visible knit",
  Reflective: "silver-grey reflective material that catches the studio light",
} as const;

const PATTERN = {
  Stripes: "fine diagonal stripes",
  Dots: "a fine dot grid",
  Topography: "fine topographic contour lines",
  Waves: "fine wave lines",
  Grid: "a fine square grid",
  // Plain: clean overlays with no print at all.
  Plain: null,
  Splatter: "paint splatter",
  "City noise": "a dense city-noise texture of small blocks",
  Check: "a small checkerboard",
  Gradient: "a smooth gradient fade",
} as const;

export const PHOTO_NEGATIVE =
  "No people, no hands, no extra shoes, no extra logos, no flags, no three stripes, no trefoil, no shell toe, " +
  "no warped or melting shape, no wrong silhouette (no high-tops, no Jordans, no Dunks), no numbers, no misspelled text.";

// Tongue labels the owner worded herself.
const TONGUE: Record<string, string> = { "82": "CDMX · CIUDAD DE MÉXICO" };

/** The tongue label: the capital in capitals, then the local name when it is written differently. */
export function tongueLabel(shoe: Shoe): string {
  const { code, name, localName } = shoe.capital;
  if (TONGUE[code]) return TONGUE[code];
  const upper = name.toUpperCase();
  return localName.toUpperCase() === upper ? upper : `${upper} · ${localName}`;
}

function parts(shoe: Shoe) {
  const { accent, localName, symbol } = shoe.capital;
  const white = "white";
  return {
    base: shoe.accentBase ? accent : white,
    overlay: shoe.accentBase ? white : accent,
    // The pattern is drawn in the colour the overlay is not, so it shows on either.
    patternColour: shoe.accentBase ? accent : white,
    finish: FINISH[shoe.material],
    pattern: PATTERN[shoe.pattern],
    localName,
    symbol: symbol[0].toLowerCase() + symbol.slice(1),
    accent,
  };
}

/** The main photo: the whole pair, side view, toe left. */
export function photoPrompt(shoe: Shoe): string {
  const p = parts(shoe);
  return [
    "Studio product photo of a Nike Air Force 1 Low sneaker, side view, toe pointing left, on a plain ivory background (#F6F1E7) with a soft shadow.",
    "Real stitching, perforated toe box, thick white cupsole with 'AIR' on the midsole, one Nike Swoosh on the side.",
    `Base panels: ${p.base} ${shoe.material.toLowerCase()}, ${p.finish}.`,
    p.pattern
      ? `Overlays on toe cap, eyestay and heel counter: ${p.overlay} with ${p.pattern} in ${p.patternColour}.`
      : `Overlays on toe cap, eyestay and heel counter: plain ${p.overlay} with no print or pattern at all, like a classic Air Force 1.`,
    `Heel tab embroidered with the text '${p.localName}' in ${p.accent} thread, small enough to fit fully inside the tab, centred, never past its edge.`,
    `Tongue label printed '${tongueLabel(shoe)}'.`,
    `Fine tonal embroidery of a ${p.symbol} on the lateral heel panel, clearly stitched, thread texture visible.`,
    `Small metal lace tag engraved '${shoe.capital.name.toUpperCase()}'.`,
    "Sharp focus, high detail, realistic lighting, 4:3.",
    PHOTO_NEGATIVE,
  ].join(" ");
}

export type CloseUp = { key: "heel-tab" | "symbol" | "lace-tag"; title: string; prompt: string };

/** The passport's three close-ups, each described as a detail of the same pair as the main photo. */
export function closeUpPrompts(shoe: Shoe): CloseUp[] {
  const p = parts(shoe);
  const same = `Macro studio photo of the same Nike Air Force 1 Low as the reference image, same colours and materials (${p.finish}), ivory background (#F6F1E7). Sharp focus, high detail, 4:3. ${PHOTO_NEGATIVE}`;
  return [
    {
      key: "heel-tab",
      title: "Heel tab",
      prompt: `Close-up of the heel tab, embroidered with the text '${p.localName}' in ${p.accent} thread, fully inside the tab and centred, every stitch visible. ${same}`,
    },
    {
      key: "symbol",
      title: p.symbol[0].toUpperCase() + p.symbol.slice(1),
      prompt: `Close-up of the lateral heel panel with fine tonal embroidery of a ${p.symbol}, thread texture visible. ${same}`,
    },
    {
      key: "lace-tag",
      title: `Lace tag ${shoe.capital.name.toUpperCase()}`,
      prompt: `Close-up of the small metal lace tag on the laces, engraved '${shoe.capital.name.toUpperCase()}'. ${same}`,
    },
  ];
}
