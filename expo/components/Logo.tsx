import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";

import { showHomeEdition } from "@/lib/home-slide";

/**
 * The "10k.Nikes" wordmark in the centre of every header: "10k" bold, ".Nikes" regular, the dot in lime.
 * Tapping it always goes home, to the editions, with the Seoul edition showing.
 */
export function Logo() {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="10k.Nikes: home"
      onPress={() => {
        // From a passport or a capital, close those screens first so home is what is left.
        if (router.canDismiss()) router.dismissAll();
        router.navigate("/");
        showHomeEdition();
      }}
      className="min-h-[44px] justify-center px-stack active:opacity-60"
    >
      <Text numberOfLines={1} className="font-archivo text-[18px] leading-[24px] text-foreground">
        <Text className="font-archivo-bold text-foreground">10k</Text>
        <Text className="font-archivo-bold text-accent">.</Text>
        Nikes
      </Text>
    </Pressable>
  );
}
