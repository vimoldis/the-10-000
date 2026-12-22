import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LimeFill, useLime } from "@/components/Lime";
import { Logo } from "@/components/Logo";
import { SHOE_BOX, ShoeOutline } from "@/components/ShoeOutline";
import { showHomeEdition } from "@/lib/home-slide";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// On a wide screen the shoe stops growing here, so the button stays in view.
const WIDEST_SHOE = 880;
// Where the three lines sit inside the shoe, in the drawing's own units, so they scale with it.
const LINES = { left: 548, top: 254, serif: 64, black: 51, lineHeight: 65 };

/** The opening page: the first thing shown when the app starts. One button leads on to the editions. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const shoeWidth = Math.min(width, WIDEST_SHOE);
  // The shoe and the button both lead to the editions, on Seoul.
  const open = () => {
    showHomeEdition();
    router.replace("/");
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 32, alignItems: "center" }}
    >
      <Logo />
      <Text className="mt-group px-margin text-center font-archivo text-[11px] leading-[16px] tracking-[2px] text-[#9A958C]">
        STUDENT CONCEPT · AIR FORCE 1
      </Text>

      <Shoe width={shoeWidth} onOpen={open} />

      <FindButton onOpen={open} />

      <View className="mt-pause w-full max-w-[460px] px-margin">
        <Text className="text-center font-archivo text-[14px] leading-[22.4px] tracking-[2px] text-[#CFC9BD]">
          EACH PAIR CARRIES A CAPITAL, ITS SYMBOL AND ITS OWN STORY. PUT TWO SIDE BY SIDE: YOU CAN TELL THEM APART, AND IT IS
          STILL THE SAME AIR FORCE 1.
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

/** The outline shoe with its three lines. Under the cursor or a finger it fills with lime, and it opens the editions. */
function Shoe({ width, onOpen }: { width: number; onOpen: () => void }) {
  const colors = useThemeColors();
  const lime = useLime();
  const filledStyle = useAnimatedStyle(() => ({ opacity: lime.progress.value }));
  const height = (SHOE_BOX.height * width) / SHOE_BOX.width;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="One shoe. 100 capitals. 10,000 identities."
      {...lime.handlers}
      onPress={() => lime.afterLime(onOpen)}
      className="mt-group"
      style={{ width, height }}
    >
      <ShoeOutline width={width} stroke={colors.foreground} fill="none" inner={colors.foreground} innerOpacity={0.4} />
      <Lines width={width} filled={false} />
      <Animated.View aria-hidden pointerEvents="none" testID="shoe-filled" style={[StyleSheet.absoluteFill, filledStyle]}>
        <ShoeOutline width={width} stroke={colors.accent} fill={colors.accent} inner={colors.background} innerOpacity={1} />
        <Lines width={width} filled />
      </Animated.View>
    </Pressable>
  );
}

/** The one button: an ivory outline that turns lime with black text under the cursor or a finger. */
function FindButton({ onOpen }: { onOpen: () => void }) {
  const colors = useThemeColors();
  const lime = useLime();
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(lime.progress.value, [0, 1], [colors.foreground, colors.accentForeground]),
  }));
  return (
    <Pressable
      accessibilityRole="button"
      {...lime.handlers}
      onPress={() => lime.afterLime(onOpen)}
      className="mt-group min-h-[48px] items-center justify-center rounded-full border border-foreground px-[28px]"
    >
      <LimeFill progress={lime.progress} />
      {/* Set in style: an animated text does not take the font from a class. */}
      <Animated.Text style={[{ fontFamily: "ArchivoBlack_400Regular", fontSize: 13, lineHeight: 18, letterSpacing: 1 }, textStyle]}>
        FIND YOUR CAPITAL →
      </Animated.Text>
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
