import { SymbolView } from "expo-symbols";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** How long the lime takes to come and go. */
const LIME_MS = 350;
/** How long a tap keeps the lime showing before what it opens appears. */
export const LIME_TAP_MS = 300;

/**
 * The lime state shared by the opening page's shoe and button and by the round arrow buttons: under the cursor, or
 * while and just after a finger taps, `progress` runs from 0 to 1. Spread `handlers` on the Pressable.
 */
export function useLime() {
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(0);
  const hovering = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  const show = (on: boolean) => {
    progress.value = withTiming(on ? 1 : 0, { duration: reduceMotion ? 0 : LIME_MS, easing: Easing.inOut(Easing.quad) });
  };
  /** Runs the action at once under a cursor; after a tap, once the lime has shown. */
  const afterLime = (action: () => void) => {
    if (hovering.current) return action();
    stop();
    timer.current = setTimeout(() => {
      timer.current = null;
      action();
      show(false);
    }, LIME_TAP_MS);
  };
  const handlers = {
    onHoverIn: () => {
      hovering.current = true;
      show(true);
    },
    onHoverOut: () => {
      hovering.current = false;
      show(false);
    },
    onPressIn: () => {
      stop();
      show(true);
    },
    // A finger has no cursor to move away: the lime stays long enough to be seen, then leaves.
    onPressOut: () => {
      if (hovering.current || timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        show(false);
      }, LIME_MS);
    },
  };
  return { progress, handlers, afterLime };
}

/** The lime fill of a round or pill button; it also covers the button's thin border. Goes first inside the Pressable. */
export function LimeFill({ progress }: { progress: SharedValue<number> }) {
  const colors = useThemeColors();
  const style = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    // Set in style: an animated view does not take its colour from a class.
    <Animated.View
      pointerEvents="none"
      style={[
        { position: "absolute", top: -1, right: -1, bottom: -1, left: -1, borderRadius: 999, backgroundColor: colors.accent },
        style,
      ]}
    />
  );
}

/** An icon that is ivory at rest and black on the lime. */
export function LimeIcon({ name, size, progress }: { name: Parameters<typeof symbolProps>[0]; size: number; progress: SharedValue<number> }) {
  const colors = useThemeColors();
  const style = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    <View>
      <SymbolView {...symbolProps(name)} size={size} tintColor={colors.foreground} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
        <SymbolView {...symbolProps(name)} size={size} tintColor={colors.accentForeground} />
      </Animated.View>
    </View>
  );
}
