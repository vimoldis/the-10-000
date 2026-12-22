import Svg, { G, Path } from "react-native-svg";

/** The drawing's own size; everything laid over the shoe is placed in these units. */
export const SHOE_BOX = { width: 1250, height: 730 };
// The drawing is traced over the Seoul main photo, so its points keep that photo's positions.
const ORIGIN = { x: 12, y: 120 };

// An Air Force 1 Low from the side, toe to the left: thick flat cupsole, low rounded toe box, the lace slope up to
// the tongue, a collar that dips behind the ankle, and the heel rising to its tab.
const OUTLINE =
  "M62 838 L1214 838 Q1250 838 1250 802 L1246 600 C1244 500 1240 360 1230 252 Q1226 222 1198 225 " +
  "C1150 236 1118 328 1042 348 C962 366 902 302 852 216 L838 130 L706 160 L656 236 " +
  "C560 292 430 384 330 442 C240 464 132 482 76 530 C46 560 28 590 24 630 L24 796 Q26 838 62 838 Z";

// The panel seams, drawn thinner than the outline.
const PANELS = [
  // Top edge of the midsole, toe to heel.
  "M30 592 C300 604 900 594 1246 580",
  // Toe cap: along the toe, then up to the eyestay.
  "M84 524 C200 520 330 548 418 548 C436 506 462 470 506 448",
  // Eyestay: from the toe box diagonally up to the ankle.
  "M316 462 Q384 492 452 466 L738 330 L762 256",
  // Tongue label.
  "M700 196 L848 200",
  // Padded collar.
  "M792 292 C880 402 1000 424 1090 372",
  // Heel counter, down to the sole.
  "M1090 372 C1000 424 902 500 886 588",
  // Heel tab.
  "M1152 258 L1160 402 L1238 412",
];
// The stitching that runs around the midsole.
const STITCH = "M26 622 L1248 608";
// Laces across the eyestay.
const LACES = [0, 1, 2, 3, 4, 5].map((i) => {
  const x = 392 + i * 50;
  const y = 400 - i * 31;
  return `M${x} ${y} L${x + 42} ${y + 56}`;
});

type Props = {
  width: number;
  /** The outline. */
  stroke: string;
  fill: string;
  /** The seams, laces and stitching inside. */
  inner: string;
  innerOpacity: number;
};

/** The flat silhouette: an outline, an optional fill, and thin lines for the panels, laces and sole. No logos. */
export function ShoeOutline({ width, stroke, fill, inner, innerOpacity }: Props) {
  const scale = width / SHOE_BOX.width;
  const thin = 1 / scale;
  return (
    <Svg
      width={width}
      height={SHOE_BOX.height * scale}
      viewBox={`${ORIGIN.x} ${ORIGIN.y} ${SHOE_BOX.width} ${SHOE_BOX.height}`}
    >
      <Path d={OUTLINE} fill={fill} stroke={stroke} strokeWidth={1.5 / scale} strokeLinejoin="round" />
      <G fill="none" stroke={inner} strokeOpacity={innerOpacity} strokeWidth={thin} strokeLinecap="round" strokeLinejoin="round">
        {PANELS.map((d) => (
          <Path key={d} d={d} />
        ))}
        {LACES.map((d) => (
          <Path key={d} d={d} />
        ))}
        <Path d={STITCH} strokeDasharray={`${6 * thin} ${5 * thin}`} />
      </G>
    </Svg>
  );
}
