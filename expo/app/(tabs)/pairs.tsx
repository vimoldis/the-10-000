import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ShoePhoto } from "@/components/ShoePhoto";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { setComparePair, useMyPair } from "@/lib/pairs";
import { AVAILABLE, isAvailable, randomAvailable } from "@/lib/photos";
import { decode, type Shoe } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { palette, useThemeColors } from "@/lib/theme";

export default function PairsScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const router = useRouter();
  const myPairId = useMyPair();
  const myPair = myPairId && isAvailable(myPairId) ? decode(myPairId) : null;
  const shoes = AVAILABLE.map((id) => decode(id)!);

  const random = () => {
    tick();
    const id = randomAvailable();
    if (id) router.push(`/pair/${id}`);
  };

  const compare = (shoe: Shoe) => {
    const other = randomAvailable([shoe.id]);
    setComparePair(other ? [shoe.id, other] : [shoe.id]);
    router.navigate("/compare");
  };

  const header = (
    <View className="pb-inset">
      <View className="flex-row items-baseline justify-between">
        <Text accessibilityRole="header" className="font-archivo-black text-[34px] leading-[40px] text-foreground" style={{ letterSpacing: -1 }}>
          Pairs
        </Text>
        <Text className="font-archivo-black text-[13px] leading-[18px] tracking-[1.5px] text-muted-foreground">THE 10,000</Text>
      </View>
      <Text className="mt-stack font-archivo text-[15px] leading-[20px] text-muted-foreground">
        The first editions. Every other pair is coming soon.
      </Text>

      {myPair ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`My pair: ${myPair.name}`}
          onPress={() => router.push(`/pair/${myPair.id}`)}
          className="mt-inset min-h-[64px] flex-row items-center gap-item rounded-control bg-[#CDE05F] px-inset py-item active:bg-[#BDD04C] dark:bg-[#CDE05F] dark:active:bg-[#BDD04C]"
        >
          <View className="flex-1">
            <Text className="font-archivo text-[13px] leading-[18px] text-[#1A1714] dark:text-[#1A1714]">My pair</Text>
            <Text className="font-archivo-bold text-[17px] leading-[22px] text-[#1A1714] dark:text-[#1A1714]">{myPair.name}</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={palette.light.foreground} />
        </Pressable>
      ) : null}

      <Btn label="Random pair" variant="ink" onPress={random} className="mt-inset" />
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={shoes}
      keyExtractor={(shoe) => shoe.id}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={header}
      ItemSeparatorComponent={Gap}
      contentContainerStyle={{
        ...readable,
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "ios" ? 12 : insets.top + 12,
        paddingBottom: 32 + clearance,
      }}
      renderItem={({ item: shoe }) => (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open the passport of ${shoe.name}`}
            onPress={() => router.push(`/pair/${shoe.id}`)}
            className="active:opacity-80"
          >
            <ShoePhoto id={shoe.id} />
            <View className="mt-item flex-row items-center justify-between gap-inset">
              <Text className="flex-1 font-archivo-bold text-[22px] leading-[28px] text-foreground">{shoe.name}</Text>
              <EditionIcons shoe={shoe} />
            </View>
            <Text className="font-archivo text-[15px] leading-[20px] text-muted-foreground">
              {shoe.capital.localName === shoe.capital.name ? "" : `${shoe.capital.localName} · `}
              {shoe.capital.name}, {shoe.capital.country}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Compare ${shoe.name} with another pair`}
            onPress={() => compare(shoe)}
            className="min-h-[44px] flex-row items-center gap-stack active:opacity-60"
          >
            <Text className="font-archivo-md text-[15px] leading-[20px] text-foreground">Compare with another pair</Text>
            <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
          </Pressable>
        </View>
      )}
    />
  );
}

function Gap() {
  return <View className="h-[20px]" />;
}
