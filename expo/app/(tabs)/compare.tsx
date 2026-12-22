import { useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { ProfileButton } from "@/components/ProfileButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ShoePhoto } from "@/components/ShoePhoto";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { getMyPair, setComparePair, setMyPair, useComparePair, useMyPair } from "@/lib/pairs";
import { AVAILABLE, isAvailable, randomAvailable } from "@/lib/photos";
import { decode, type Shoe } from "@/lib/shoe";

export default function CompareScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const toast = useToast();
  const myPair = useMyPair();
  const pair = useComparePair();
  const shoes = pair.filter(isAvailable).map((id) => decode(id)!);
  // Two columns always: the second waits as "Coming soon" while only one edition is open.
  const columns: (Shoe | null)[] = [shoes[0] ?? null, shoes[1] ?? null];
  const canShuffle = AVAILABLE.length > 2;

  const randomPair = () => {
    tick();
    const a = randomAvailable(pair) ?? randomAvailable() ?? AVAILABLE[0];
    const b = randomAvailable([...pair, a]) ?? randomAvailable([a]);
    setComparePair(b ? [a, b] : [a]);
  };

  const pick = (shoe: Shoe) => {
    const before = getMyPair();
    success();
    toast.show({ message: "Saved as My pair", action: { label: "Undo", onPress: () => void setMyPair(before) } });
    void setMyPair(shoe.id).then((saved) => {
      if (!saved) toast.show({ message: "My pair couldn't be saved to your account. Try again." });
    });
    router.push(`/pair/${shoe.id}`);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: Platform.OS === "ios" ? 12 : insets.top + 12,
          paddingBottom: 32 + clearance,
        }}
      >
        <View className="mb-inset flex-row items-center justify-between">
          <Text accessibilityRole="header" className="font-archivo-black text-[34px] leading-[40px] text-foreground" style={{ letterSpacing: -1 }}>
            Compare
          </Text>
          <ProfileButton />
        </View>

        <View className="flex-row gap-inset">
          {columns.map((shoe, i) =>
            shoe ? (
              <View key={shoe.id} className="flex-1">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open the passport of ${shoe.name}`}
                  onPress={() => router.push(`/pair/${shoe.id}`)}
                  className="active:opacity-80"
                >
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    className="text-[26px] leading-[40px] text-foreground"
                    // The system face: local names come in scripts Archivo does not carry.
                    style={{ letterSpacing: -0.5, fontWeight: "800" }}
                  >
                    {shoe.capital.localName}
                  </Text>
                  <View className="mt-stack">
                    <ShoePhoto id={shoe.id} size="thumb" />
                  </View>
                  <Text className="mt-item font-archivo-bold text-[17px] leading-[22px] text-foreground">{shoe.name}</Text>
                  <View className="mt-stack">
                    <EditionIcons shoe={shoe} />
                  </View>
                  <Text className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">
                    {shoe.capital.name}, {shoe.capital.country}
                  </Text>
                  <Text className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">{shoe.story}</Text>
                </Pressable>

                <View className="mt-inset gap-item">
                  <Fact label="Pattern" value={shoe.pattern} />
                  <Fact label="Material" value={shoe.material} />
                  <Fact label="Base" value={shoe.baseLabel} />
                  <Fact label="Symbol" value={shoe.capital.symbol} />
                </View>
              </View>
            ) : (
              <View key={`soon-${i}`} className="flex-1">
                <View>
                  <ShoePhoto id={null} />
                </View>
                <Text className="mt-item font-archivo-bold text-[17px] leading-[22px] text-foreground">Coming soon</Text>
                <Text className="mt-inline font-archivo text-[13px] leading-[18px] text-muted-foreground">
                  The next pair to compare arrives with the next editions.
                </Text>
              </View>
            ),
          )}
        </View>

        {/* The pick buttons share one row, so they line up whatever the stories' lengths. */}
        <View className="mt-group flex-row gap-inset">
          {columns.map((shoe, i) =>
            !shoe ? (
              <View key={`soon-${i}`} className="flex-1" />
            ) : myPair === shoe.id ? (
              <View key={shoe.id} className="min-h-[52px] flex-1 items-center justify-center">
                <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">My pair</Text>
              </View>
            ) : (
              <Btn
                key={shoe.id}
                label="Pick this pair"
                variant="lime"
                accessibilityLabel={`Pick ${shoe.name}`}
                onPress={() => pick(shoe)}
                className="flex-1 px-stack"
              />
            ),
          )}
        </View>
        <Btn label="Random pair" variant="ink" disabled={!canShuffle} onPress={randomPair} className="mt-item" />
        {canShuffle ? null : (
          <Text className="mt-stack text-center font-archivo text-[13px] leading-[18px] text-muted-foreground">
            More pairs to shuffle are coming soon.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">{label}</Text>
      <Text className="font-archivo-md text-[15px] leading-[20px] text-foreground">{value}</Text>
    </View>
  );
}
