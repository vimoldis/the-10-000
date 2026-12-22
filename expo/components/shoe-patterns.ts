// The ten overlay patterns, each one SVG path over the shoe's box (x 20-380, y 36-160); the shoe clips it to its overlays.

const X0 = 20;
const X1 = 380;
const Y0 = 36;
const Y1 = 160;

export type PatternArt = { d: string; mode: "fill" | "stroke"; strokeWidth?: number };

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => Math.round(v * 10) / 10;
const circle = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0Z`;
const rect = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;

/** The pattern's path; `seed` (the ID as a number) fixes the scattered ones, so an ID always draws the same shoe. */
export function patternArt(index: number, seed: number): PatternArt | null {
  let d = "";
  switch (index) {
    case 0: // Stripes
      for (let x = X0 - 80; x < X1; x += 10) d += `M${x} ${Y1}L${x + 72} ${Y0}`;
      return { d, mode: "stroke", strokeWidth: 3.4 };
    case 1: // Dots
      for (let y = Y0, row = 0; y <= Y1; y += 8, row++)
        for (let x = X0 + (row % 2) * 4.5; x <= X1; x += 9) d += circle(x, y, 2.1);
      return { d, mode: "fill" };
    case 2: // Topography
      for (const [cx, cy] of [
        [84, 138],
        [214, 78],
        [342, 126],
      ])
        for (let r = 5; r < 64; r += 6.5) d += ellipse(cx + r * 0.12, cy - r * 0.08, r * 1.45, r * 0.95);
      return { d, mode: "stroke", strokeWidth: 1.2 };
    case 3: // Waves
      for (let y = Y0 + 4; y <= Y1; y += 8) {
        d += `M${X0} ${y}`;
        for (let x = X0; x < X1; x += 24) d += "q6 -7 12 0q6 7 12 0";
      }
      return { d, mode: "stroke", strokeWidth: 1.7 };
    case 4: // Grid
      for (let x = X0; x <= X1; x += 9) d += `M${x} ${Y0}V${Y1}`;
      for (let y = Y0; y <= Y1; y += 9) d += `M${X0} ${y}H${X1}`;
      return { d, mode: "stroke", strokeWidth: 1.1 };
    case 5: // Diamonds
      for (let y = Y0, row = 0; y <= Y1; y += 8, row++)
        for (let x = X0 + (row % 2) * 8; x <= X1; x += 16) d += `M${x} ${y - 5}l5 5l-5 5l-5 -5Z`;
      return { d, mode: "fill" };
    case 6: {
      // Splatter
      const rnd = mulberry32(seed + 601);
      for (let i = 0; i < 170; i++)
        d += circle(X0 + rnd() * (X1 - X0), Y0 + rnd() * (Y1 - Y0), 0.6 + Math.pow(rnd(), 3) * 6.5);
      return { d, mode: "fill" };
    }
    case 7: {
      // City noise
      const rnd = mulberry32(seed + 707);
      for (let i = 0; i < 300; i++)
        d += rect(
          Math.round((X0 + rnd() * (X1 - X0)) / 4) * 4,
          Math.round((Y0 + rnd() * (Y1 - Y0)) / 4) * 4,
          2 + Math.floor(rnd() * 3) * 4,
          2 + Math.floor(rnd() * 2) * 2,
        );
      return { d, mode: "fill" };
    }
    case 8: // Check
      for (let y = Y0, j = 0; y < Y1; y += 8, j++)
        for (let x = X0 + (j % 2) * 8; x < X1; x += 16) d += rect(x, y, 8, 8);
      return { d, mode: "fill" };
    default: // Gradient is drawn as a gradient fill, not a path.
      return null;
  }
}
