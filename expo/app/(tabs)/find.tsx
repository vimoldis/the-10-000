import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { Chip } from "@/components/Chip";
import { EditionFilters } from "@/components/EditionFilters";
import { TopNav, useBottomClearance } from "@/components/TopNav";
import { Label, Rule, Serif } from "@/components/Type";
import { Input } from "@/components/ui/Input";
import { setFilters, toggle, useFilters } from "@/lib/filters";
import { readable, useWide } from "@/lib/layout";
import { type Capital, findCapitals, REGIONS } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function FindScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useBottomClearance();
  const colors = useThemeColors();
  const router = useRouter();
  const wide = useWide();
  const filters = useFilters();
  const [focused, setFocused] = useState(false);
  const results = findCapitals(filters.query, filters.regions);

  const regions = REGIONS.map((region, i) => (
    <Chip
      key={region}
      label={region}
      selected={filters.regions.includes(i)}
      onPress={() => setFilters({ regions: toggle(filters.regions, i) })}
    />
  ));

  // Search, regions and the edition filters: a strip above the list on a phone, the sidebar on a wide window.
  const controls = (
    <View>
      <View className="px-margin">
        <Input
          value={filters.query}
          onChangeText={(query) => setFilters({ query })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Country or capital"
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Search by country or capital"
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
          clearButtonMode="while-editing"
          className={cn(
            "min-h-[52px] rounded-full border-hairline bg-transparent px-[20px] font-archivo text-[16px]",
            focused ? "border-highlight" : "border-foreground/30",
          )}
        />
      </View>

      {wide ? (
        <View className="mt-group px-margin">
          <Label>Region</Label>
          <View className="mt-stack flex-row flex-wrap gap-stack">{regions}</View>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="mt-item"
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {regions}
        </ScrollView>
      )}

      <View className={wide ? "mt-group" : "mt-inset"}>
        <EditionFilters wrap={wide} startOpen={wide} regions />
      </View>
    </View>
  );

  const count = (
    <Label className="px-margin pb-item">{results.length === 1 ? "1 capital" : `${results.length} capitals`}</Label>
  );

  const empty = (
    <View className="px-margin pt-inset">
      <Serif size="name">No capital matches.</Serif>
      <Text className="mt-stack font-archivo text-[15px] leading-[22px] text-muted-foreground">
        Try a country or a capital, or clear the search and region.
      </Text>
      <Btn label="Show all capitals" className="mt-inset self-start" onPress={() => setFilters({ query: "", regions: [] })} />
    </View>
  );

  const list = (header: React.ReactElement, style: object) => (
    <FlatList
      className="flex-1"
      data={results}
      keyExtractor={(capital) => capital.code}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => <CapitalRow capital={item} onPress={() => router.push(`/capital/${item.code}`)} />}
      contentContainerStyle={style}
    />
  );

  if (wide) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 16 }}>
        <TopNav className="px-[48px]" />
        <View className="w-full max-w-[1440px] flex-1 flex-row self-center px-[28px]">
          <ScrollView
            className="w-[360px] grow-0"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: 32, paddingBottom: 48 }}
          >
            <Serif accessibilityRole="header" className="mb-group px-margin">
              Find
            </Serif>
            {controls}
          </ScrollView>
          <View className="w-hairline bg-foreground/20" style={{ marginVertical: 32 }} />
          {list(count, { paddingTop: 48, paddingBottom: 48 })}
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      {list(
        <View>
          <TopNav className="px-margin" />
          <Serif accessibilityRole="header" className="mb-inset mt-inset px-margin">
            Find
          </Serif>
          {controls}
          <View className="mt-group">{count}</View>
        </View>,
        { ...readable, paddingTop: Platform.OS === "ios" ? 4 : insets.top + 4, paddingBottom: 32 + clearance },
      )}
    </KeyboardAvoidingView>
  );
}

function Separator() {
  return <Rule className="mx-margin" />;
}

function CapitalRow({ capital, onPress }: { capital: Capital; onPress: () => void }) {
  const colors = useThemeColors();
  const local = capital.localName === capital.name ? "" : capital.localName;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${capital.name}, ${capital.country}. Symbol: ${capital.symbol}`}
      onPress={onPress}
      className="min-h-[76px] flex-row items-center gap-inset px-margin py-item active:bg-secondary"
    >
      <View className="h-[10px] w-[10px] rounded-full border-hairline border-foreground/30" style={{ backgroundColor: capital.accent }} />
      <View className="flex-1">
        <View className="flex-row items-baseline gap-item">
          <Serif size="small" className="shrink">
            {capital.name}
          </Serif>
          {local ? (
            <Text numberOfLines={1} className="shrink text-[15px] leading-[22px] text-muted-foreground" style={{ fontWeight: "300" }}>
              {local}
            </Text>
          ) : null}
        </View>
        <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">
          {capital.country}, {capital.symbol}
        </Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
    </Pressable>
  );
}
