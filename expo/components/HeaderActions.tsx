import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { ProfileButton } from "@/components/ProfileButton";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The right side of every header, left to right: search (Find), save (My pair), profile. */
export function HeaderActions() {
  const colors = useThemeColors();
  const router = useRouter();
  // From a passport or a capital, the pushed screens close first so the tab is what shows.
  const open = (href: "/find" | "/my-pair") => {
    if (router.canDismiss()) router.dismissAll();
    router.navigate(href);
  };

  return (
    <View className="flex-row items-center">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Find"
        onPress={() => open("/find")}
        // 30 wide so the three icons stay clear of the centred logo on a narrow phone; hitSlop keeps the touch area 44.
        hitSlop={{ left: 7, right: 7 }}
        className="min-h-[44px] w-[30px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("magnifyingglass")} size={24} tintColor={colors.foreground} />
      </Pressable>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="My pair"
        onPress={() => open("/my-pair")}
        // 30 wide so the three icons stay clear of the centred logo on a narrow phone; hitSlop keeps the touch area 44.
        hitSlop={{ left: 7, right: 7 }}
        className="min-h-[44px] w-[30px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("bookmark")} size={24} tintColor={colors.foreground} />
      </Pressable>
      <ProfileButton />
    </View>
  );
}
