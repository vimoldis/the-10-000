import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import {
  FlatList,
  type FlatListInstance,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { Dropdown } from "@/components/Dropdown";
import { LimeFill, LimeIcon, useLime } from "@/components/Lime";
import { TopNav, useBottomClearance } from "@/components/TopNav";
import { Label, Rule, Serif } from "@/components/Type";
import { Input } from "@/components/ui/Input";
import { setFilters, useFilters } from "@/lib/filters";
import { readable, useWide } from "@/lib/layout";
import { type Capital, findCapitals, heroIdOf, WORLD_PARTS } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function FindScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useBottomClearance();
  const colors = useThemeColors();
  const lime = useLime();
  const router = useRouter();
  const wide = useWide();
  const filters = useFilters();
  const [focused, setFocused] = useState(false);
  const listRef = useRef<FlatListInstance>(null);
  // The back-to-top button shows once the list has moved down.
  const [scrolled, setScrolled] = useState(false);
  const results = findCapitals(filters.query, filters.part);

  // Search and part of the world: above the list on a phone, the sidebar on a wide window.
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

      <View className={cn("px-margin", wide ? "mt-group" : "mt-inset")}>
        <Dropdown
          label="Part of the world"
          value={filters.part}
          options={WORLD_PARTS}
          onChange={(part) => setFilters({ part })}
        />
      </View>
    </View>
  );

  const count = (
    <Label className="px-margin pb-item">
      {results.length === 1 ? "1 capital" : `${results.length} capitals`}
    </Label>
  );

  const empty = (
    <View className="px-margin pt-inset">
      <Serif size="name">No capital matches.</Serif>
      <Text className="mt-stack font-archivo text-[15px] leading-[22px] text-muted-foreground">
        Try a country or a capital, or clear the search and part of the world.
      </Text>
      <Btn
        label="Show all capitals"
        className="mt-inset self-start"
        onPress={() => setFilters({ query: "", part: null })}
      />
    </View>
  );

  const list = (header: React.ReactElement, style: object) => (
    <View className="flex-1">
      <FlatList
        ref={listRef}
        onScroll={(event) => setScrolled(event.nativeEvent.contentOffset.y > 240)}
        scrollEventThrottle={64}
        className="flex-1"
        data={results}
        keyExtractor={(capital) => capital.code}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <CapitalRow capital={item} onPress={() => router.push(`/pair/${heroIdOf(item.code)}`)} />
        )}
        contentContainerStyle={style}
      />
      {scrolled ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to top"
          {...lime.handlers}
          onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
          className="absolute min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-hairline border-foreground/30 bg-background"
          style={{ right: 20, bottom: 16 + clearance }}
        >
          <LimeFill progress={lime.progress} />
          <LimeIcon name="arrow.up" size={22} progress={lime.progress} />
        </Pressable>
      ) : undefined}
    </View>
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
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="bg-background"
    >
      {list(
        <View>
          <TopNav className="px-margin" />
          <Serif accessibilityRole="header" className="mb-inset mt-inset px-margin">
            Find
          </Serif>
          {controls}
          <View className="mt-group">{count}</View>
        </View>,
        {
          ...readable,
          paddingTop: Platform.OS === "ios" ? 4 : insets.top + 4,
          paddingBottom: 32 + clearance,
        },
      )}
    </KeyboardAvoidingView>
  );
}

function Separator() {
  return <Rule className="mx-margin" />;
}

function CapitalRow({ capital, onPress }: { capital: Capital; onPress: () => void }) {
  const colors = useThemeColors();
  const local =
    capital.localName.toLowerCase() === capital.name.toLowerCase() ? "" : capital.localName;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${capital.name}, ${capital.country}. Symbol: ${capital.symbol}`}
      onPress={onPress}
      className="min-h-[76px] flex-row items-center gap-inset px-margin py-item active:bg-secondary"
    >
      <View className="flex-1">
        <View className="flex-row items-baseline gap-item">
          <Serif size="small" className="shrink">
            {capital.name}
          </Serif>
          {local ? (
            <Text
              numberOfLines={1}
              className="shrink text-[15px] leading-[22px] text-muted-foreground"
              style={{ fontWeight: "300" }}
            >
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
