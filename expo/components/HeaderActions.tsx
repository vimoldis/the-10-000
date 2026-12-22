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
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("magnifyingglass")} size={24} tintColor={colors.foreground} />
      </Pressable>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="My pair"
        onPress={() => open("/my-pair")}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("bookmark")} size={24} tintColor={colors.foreground} />
      </Pressable>
      <ProfileButton />
    </View>
  );
}
