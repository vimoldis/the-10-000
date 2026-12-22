import { usePathname, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ProfileButton } from "@/components/ProfileButton";
import { useWide } from "@/lib/layout";
import { TABS } from "@/lib/tabs";
import { cn } from "@/lib/utils";

/** Room a screen keeps under its last row: the tab bar on a phone, nothing where the navigation is across the top. */
export function useBottomClearance(): number {
  const clearance = useTabBarClearance();
  return useWide() ? 0 : clearance;
}

/**
 * The thin bar across the top: "The 10,000" on the left, the profile icon on the right.
 * On a wide window Find, Compare and My pair sit beside the profile icon; on a phone they are the tabs at the bottom.
 */
export function TopNav({ className }: { className?: string }) {
  const wide = useWide();
  const router = useRouter();
  const path = usePathname();

  return (
    <View className={cn("min-h-[44px] flex-row items-center justify-between", className)}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="The 10,000: all editions"
        onPress={() => router.navigate("/")}
        className="min-h-[44px] justify-center active:opacity-60"
      >
        <Text className="font-archivo-md text-[13px] uppercase leading-[18px] text-foreground" style={{ letterSpacing: 2.2 }}>
          The 10,000
        </Text>
      </Pressable>

      <View className="flex-row items-center gap-inset">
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
        <ProfileButton />
      </View>
    </View>
  );
}
