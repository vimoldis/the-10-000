import { usePathname, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { HeaderShoe } from "@/components/HeaderShoe";
import { Logo } from "@/components/Logo";
import { HeaderActions } from "@/components/HeaderActions";
import { useWide } from "@/lib/layout";
import { TABS } from "@/lib/tabs";
import { cn } from "@/lib/utils";

/** Room a screen keeps under its last row: the tab bar on a phone, nothing where the navigation is across the top. */
export function useBottomClearance(): number {
  const clearance = useTabBarClearance();
  return useWide() ? 0 : clearance;
}

/**
 * The thin bar across the top: the small lime shoe at the far left, the "10k.Nikes" logo in the centre, search, save and profile icons on the right.
 * On a wide window Find and My pair sit beside the profile icon; on a phone they are the tabs at the bottom.
 */
export function TopNav({ className }: { className?: string }) {
  const wide = useWide();
  const router = useRouter();
  const path = usePathname();

  return (
    <View className={cn("min-h-[44px] flex-row items-center", className)}>
      <View className="flex-1 flex-row">
        <HeaderShoe />
      </View>
      <Logo />

      <View className="flex-1 flex-row items-center justify-end gap-inset">
        {wide
          ? TABS.filter((tab) => tab.href !== "/").map((tab) => {
              const here = path === tab.href;
              return (
                <Pressable
                  key={tab.name}
                  accessibilityRole="link"
                  accessibilityState={{ selected: here }}
                  onPress={() => router.navigate(tab.href)}
                  className="min-h-[44px] justify-center px-stack active:opacity-60"
                >
                  <Text
                    className={cn("font-archivo text-[13px] uppercase leading-[18px]", here ? "text-foreground" : "text-muted-foreground")}
                    style={{ letterSpacing: 1.6 }}
                  >
                    {tab.title}
                  </Text>
                </Pressable>
              );
            })
          : null}
        <HeaderActions />
      </View>
    </View>
  );
}
