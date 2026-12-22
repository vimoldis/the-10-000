import { useId, useMemo } from "react";
import { View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from "react-native-svg";

import type { Shoe } from "@/lib/shoe";
import { cn } from "@/lib/utils";

import { patternArt } from "./shoe-patterns";

// The shoe's own colours: they belong to the object, so they stay the same in light and dark.
const INK = "#1A1714";
const WHITE = "#FBFAF7";
const PAPER = "#EEECE7";

const UPPER =
  "M28 156C24 136 40 120 70 111C100 102 128 92 152 80L204 50C214 44 226 42 236 46C246 60 262 70 284 70C304 70 318 60 326 48C334 40 350 38 358 44C366 74 372 112 374 152Z";
const TONGUE = "M200 52C206 34 224 26 242 31L250 60Z";
const MUDGUARD = "M28 156C24 136 40 120 70 111C82 107 94 103 106 99C104 113 112 125 132 131C152 136 168 140 178 154.3Z";
const EYESTAY = "M150 81L204 50C214 44 226 42 236 46C240 52 245 58 252 62L243 93C222 93 196 101 173 115Z";
const HEEL = "M322 98C338 92 356 92 368 96L374 152L300 152.9C304 132 310 112 322 98Z";
const MIDSOLE =
  "M22 162C20 155 24 152 30 152L374 148C380 148 384 152 384 158L384 178C384 186 378 190 370 190L46 190C31 190 23 180 22 162Z";

const LACES = [0, 1, 2, 3, 4].map((i) => ({ x: 164 + i * 14.5, y: 75 - i * 7.4 }));
const PERFORATIONS = [
  [128, 105],
  [138, 101],
  [148, 97],
  [133, 113],
  [143, 109],
  [153, 105],
  [139, 121],
  [149, 117],
  [159, 113],
];

/**
 * Side view of the pair for one ID, toe to the left. Zones follow the ID: base panels, three patterned overlays
 * (mudguard, eyestay, heel), heel tab with the local name, lace tag with the ID, white midsole with AIR.
 */
export function ShoeArt({ shoe, className }: { shoe: Shoe; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const accent = shoe.capital.accent;
  const base = shoe.accentBase ? accent : WHITE;
  const overlay = shoe.accentBase ? WHITE : accent;
  const art = useMemo(() => patternArt(shoe.patternIndex, Number(shoe.id)), [shoe.patternIndex, shoe.id]);
  const local = shoe.capital.localName;
  const tabFont = Math.min(9, 44 / Math.max(1, local.length * 0.56));

  return (
    // The stage stays paper-light in the dark appearance, so a navy or charcoal-edged shoe never sinks into the ground.
    <View className={cn("w-full dark:rounded-card dark:bg-[#EEECE7]", className)} style={{ aspectRatio: 400 / 210 }}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 210"
        accessibilityRole="image"
        accessibilityLabel={`Pair ${shoe.id}: ${shoe.capital.name}, ${shoe.pattern} pattern, ${shoe.colourway}`}
      >
        <Defs>
          <ClipPath id={`ov${uid}`}>
            <Path d={MUDGUARD} />
            <Path d={EYESTAY} />
            <Path d={HEEL} />
          </ClipPath>
          <ClipPath id={`up${uid}`}>
            <Path d={UPPER} />
          </ClipPath>
          <LinearGradient id={`gr${uid}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={base} stopOpacity={1} />
            <Stop offset="0.5" stopColor={base} stopOpacity={0.15} />
            <Stop offset="1" stopColor={base} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        {/* Base panels */}
        <Path d={TONGUE} fill={base} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <Path d={UPPER} fill={base} />
        {PERFORATIONS.map(([x, y]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill={INK} opacity={0.35} />
        ))}
        <Path d="M252 62C262 96 282 132 300 152.9" fill="none" stroke={INK} strokeWidth={1} opacity={0.35} strokeDasharray="3 3" />

        {/* Overlays and their pattern */}
        <Path d={MUDGUARD} fill={overlay} />
        <Path d={EYESTAY} fill={overlay} />
        <Path d={HEEL} fill={overlay} />
        <G clipPath={`url(#ov${uid})`}>
          {art ? (
            <Path
              d={art.d}
              fill={art.mode === "fill" ? base : "none"}
              stroke={art.mode === "stroke" ? base : "none"}
              strokeWidth={art.strokeWidth}
              opacity={0.92}
            />
          ) : (
            <Rect x={20} y={36} width={360} height={124} fill={`url(#gr${uid})`} />
          )}
        </G>
        <Path d={MUDGUARD} fill="none" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d={EYESTAY} fill="none" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />
        <Path d={HEEL} fill="none" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />

        {/* Laces */}
        {LACES.map((l) => (
          <G key={l.x}>
            <Path d={`M${l.x} ${l.y}l9 15`} stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
            <Path d={`M${l.x} ${l.y}l9 15`} stroke={WHITE} strokeWidth={3} strokeLinecap="round" />
          </G>
        ))}

        {/* Heel tab with the local name */}
        <G clipPath={`url(#up${uid})`}>
          <Rect x={306} y={62} width={58} height={17} fill={INK} />
          <SvgText x={335} y={70.5 + tabFont * 0.36} fontSize={tabFont} fontWeight="700" fill={PAPER} textAnchor="middle">
            {local}
          </SvgText>
        </G>

        <Path d={UPPER} fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />

        {/* Lace tag with the ID */}
        <G transform="rotate(-30 160 100)">
          <Rect x={143} y={93} width={34} height={13} rx={2} fill={WHITE} stroke={INK} strokeWidth={1.1} />
          <SvgText x={160} y={102.3} fontSize={7.6} fontFamily="Archivo_900Black" fontWeight="900" fill={INK} textAnchor="middle">
            {`#${shoe.id}`}
          </SvgText>
        </G>

        {/* Midsole */}
        <Path d={MIDSOLE} fill={WHITE} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M24 172L384 169" stroke={INK} strokeWidth={1} opacity={0.3} />
        <Path d="M40 190L372 190" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
        <SvgText x={318} y={164.5} fontSize={9.5} fontFamily="Archivo_900Black" fontWeight="900" fill={INK} letterSpacing={1.6}>
          AIR
        </SvgText>
      </Svg>
    </View>
  );
}
