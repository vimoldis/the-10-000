import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { ShoeArt } from "@/components/ShoeArt";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { setCurrentId, useCurrentId, useMyPair } from "@/lib/pairs";
import { CAPITALS, cleanId, decode, randomId, withCapital } from "@/lib/shoe";
import { useToastClearance } from "@/lib/toast-clearance";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function FindScreen() {
  const insets = useSafeAreaInsets();
  // The pinned bar is 12 + 52 pt tall above the safe area; toasts rise clear of it.
  useToastClearance(64);
  const colors = useThemeColors();
  const router = useRouter();
  const id = useCurrentId();
  const myPairId = useMyPair();
  const shoe = decode(id);
  const myPair = myPairId ? decode(myPairId) : null;
  const prefix = id.slice(0, 2);

  const type = (text: string) => {
    const next = cleanId(text);
    setCurrentId(next);
    if (next.length === 4) Keyboard.dismiss();
  };

  const pickCapital = (code: string) => {
    tick();
    setCurrentId(withCapital(id, code));
  };

  const random = () => {
    tick();
    Keyboard.dismiss();
    setCurrentId(randomId([id]));
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="bg-background"
    >
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, paddingTop: insets.top + 12, paddingBottom: 32 }}
      >
        <View className="flex-row items-baseline justify-between px-margin">
          <Text accessibilityRole="header" className="font-archivo-black text-[15px] leading-[20px] tracking-[1.5px] text-foreground">
            THE 10,000
          </Text>
          <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">Air Force 1 Low</Text>
        </View>

        {/* The number is the control and the pair's identity. */}
        <View className="mt-item flex-row items-center px-margin">
          <Text className="font-archivo-black text-[44px] leading-[52px] text-muted-foreground">#</Text>
          <TextInput
            value={id}
            onChangeText={type}
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={4}
            selectTextOnFocus
            placeholder="0000"
            placeholderTextColor={colors.border}
            selectionColor={colors.foreground}
            accessibilityLabel="Pair number, four digits"
            className="min-h-[124px] flex-1 p-0 font-archivo-black text-foreground"
            style={{ fontSize: 108, lineHeight: 124, letterSpacing: -3, fontVariant: ["tabular-nums"] }}
          />
        </View>

        <View className="px-margin">
          {shoe ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open the passport of pair ${shoe.id}`}
              onPress={() => router.push(`/pair/${shoe.id}`)}
              className="active:opacity-80"
            >
              <ShoeArt shoe={shoe} />
              <View className="mt-stack flex-row items-baseline justify-between gap-inset">
                <Text className="flex-1 font-archivo-bold text-[22px] leading-[28px] text-foreground">{shoe.name}</Text>
                <Text className="font-archivo-bold text-[17px] leading-[28px] text-muted-foreground">
                  {shoe.capital.localName === shoe.capital.name ? "" : shoe.capital.localName}
                </Text>
              </View>
            </Pressable>
          ) : (
            <View className="justify-end" style={{ aspectRatio: 400 / 210 }}>
              <Text className="font-archivo-bold text-[22px] leading-[28px] text-foreground">
                {id.length < 4 ? "Four digits make a pair." : `No capital carries ${prefix} yet.`}
              </Text>
              <Text className="mt-inline font-archivo text-[17px] leading-[22px] text-muted-foreground">
                {id.length < 4 ? "Keep typing, or start from a capital below." : "Start from one of the five below."}
              </Text>
            </View>
          )}
        </View>

        {/* Capitals: the first two digits. */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="mt-group"
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {CAPITALS.map((capital) => {
            const selected = capital.code === prefix;
            return (
              <Pressable
                key={capital.code}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${capital.name}, capital ${capital.code}`}
                onPress={() => pickCapital(capital.code)}
                className={cn(
                  "min-h-[64px] min-w-[108px] justify-center rounded-control px-inset py-stack",
                  selected ? "bg-[#CDE05F] dark:bg-[#CDE05F]" : "bg-secondary active:bg-border",
                )}
              >
                <Text
                  className={cn(
                    "font-archivo-black text-[22px] leading-[26px]",
                    selected ? "text-[#1A1714] dark:text-[#1A1714]" : "text-foreground",
                  )}
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {capital.code}
                </Text>
                <Text
                  className={cn(
                    "font-archivo-md text-[13px] leading-[18px]",
                    selected ? "text-[#1A1714] dark:text-[#1A1714]" : "text-muted-foreground",
                  )}
                >
                  {capital.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mt-group px-margin">
          <Row
            title="Compare two pairs"
            detail={shoe ? `#${shoe.id} against another` : "Side by side"}
            onPress={() => router.push(shoe ? `/compare?a=${shoe.id}` : "/compare")}
          />
          {myPair ? (
            <>
              <View className="h-hairline bg-border" />
              <Row title="My pair" detail={`#${myPair.id} · ${myPair.name}`} onPress={() => router.push(`/pair/${myPair.id}`)} />
            </>
          ) : null}
        </View>
      </ScrollView>

      <View
        className="flex-row gap-item bg-background px-margin pt-item"
        style={{ ...readable, paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Btn label="Random" onPress={random} className="flex-1" />
        <Btn
          label="See passport"
          variant="lime"
          disabled={!shoe}
          onPress={() => shoe && router.push(`/pair/${shoe.id}`)}
          className="flex-[1.4]"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function Row({ title, detail, onPress }: { title: string; detail: string; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[64px] flex-row items-center gap-item py-item active:opacity-60"
    >
      <View className="flex-1">
        <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">{title}</Text>
        <Text className="font-archivo text-[15px] leading-[20px] text-muted-foreground">{detail}</Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={colors.mutedForeground} />
    </Pressable>
  );
}
