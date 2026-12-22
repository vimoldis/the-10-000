import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import { LIME_TAP_MS } from "@/components/Lime";
import { ShoeMark } from "@/components/ShoeMark";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const WIDTH = 56;

/**
 * The small shoe at the far left of every header: lime at rest. A tap shows it as the opening page draws it,
 * an ivory outline, for a moment, then opens the opening page.
 */
export function HeaderShoe() {
  const router = useRouter();
  const [pressed, setPressed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const after = (action?: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      setPressed(false);
      action?.();
    }, LIME_TAP_MS);
  };
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Opening page"
      onPressIn={() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        setPressed(true);
      }}
      // A finger that slides away: the outline goes back to lime and nothing opens.
      onPressOut={() => after()}
      onPress={() =>
        after(() => {
          // From a passport or a capital, close those screens first; the opening page then takes home's place.
          if (router.canDismiss()) router.dismissAll();
          router.replace("/welcome");
        })
      }
      className="min-h-[44px] justify-center"
      style={{ width: WIDTH }}
    >
      <ShoeMark width={WIDTH} look={pressed ? "outline" : "lime"} />
    </Pressable>
  );
}

/** The left side of a header that has a back arrow: the shoe first, the arrow directly to its right. */
export function HeaderShoeAndBack() {
  const router = useRouter();
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center">
      <HeaderShoe />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("chevron.left")} size={24} tintColor={colors.foreground} />
      </Pressable>
    </View>
  );
}
