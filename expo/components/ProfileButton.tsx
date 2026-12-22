import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { useAccountEmail } from "@/lib/account";
import { deleteAccount } from "@/lib/api.gen";
import { signOut } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The small profile icon, top right: who is signed in, and Sign out. */
export function ProfileButton() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const email = useAccountEmail();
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
        accessibilityLabel="Profile"
        onPress={() => setOpen(true)}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-60"
      >
        <SymbolView {...symbolProps("person.circle")} size={26} tintColor={colors.foreground} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Close" onPress={close} className="flex-1 justify-end bg-black/40">
          {/* Taps inside the card stay inside it. */}
          <Pressable
            accessible={false}
            onPress={() => {}}
            className="w-full max-w-[640px] self-center rounded-t-[20px] bg-background px-margin pt-group"
            style={{ paddingBottom: Math.max(insets.bottom, 12) + 12 }}
          >
            {step === "menu" ? (
              <View>
                <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">Signed in with Google</Text>
                <Text className="mt-inline font-archivo-bold text-[17px] leading-[22px] text-foreground">{email ?? "Your account"}</Text>
                <Btn label="Sign out" variant="ink" className="mt-group" onPress={() => void signOut()} />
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
                <Text accessibilityRole="header" className="font-archivo-bold text-[22px] leading-[28px] text-foreground">
                  Delete your account?
                </Text>
                <Text className="mt-stack font-archivo text-[17px] leading-[24px] text-muted-foreground">
                  {step === "failed"
                    ? "Your account couldn't be deleted. Check your connection and try again."
                    : "Your account and your saved pair are removed for good. This can't be undone."}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={step === "deleting"}
                  onPress={remove}
                  className="mt-group min-h-[52px] items-center justify-center rounded-control bg-destructive active:opacity-80"
                >
                  <Text className="font-archivo-bold text-[17px] leading-[22px] text-destructive-foreground">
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
