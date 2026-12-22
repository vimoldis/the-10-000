// The 10,000: every rule that turns a 4-digit ID "ABCD" into one shoe. AB = capital, C = pattern, D = colourway.

export type Capital = {
  code: string;
  name: string;
  localName: string;
  symbol: string;
  accent: string;
};

export const CAPITALS: readonly Capital[] = [
  { code: "00", name: "Stockholm", localName: "Stockholm", symbol: "Three crowns", accent: "#1F3A68" },
  { code: "29", name: "Kyiv", localName: "Київ", symbol: "Chestnut leaf", accent: "#F5C518" },
  { code: "31", name: "Seoul", localName: "서울", symbol: "Magpie", accent: "#4FA38A" },
  { code: "70", name: "Nairobi", localName: "Nairobi", symbol: "Matatu bus", accent: "#E63946" },
  { code: "82", name: "Mexico City", localName: "Ciudad de México", symbol: "Axolotl", accent: "#E4007C" },
];

export const PATTERNS = [
  "Stripes",
  "Dots",
  "Topography",
  "Waves",
  "Grid",
  "Diamonds",
  "Splatter",
  "City noise",
  "Check",
  "Gradient",
] as const;

export const MATERIALS = ["Leather", "Suede", "Canvas", "Mesh", "Reflective"] as const;

// Words for the story template: {quality} follows the material, {rhythm} follows the pattern.
const QUALITIES = ["cleanly", "softly", "lightly", "quickly", "brightly"] as const;
const RHYTHMS = [
  "steady",
  "playful",
  "rolling",
  "flowing",
  "measured",
  "sharp",
  "wild",
  "restless",
  "balanced",
  "slow",
] as const;

export type Shoe = {
  id: string;
  capital: Capital;
  patternIndex: number;
  pattern: (typeof PATTERNS)[number];
  colourIndex: number;
  material: (typeof MATERIALS)[number];
  /** false: white base with accent overlays. true: accent base with white overlays. */
  accentBase: boolean;
  colourway: string;
  /** "CD" of the ID: the pair's number out of its capital's 100. */
  edition: string;
  name: string;
  story: string;
};

/** Keeps only digits, at most four: what people type or paste becomes an ID in progress. */
export function cleanId(input: string): string {
  return input.replace(/\D/g, "").slice(0, 4);
}

export function capitalByCode(code: string): Capital | undefined {
  return CAPITALS.find((c) => c.code === code);
}

/** The shoe for an ID, or null when the ID is not four digits or its first two digits name no capital. */
export function decode(id: string): Shoe | null {
  if (!/^\d{4}$/.test(id)) return null;
  const capital = capitalByCode(id.slice(0, 2));
  if (!capital) return null;
  const patternIndex = Number(id[2]);
  const colourIndex = Number(id[3]);
  const material = MATERIALS[Math.floor(colourIndex / 2)];
  const accentBase = colourIndex % 2 === 1;
  const edition = id.slice(2);
  return {
    id,
    capital,
    patternIndex,
    pattern: PATTERNS[patternIndex],
    colourIndex,
    material,
    accentBase,
    colourway: `${material} · ${accentBase ? "accent base, white overlays" : "white base, accent overlays"}`,
    edition,
    name: `${capital.name} ${capital.symbol} · ${edition}/100`,
    story: `Born in ${capital.name}, carrying its ${capital.symbol.toLowerCase()}, it moves ${
      QUALITIES[Math.floor(colourIndex / 2)]
    } to a ${RHYTHMS[patternIndex]} rhythm.`,
  };
}

/** A random ID that decodes to a shoe; `not` keeps it different from IDs already on screen. */
export function randomId(not: readonly string[] = [], random: () => number = Math.random): string {
  for (;;) {
    const capital = CAPITALS[Math.floor(random() * CAPITALS.length)];
    const id = capital.code + String(Math.floor(random() * 100)).padStart(2, "0");
    if (!not.includes(id)) return id;
  }
}

/** Swaps the capital of an ID in progress and keeps its last two digits. */
export function withCapital(id: string, code: string): string {
  return code + id.slice(2, 4).padEnd(2, "0");
}

/** Whether dark ink reads better than white on this accent. */
export function inkOn(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}
