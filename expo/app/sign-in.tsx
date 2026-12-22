import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleButton } from "@/components/GoogleButton";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { readable } from "@/lib/layout";

// Reached from the profile icon or "Pick this pair": browsing needs no account. Always ivory with charcoal type.
export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const signIn = async () => {
    setBusy(true);
    setFailed(false);
    const result = await lovable.auth.signInWithOAuth("google");
    // Leaving for Google: the page goes away, so the button stays busy.
    if (result.redirected) return;
    setBusy(false);
    // Closing the browser is a choice, not a failure.
    if (result.error && !(result.error instanceof NativeSignInError && result.error.code === "cancelled")) setFailed(true);
  };

  return (
    <View
      className="flex-1 bg-[#F6F1E7] dark:bg-[#F6F1E7]"
      style={{ paddingTop: insets.top + 32, paddingBottom: Math.max(insets.bottom, 12) + 20 }}
    >
      <StatusBar style="dark" />
      <View className="flex-1 justify-between px-margin" style={readable}>
        <View>
          <View className="h-[8px] w-[56px] bg-[#CDE05F] dark:bg-[#CDE05F]" />
          <Text
            accessibilityRole="header"
            className="mt-group font-archivo-black text-[#1A1714] dark:text-[#1A1714]"
            style={{ fontSize: 64, lineHeight: 64, letterSpacing: -2.5 }}
          >
            The{"\n"}10,000
          </Text>
          <Text className="mt-inset font-archivo text-[20px] leading-[28px] text-[#1A1714] dark:text-[#1A1714]">
            One Air Force 1. 10,000 identities.
          </Text>
        </View>

        <View>
          {failed ? (
            <Text accessibilityLiveRegion="polite" className="mb-item font-archivo text-[15px] leading-[20px] text-[#9A1B1B] dark:text-[#9A1B1B]">
              Sign-in didn't go through. Try again.
            </Text>
          ) : null}
          <GoogleButton onPress={signIn} busy={busy} />
          <Pressable
            accessibilityRole="button"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            className="mt-stack min-h-[44px] items-center justify-center active:opacity-60"
          >
            <Text className="font-archivo-md text-[15px] leading-[20px] text-[#1A1714] dark:text-[#1A1714]">Not now, keep looking</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
