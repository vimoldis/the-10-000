import { useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ShoeArt } from "@/components/ShoeArt";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { getMyPair, setComparePair, setCurrentId, setMyPair, useComparePair, useMyPair } from "@/lib/pairs";
import { decode, randomId, type Shoe } from "@/lib/shoe";

export default function CompareScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const router = useRouter();
  const toast = useToast();
  const myPair = useMyPair();
  const pair = useComparePair();
  const shoes = pair.map((id) => decode(id)!) as [Shoe, Shoe];

  const randomPair = () => {
    tick();
    const a = randomId(pair);
    setComparePair([a, randomId([...pair, a])]);
  };

  const pick = (shoe: Shoe) => {
    const before = getMyPair();
    setMyPair(shoe.id);
    setCurrentId(shoe.id);
    success();
    toast.show({ message: "Saved as My pair", action: { label: "Undo", onPress: () => setMyPair(before) } });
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
        <View className="mb-inset flex-row items-baseline justify-between">
          <Text accessibilityRole="header" className="font-archivo-black text-[34px] leading-[40px] text-foreground" style={{ letterSpacing: -1 }}>
            Compare
          </Text>
          <Text className="font-archivo-black text-[13px] leading-[18px] tracking-[1.5px] text-muted-foreground">THE 10,000</Text>
        </View>
        <View className="flex-row gap-inset">
          {shoes.map((shoe) => (
            <View key={shoe.id} className="flex-1">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open the passport of pair ${shoe.id}`}
                onPress={() => router.push(`/pair/${shoe.id}`)}
                className="active:opacity-80"
              >
                <Text
                  className="font-archivo-black text-[34px] leading-[40px] text-foreground"
                  style={{ letterSpacing: -1, fontVariant: ["tabular-nums"] }}
                >
                  #{shoe.id}
                </Text>
                <ShoeArt shoe={shoe} className="mt-stack" />
                <Text className="mt-item font-archivo-bold text-[17px] leading-[22px] text-foreground">
                  {shoe.capital.localName}
                </Text>
                <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">
                  {shoe.capital.name}, {shoe.capital.country}
                </Text>
                <Text className="mt-inline font-archivo-bold text-[15px] leading-[20px] text-foreground">{shoe.name}</Text>
                <Text className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">{shoe.story}</Text>
              </Pressable>

              <View className="mt-inset gap-item">
                <Fact label="Pattern" value={shoe.pattern} />
                <Fact label="Material" value={shoe.material} />
                <Fact label="Base" value={shoe.baseLabel} />
                <Fact label="Symbol" value={shoe.capital.symbol} />
              </View>
            </View>
          ))}
        </View>

        {/* The two pick buttons share one row, so they line up whatever the stories' lengths. */}
        <View className="mt-group flex-row gap-inset">
          {shoes.map((shoe) =>
            myPair === shoe.id ? (
              <View key={shoe.id} className="min-h-[52px] flex-1 items-center justify-center">
                <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">My pair</Text>
              </View>
            ) : (
              <Btn
                key={shoe.id}
                label="Pick this pair"
                variant="lime"
                accessibilityLabel={`Pick pair ${shoe.id}`}
                onPress={() => pick(shoe)}
                className="flex-1 px-stack"
              />
            ),
          )}
        </View>
        <Btn label="Random pair" variant="ink" onPress={randomPair} className="mt-item" />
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
