import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { ShoeMark } from "@/components/ShoeMark";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const WIDTH = 56;

/**
 * The small shoe at the far left of every header: lime at rest. While pressed it shows as the opening page draws it,
 * an ivory outline; a tap opens the opening page at once.
 */
export function HeaderShoe() {
  const router = useRouter();
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Opening page"
      // The outline shows only while a finger or the mouse button is down; letting go opens the page at once.
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        // From a passport or a capital, close those screens first; the opening page then takes home's place.
        if (router.canDismiss()) router.dismissAll();
        router.replace("/welcome");
      }}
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
