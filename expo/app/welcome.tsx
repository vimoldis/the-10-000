import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/Logo";
import { SHOE_BOX, ShoeOutline } from "@/components/ShoeOutline";
import { showHomeEdition } from "@/lib/home-slide";
import { useReduceMotion } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// On a wide screen the shoe stops growing here, so the button stays in view.
const WIDEST_SHOE = 880;
// Where the three lines sit inside the shoe, in the drawing's own units, so they scale with it.
const LINES = { left: 196, top: 63, serif: 23, black: 18.5, lineHeight: 23.5 };

/** The opening page: the first thing shown when the app starts. One button leads on to the editions. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const shoeWidth = Math.min(width, WIDEST_SHOE);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 32, alignItems: "center" }}
    >
      <Logo />
      <Text className="mt-group px-margin text-center font-archivo text-[11px] leading-[16px] tracking-[2px] text-[#9A958C]">
        STUDENT CONCEPT · AIR FORCE 1
      </Text>

      <Shoe width={shoeWidth} />

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          showHomeEdition();
          router.replace("/");
        }}
        className="mt-group min-h-[48px] items-center justify-center rounded-full border border-foreground px-[28px] active:bg-secondary"
      >
        <Text className="font-display-black text-[13px] leading-[18px] tracking-[1px] text-foreground">FIND YOUR CAPITAL →</Text>
      </Pressable>

      <View className="mt-pause w-full max-w-[460px] px-margin">
        <Text className="text-center font-archivo text-[13px] leading-[21px] text-[#CFC9BD]">
          Each pair carries a capital, its symbol and its own story. Put two side by side: you can tell them apart, and it is
          still the same Air Force 1.
        </Text>
        <Text className="mt-group text-center font-instrument-italic text-[24px] leading-[32px] text-foreground">
          AI drafts. Rules decide.{" "}
          <Text className="font-display-black text-[19px] text-accent">People{"\u00A0"}approve.</Text>
        </Text>
        <Text className="mt-pause text-center font-archivo text-[11px] leading-[16px] text-[#9A958C]">
          Designed by @vimoldis · not affiliated with Nike
        </Text>
      </View>
    </ScrollView>
  );
}

/** The outline shoe with its three lines. Under the cursor, or after a tap, it fills with lime and the lines turn black. */
function Shoe({ width }: { width: number }) {
  const colors = useThemeColors();
  const reduceMotion = useReduceMotion();
  const [filled, setFilled] = useState(false);
  const hovering = useRef(false);
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(filled ? 1 : 0, { duration: reduceMotion ? 0 : 350, easing: Easing.inOut(Easing.quad) });
  }, [filled, reduceMotion, fill]);
  const filledStyle = useAnimatedStyle(() => ({ opacity: fill.value }));
  const height = (SHOE_BOX.height * width) / SHOE_BOX.width;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="One shoe. 100 capitals. 10,000 identities."
      accessibilityState={{ selected: filled }}
      onHoverIn={() => {
        hovering.current = true;
        setFilled(true);
      }}
      onHoverOut={() => {
        hovering.current = false;
        setFilled(false);
      }}
      // A finger has no cursor: a tap fills the shoe, and another tap empties it.
      onPress={() => {
        if (!hovering.current) setFilled((now) => !now);
      }}
      className="mt-group"
      style={{ width, height }}
    >
      <ShoeOutline width={width} stroke={colors.foreground} fill="none" sole={colors.foreground} />
      <Lines width={width} filled={false} />
      <Animated.View aria-hidden pointerEvents="none" testID="shoe-filled" style={[StyleSheet.absoluteFill, filledStyle]}>
        <ShoeOutline width={width} stroke={colors.accent} fill={colors.accent} sole={colors.background} />
        <Lines width={width} filled />
      </Animated.View>
    </Pressable>
  );
}

function Lines({ width, filled }: { width: number; filled: boolean }) {
  const scale = width / SHOE_BOX.width;
  const line = { lineHeight: LINES.lineHeight * scale };
  const serif = { fontSize: LINES.serif * scale, ...line };
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: LINES.left * scale, top: LINES.top * scale }}>
      <Text allowFontScaling={false} numberOfLines={1} style={serif} className={cn("font-instrument-italic", filled ? "text-background" : "text-foreground")}>
        One shoe.
      </Text>
      <Text
        allowFontScaling={false}
        numberOfLines={1}
        style={{ fontSize: LINES.black * scale, ...line }}
        className={cn("font-display-black", filled ? "text-background" : "text-foreground")}
      >
        100 capitals.
      </Text>
      <Text allowFontScaling={false} numberOfLines={1} style={serif} className={cn("font-instrument", filled ? "text-background" : "text-accent")}>
        10,000 identities.
      </Text>
    </View>
  );
}
