import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import type { Shoe } from "@/lib/shoe";
import { useThemeColors } from "@/lib/theme";

// Thin monoline marks on a 24-unit grid, one per pattern and one per material, all in the ink colour.
const PATTERN_PATHS: readonly string[] = [
  // Stripes
  "M4 12 12 4M4 20 20 4M12 20l8-8",
  // Dots (drawn as circles below)
  "",
  // Topography
  "M12 3.5c5 0 8.5 3 8.5 8s-3 9-8 9-9-3.5-9-8.5 3.5-8.5 8.5-8.500ZM12 7.500c2.8 0 4.5 1.7 4.5 4.300S14.8 16.5 12 16.5 7.5 14.8 7.5 12s1.7-4.5 4.5-4.500ZM12 11a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.400Z",
  // Waves
  "M3 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0",
  // Grid
  "M4 4h16v16H4ZM9.3 4v16M14.7 4v16M4 9.300h16M4 14.700h16",
  // Plain: an empty rounded square
  "M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z",
  // Splatter (drawn as circles below)
  "",
  // City noise
  "M4 20v-8M7.2 20V6M10.4 20v-6M13.6 20V4M16.8 20V10M20 20v-5",
  // Check
  "M4 4h16v16H4ZM12 4v16M4 12h16M4 8l4-4M4 12l8-8M8 12l4-4M12 16l4-4M12 20l8-8M16 20l4-4",
  // Gradient
  "M4 5v14M6 5v14M8.5 5v14M11.5 5v14M15 5v14M19.5 5v14",
];

const DOTS: readonly [number, number][] = [6, 12, 18].flatMap((y) => [6, 12, 18].map((x): [number, number] => [x, y]));
const SPLATTER: readonly [number, number, number][] = [
  [11, 12.5, 4.5],
  [18.5, 7, 1.6],
  [6, 5, 1],
  [18.5, 17.5, 1.2],
  [5, 19, 0.8],
];

const MATERIAL_PATHS: readonly string[] = [
  // Leather: a panel with its stitch line
  "M6 3.500h12a2.5 2.5 0 0 1 2.5 2.500v12a2.5 2.5 0 0 1-2.5 2.500H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.500Z",
  // Suede: a brushed nap
  "M5 8l2-3M10 8l2-3M15 8l2-3M7.5 13.500l2-3M12.5 13.500l2-3M17.5 13.500l2-3M5 19l2-3M10 19l2-3M15 19l2-3",
  // Canvas: a plain weave
  "M4 6h6M14 6h6M4 12h2M10 12h4M18 12h2M4 18h6M14 18h6M6 10v4M12 4v4M12 16v4M18 10v4",
  // Mesh: an open diagonal net
  "M4 10l6-6M4 16 16 4M5 21 21 5M10 20l10-10M16 20l4-4M4 14l6 6M4 8l12 12M5 3l15 15M10 4l10 10M16 4l4 4",
  // Reflective: a glint
  "M12 3c.6 4.8 4.2 8.4 9 9-4.8.6-8.4 4.2-9 9-.6-4.8-4.2-8.4-9-9 4.8-.6 8.4-4.2 9-9Z",
];

function Mark({ children, size }: { children: React.ReactNode; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {children}
    </Svg>
  );
}

export function PatternIcon({ index, size = 22 }: { index: number; size?: number }) {
  const ink = useThemeColors().foreground;
  const line = { stroke: ink, strokeWidth: 1.25, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Mark size={size}>
      {index === 1 ? DOTS.map(([x, y]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.4} {...line} />) : null}
      {index === 6 ? SPLATTER.map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} {...line} />) : null}
      {PATTERN_PATHS[index] ? <Path d={PATTERN_PATHS[index]} {...line} /> : null}
    </Mark>
  );
}

export function MaterialIcon({ index, size = 22 }: { index: number; size?: number }) {
  const ink = useThemeColors().foreground;
  const line = { stroke: ink, strokeWidth: 1.25, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Mark size={size}>
      <Path d={MATERIAL_PATHS[index]} {...line} />
      {index === 0 ? <Rect x={6.5} y={6.5} width={11} height={11} rx={1} {...line} strokeDasharray="1.6 2.2" /> : null}
    </Mark>
  );
}

/** The edition's two marks, pattern then material: what stands beside a pair's name instead of a number. */
export function EditionIcons({ shoe, size = 22 }: { shoe: Shoe; size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Pattern: ${shoe.pattern}. Material: ${shoe.material}.`}
      className="flex-row items-center gap-stack"
    >
      <PatternIcon index={shoe.patternIndex} size={size} />
      <MaterialIcon index={shoe.materialIndex} size={size} />
    </View>
  );
}
