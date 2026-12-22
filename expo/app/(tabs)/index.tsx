import { useRouter } from "expo-router";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/Chip";
import { EditionFilters } from "@/components/EditionFilters";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Input } from "@/components/ui/Input";
import { setFilters, toggle, useFilters } from "@/lib/filters";
import { readable } from "@/lib/layout";
import { type Capital, findCapitals, inkOn, REGIONS } from "@/lib/shoe";
import { useThemeColors } from "@/lib/theme";

export default function FindScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const router = useRouter();
  const filters = useFilters();
  const results = findCapitals(filters.query, filters.region);

  const header = (
    <View>
      <View className="flex-row items-baseline justify-between px-margin">
        <Text accessibilityRole="header" className="font-archivo-black text-[34px] leading-[40px] text-foreground" style={{ letterSpacing: -1 }}>
          Find
        </Text>
        <Text className="font-archivo-black text-[13px] leading-[18px] tracking-[1.5px] text-muted-foreground">THE 10,000</Text>
      </View>

      <View className="mt-item px-margin">
        <Input
          value={filters.query}
          onChangeText={(query) => setFilters({ query })}
          placeholder="Country or capital"
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Search by country or capital"
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
          clearButtonMode="while-editing"
          className="min-h-[52px] font-archivo text-[17px]"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="mt-item"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {REGIONS.map((region, i) => (
          <Chip
            key={region}
            label={region}
            selected={filters.region === i}
            onPress={() => setFilters({ region: toggle(filters.region, i) })}
          />
        ))}
      </ScrollView>

      <View className="mt-inset">
        <EditionFilters />
      </View>

      <Text className="mt-group px-margin pb-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">
        {results.length === 1 ? "1 capital" : `${results.length} capitals`}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={results}
        keyExtractor={(capital) => capital.code}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View className="px-margin pt-inset">
            <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">No capital matches.</Text>
            <Text className="mt-inline font-archivo text-[15px] leading-[20px] text-muted-foreground">
              Try a country or a capital, or clear the search and region.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setFilters({ query: "", region: null })}
              className="mt-inset min-h-[52px] items-center justify-center rounded-control bg-secondary active:bg-border"
            >
              <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">Show all capitals</Text>
            </Pressable>
          </View>
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => <CapitalRow capital={item} onPress={() => router.push(`/capital/${item.code}`)} />}
        contentContainerStyle={{
          ...readable,
          paddingTop: Platform.OS === "ios" ? 12 : insets.top + 12,
          paddingBottom: 32 + clearance,
        }}
      />
    </KeyboardAvoidingView>
  );
}

function Separator() {
  return <View className="ml-[84px] mr-margin h-hairline bg-border" />;
}

function CapitalRow({ capital, onPress }: { capital: Capital; onPress: () => void }) {
  const local = capital.localName === capital.name ? "" : capital.localName;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${capital.name}, ${capital.country}. Symbol: ${capital.symbol}`}
      onPress={onPress}
      className="min-h-[72px] flex-row items-center gap-inset px-margin py-item active:bg-secondary"
    >
      {/* The accent swatch carries the capital's two digits. */}
      <View
        className="h-[48px] w-[48px] items-center justify-center rounded-control border-hairline border-foreground/10"
        style={{ backgroundColor: capital.accent }}
      >
        <Text
          className={inkOn(capital.accent) ? "font-archivo-black text-[17px] text-[#1A1714]" : "font-archivo-black text-[17px] text-white"}
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {capital.code}
        </Text>
      </View>
      <View className="flex-1">
        <View className="flex-row items-baseline gap-stack">
          <Text className="shrink font-archivo-bold text-[17px] leading-[22px] text-foreground">{capital.name}</Text>
          {local ? (
            <Text numberOfLines={1} className="shrink font-archivo-md text-[15px] leading-[22px] text-muted-foreground">
              {local}
            </Text>
          ) : null}
        </View>
        <Text className="font-archivo text-[15px] leading-[20px] text-muted-foreground">{capital.country}</Text>
        <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">{capital.symbol}</Text>
      </View>
    </Pressable>
  );
}
