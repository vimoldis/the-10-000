import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { Label, Serif } from "@/components/Type";
import { useAccountEmail, useSignedIn } from "@/lib/account";
import { deleteAccount } from "@/lib/api.gen";
import { signOut } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The small profile icon, top right: who is signed in, and Sign out. */
export function ProfileButton() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const email = useAccountEmail();
  const signedIn = useSignedIn();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"menu" | "delete" | "deleting" | "failed">("menu");

  const close = () => {
    setOpen(false);
    setStep("menu");
  };

  const remove = async () => {
    setStep("deleting");
    try {
      await deleteAccount();
      await signOut();
    } catch {
      setStep("failed");
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={signedIn ? "Profile" : "Sign in"}
        // Signed out, the icon leads to sign-in; signed in, it opens the account sheet with Sign out.
        onPress={() => (signedIn ? setOpen(true) : router.push("/sign-in"))}
        // 30 wide so the three icons stay clear of the centred logo on a narrow phone; hitSlop keeps the touch area 44.
        hitSlop={{ left: 7, right: 7 }}
        className="min-h-[44px] w-[30px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("person.circle")} size={24} tintColor={colors.foreground} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Close" onPress={close} className="flex-1 justify-end bg-black/60">
          {/* Taps inside the card stay inside it. */}
          <Pressable
            accessible={false}
            onPress={() => {}}
            className="w-full max-w-[640px] self-center rounded-t-[20px] border-hairline border-foreground/15 bg-card px-margin pt-group"
            style={{ paddingBottom: Math.max(insets.bottom, 12) + 12 }}
          >
            {step === "menu" ? (
              <View>
                <Label>Signed in with Google</Label>
                <Text className="mt-stack font-archivo text-[17px] leading-[22px] text-foreground">{email ?? "Your account"}</Text>
                <Btn label="Sign out" variant="solid" className="mt-group" onPress={() => void signOut()} />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setStep("delete")}
                  className="mt-stack min-h-[44px] items-center justify-center active:opacity-60"
                >
                  <Text className="font-archivo-md text-[15px] leading-[20px] text-muted-foreground">Delete account</Text>
                </Pressable>
              </View>
            ) : (
              <View>
                <Serif accessibilityRole="header" size="name">
                  Delete your account?
                </Serif>
                <Text className="mt-stack font-archivo text-[17px] leading-[24px] text-muted-foreground">
                  {step === "failed"
                    ? "Your account couldn't be deleted. Check your connection and try again."
                    : "Your account and your saved pair are removed for good. This can't be undone."}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={step === "deleting"}
                  onPress={remove}
                  className="mt-group min-h-[52px] items-center justify-center rounded-full bg-destructive active:opacity-80"
                >
                  <Text className="font-archivo-md text-[13px] uppercase leading-[18px] text-destructive-foreground" style={{ letterSpacing: 1.4 }}>
                    {step === "deleting" ? "Deleting…" : "Delete account"}
                  </Text>
                </Pressable>
                <Btn label="Keep my account" disabled={step === "deleting"} className="mt-item" onPress={() => setStep("menu")} />
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
