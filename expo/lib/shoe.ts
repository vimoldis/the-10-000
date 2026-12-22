// The 10,000: every rule that turns a 4-digit ID "ABCD" into one shoe. AB = capital, C = pattern, D = colourway.

import { CAPITALS, type Capital, REGIONS } from "./capitals";

export { CAPITALS, type Capital, LOCAL_NAME_NOTE, REGIONS } from "./capitals";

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

export type Base = "white" | "accent";
export const BASES: readonly { value: Base; label: string }[] = [
  { value: "white", label: "White base" },
  { value: "accent", label: "Accent base" },
];

// Words for the story template: {quality} follows the material, {rhythm} follows the pattern.
// Leather, suede, canvas, mesh and reflective, and dots, topography, grid, splatter and check, are the owner's exact words.
const QUALITIES = ["steady as leather", "soft as suede", "easy as canvas", "light as mesh", "sharp as reflected light"] as const;
const RHYTHMS = [
  "striped",
  "dotted",
  "topographic",
  "rolling",
  "gridded",
  "faceted",
  "splattered",
  "restless",
  "checkered",
  "fading",
] as const;

export type Shoe = {
  id: string;
  capital: Capital;
  region: (typeof REGIONS)[number];
  patternIndex: number;
  pattern: (typeof PATTERNS)[number];
  colourIndex: number;
  materialIndex: number;
  material: (typeof MATERIALS)[number];
  /** false: white base with accent overlays. true: accent base with white overlays. */
  accentBase: boolean;
  base: Base;
  baseLabel: string;
  colourway: string;
  name: string;
  story: string;
};

/** The editions the owner has released so far; every other ID is hidden behind "Coming soon". */
export const RELEASED: readonly string[] = ["3127", "2913", "0040", "7085", "8268"];

/** What each of the passport's three close-ups shows. */
export function closeUpTitles(shoe: Shoe): Record<"heel-tab" | "symbol" | "lace-tag", string> {
  return {
    "heel-tab": `Heel tab · ${shoe.capital.localName}`,
    symbol: `${shoe.capital.symbol} embroidery`,
    "lace-tag": `Lace tag · ${shoe.capital.name.toUpperCase()}`,
  };
}

/** Keeps only digits, at most four: what people type or paste becomes an ID in progress. */
export function cleanId(input: string): string {
  return input.replace(/\D/g, "").slice(0, 4);
}

export function capitalByCode(code: string): Capital | undefined {
  return /^\d\d$/.test(code) ? CAPITALS[Number(code)] : undefined;
}

export function regionOf(capital: Capital): (typeof REGIONS)[number] {
  return REGIONS[Number(capital.code[0])];
}

// Symbols whose first word is a name keep their capital letter inside the story.
const NAMED = new Set(["Zytglogge", "Monas", "Humo", "Angora", "Sankofa"]);

/** A symbol as it reads mid-sentence: "Three crowns" becomes "three crowns", "Eiffel Tower outline" stays. */
export function symbolInSentence(symbol: string): string {
  const first = symbol.split(" ")[0];
  if (NAMED.has(first) || /[A-ZÀ-Þ]/.test(symbol.slice(1))) return symbol;
  return symbol[0].toLowerCase() + symbol.slice(1);
}

/** The shoe for an ID, or null when the ID is not four digits. */
export function decode(id: string): Shoe | null {
  if (!/^\d{4}$/.test(id)) return null;
  const capital = capitalByCode(id.slice(0, 2));
  if (!capital) return null;
  const patternIndex = Number(id[2]);
  const colourIndex = Number(id[3]);
  const materialIndex = Math.floor(colourIndex / 2);
  const material = MATERIALS[materialIndex];
  const accentBase = colourIndex % 2 === 1;
  const baseLabel = accentBase ? "Accent base, white overlays" : "White base, accent overlays";
  return {
    id,
    capital,
    region: regionOf(capital),
    patternIndex,
    pattern: PATTERNS[patternIndex],
    colourIndex,
    materialIndex,
    material,
    accentBase,
    base: accentBase ? "accent" : "white",
    baseLabel,
    colourway: `${material} · ${baseLabel.toLowerCase()}`,
    // No number in the name: IDs stay in code and links, never on screen.
    name: `${capital.name} ${capital.symbol}`,
    story: `Born in ${capital.name}, carrying its ${symbolInSentence(capital.symbol)}, it moves ${
      QUALITIES[materialIndex]
    } to a ${RHYTHMS[patternIndex]} rhythm.`,
  };
}

/** A random ID out of all 10,000; `not` keeps it different from IDs already on screen. */
export function randomId(not: readonly string[] = [], random: () => number = Math.random): string {
  for (;;) {
    const id = String(Math.floor(random() * 10000)).padStart(4, "0");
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

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Capitals whose country or capital (or local name) holds the search text, within a region when one is chosen. */
export function findCapitals(query: string, region: number | null = null): Capital[] {
  const q = fold(query);
  return CAPITALS.filter((c) => {
    if (region !== null && Number(c.code[0]) !== region) return false;
    if (!q) return true;
    return [c.country, c.name, c.localName, c.aliases ?? ""].some((field) => fold(field).includes(q));
  });
}

export type EditionFilter = { pattern: number | null; material: number | null; base: Base | null };

/** The IDs of a capital's editions (100 with no filter) that match the chosen pattern, material and base. */
export function editionsOf(code: string, filter: EditionFilter): string[] {
  const ids: string[] = [];
  for (let c = 0; c < 10; c++) {
    if (filter.pattern !== null && filter.pattern !== c) continue;
    for (let d = 0; d < 10; d++) {
      if (filter.material !== null && filter.material !== Math.floor(d / 2)) continue;
      if (filter.base !== null && (filter.base === "accent") !== (d % 2 === 1)) continue;
      ids.push(`${code}${c}${d}`);
    }
  }
  return ids;
}
