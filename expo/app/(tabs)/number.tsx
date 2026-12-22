import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ShoePhoto } from "@/components/ShoePhoto";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { setComparePair, setCurrentId, useCurrentId, useMyPair } from "@/lib/pairs";
import { AVAILABLE, isAvailable, randomAvailable } from "@/lib/photos";
import { cleanId, decode } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function NumberScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const router = useRouter();
  const id = useCurrentId();
  const myPairId = useMyPair();
  const decoded = decode(id);
  // Only open editions are shown; a hidden one keeps its number and says "Coming soon".
  const shoe = decoded && isAvailable(decoded.id) ? decoded : null;
  const myPair = myPairId && isAvailable(myPairId) ? decode(myPairId) : null;

  const type = (text: string) => {
    const next = cleanId(text);
    setCurrentId(next);
    if (next.length === 4) Keyboard.dismiss();
  };

  const random = () => {
    tick();
    Keyboard.dismiss();
    setCurrentId(randomAvailable([id]) ?? AVAILABLE[0] ?? id);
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
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          ...readable,
          paddingTop: Platform.OS === "ios" ? 12 : insets.top + 12,
          paddingBottom: 32 + clearance,
        }}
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
              <ShoePhoto id={shoe.id} />
              <View className="mt-stack flex-row items-baseline justify-between gap-inset">
                <Text className="flex-1 font-archivo-bold text-[22px] leading-[28px] text-foreground">{shoe.name}</Text>
                <Text className="font-archivo-bold text-[17px] leading-[28px] text-muted-foreground">
                  {shoe.capital.localName === shoe.capital.name ? "" : shoe.capital.localName}
                </Text>
              </View>
              <Text className="font-archivo text-[15px] leading-[20px] text-muted-foreground">
                {shoe.capital.name}, {shoe.capital.country}
              </Text>
            </Pressable>
          ) : (
            <View>
              <ShoePhoto id={id.length === 4 ? id : null} />
              <Text className="mt-stack font-archivo-bold text-[22px] leading-[28px] text-foreground">
                {id.length === 4 ? "This pair is coming soon." : "Four digits make a pair."}
              </Text>
              <Text className="mt-inline font-archivo text-[17px] leading-[22px] text-muted-foreground">
                {id.length === 4 ? "Random shows a pair that is already here." : "Keep typing, or press Random."}
              </Text>
            </View>
          )}
        </View>

        <View className="mt-inset flex-row gap-item px-margin">
          <Btn label="Random" onPress={random} className="flex-1" />
          <Btn
            label="See passport"
            variant="lime"
            disabled={!shoe}
            onPress={() => shoe && router.push(`/pair/${shoe.id}`)}
            className="flex-[1.4]"
          />
        </View>

        <View className="mt-group px-margin">
          <Row
            title="Compare two pairs"
            detail={shoe ? `#${shoe.id} against another` : "Side by side"}
            onPress={() => {
              if (shoe) setComparePair([shoe.id, ...[randomAvailable([shoe.id])].filter((v): v is string => v !== null)]);
              router.navigate("/compare");
            }}
          />
          {shoe ? (
            <>
              <View className="h-hairline bg-border" />
              <Row
                title={`All ${shoe.capital.name} editions`}
                detail={`100 pairs starting with ${shoe.capital.code}`}
                onPress={() => router.push(`/capital/${shoe.capital.code}`)}
              />
            </>
          ) : null}
          {myPair ? (
            <>
              <View className="h-hairline bg-border" />
              <Row title="My pair" detail={`#${myPair.id} · ${myPair.name}`} onPress={() => router.push(`/pair/${myPair.id}`)} />
            </>
          ) : null}
        </View>
      </ScrollView>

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
