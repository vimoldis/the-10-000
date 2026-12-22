import Svg, { Path } from "react-native-svg";

/** The drawing's own size; everything laid over the shoe is placed in these units. */
export const SHOE_BOX = { width: 400, height: 190 };

// An Air Force 1 Low from the side, toe to the left: chunky sole, low toe box, lace slope up to the tongue,
// dipped collar and a heel tab.
const OUTLINE =
  "M30 172 L380 172 Q392 172 392 160 L390 128 C388 95 384 62 376 36 Q372 27 363 32 " +
  "C348 44 330 60 306 58 C290 56 278 44 268 26 Q262 15 252 22 C215 50 170 80 128 92 " +
  "C95 100 60 104 38 118 C20 128 8 138 8 152 Q8 172 30 172 Z";
const SOLE_LINE = "M9 146 C80 150 250 146 391 130";

/** The flat silhouette: an outline, an optional fill, and one thin line marking the sole. Nothing else inside. */
export function ShoeOutline({ width, stroke, fill, sole }: { width: number; stroke: string; fill: string; sole: string }) {
  const scale = width / SHOE_BOX.width;
  return (
    <Svg width={width} height={SHOE_BOX.height * scale} viewBox={`0 0 ${SHOE_BOX.width} ${SHOE_BOX.height}`}>
      <Path d={OUTLINE} fill={fill} stroke={stroke} strokeWidth={1.5 / scale} strokeLinejoin="round" />
      <Path d={SOLE_LINE} fill="none" stroke={sole} strokeWidth={1 / scale} strokeLinecap="round" />
    </Svg>
  );
}
