import { Text, View } from "react-native";

import { SHOE_BOX, ShoeOutline } from "@/components/ShoeOutline";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// Where the three lines sit inside the shoe, in the drawing's own units, so they scale with it and stay inside
// the outline at every size.
const LINES = { left: 400, top: 292, serif: 102, black: 82, lineHeight: 104 };

type Props = {
  width: number;
  /** "outline": ivory outline on nothing, the last line in lime. "lime": filled lime, every line black. */
  look: "outline" | "lime";
};

/** The shoe with its three lines inside: the opening page's drawing, and small in every header. */
export function ShoeMark({ width, look }: Props) {
  const colors = useThemeColors();
  const lime = look === "lime";
  const scale = width / SHOE_BOX.width;
  const line = { lineHeight: LINES.lineHeight * scale };
  const serif = { fontSize: LINES.serif * scale, ...line };
  const ink = lime ? "text-background" : "text-foreground";

  return (
    <View pointerEvents="none" style={{ width, height: SHOE_BOX.height * scale }}>
      {lime ? (
        <ShoeOutline width={width} stroke={colors.accent} fill={colors.accent} inner={colors.background} innerOpacity={1} />
      ) : (
        <ShoeOutline width={width} stroke={colors.foreground} fill="none" inner={colors.foreground} innerOpacity={0.4} />
      )}
      <View style={{ position: "absolute", left: LINES.left * scale, top: LINES.top * scale }}>
        <Text allowFontScaling={false} numberOfLines={1} style={serif} className={cn("font-instrument-italic", ink)}>
          One shoe.
        </Text>
        <Text allowFontScaling={false} numberOfLines={1} style={{ fontSize: LINES.black * scale, ...line }} className={cn("font-display-black", ink)}>
          100 capitals.
        </Text>
        <Text allowFontScaling={false} numberOfLines={1} style={serif} className={cn("font-instrument", lime ? "text-background" : "text-accent")}>
          10,000 identities.
        </Text>
      </View>
    </View>
  );
}
