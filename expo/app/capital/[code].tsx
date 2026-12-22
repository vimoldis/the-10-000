import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { EditionFilters } from "@/components/EditionFilters";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav } from "@/components/TopNav";
import { Label, LocalName, MarkedLabel, Serif } from "@/components/Type";
import { useFilters } from "@/lib/filters";
import { useColumns, useWide } from "@/lib/layout";
import { isAvailable, useAvailable } from "@/lib/photos";
import { capitalByCode, decode, editionsOf, LOCAL_NAME_NOTE, regionOf } from "@/lib/shoe";

export default function CapitalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ code: string }>();
  const capital = capitalByCode(String(params.code ?? ""));
  const filters = useFilters();
  // Re-renders as photos arrive from storage.
  useAvailable();
  const wide = useWide();
  const { columns, width } = useColumns(wide ? 200 : 150, 12, wide ? 48 : 20);

  if (!capital) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <Serif>No capital here.</Serif>
        <Btn label="Find a capital" variant="solid" className="mt-group self-start" onPress={() => router.replace("/find")} />
      </View>
    );
  }

  const all = editionsOf(capital.code, filters);
  // Open editions lead; the rest follow as "Coming soon".
  const ids = [...all.filter(isAvailable), ...all.filter((id) => !isAvailable(id))];
  const open = all.filter(isAvailable).length;

  const header = (
    <View className="pb-inset">
      <Stack.Screen options={{ title: capital.name, headerShown: !wide }} />
      {wide ? <TopNav className="mb-group" /> : null}
      <View className={wide ? "" : "px-margin"}>
        <MarkedLabel>{capital.country}</MarkedLabel>
        <Serif accessibilityRole="header" className="mt-item">
          {capital.name}
        </Serif>
        <LocalName size={22} className="mt-inline text-muted-foreground">
          {capital.localName}
        </LocalName>
        <Text className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">
          {capital.scriptPending ? `Local script pending. ${LOCAL_NAME_NOTE}` : LOCAL_NAME_NOTE}
        </Text>

        <View className="mt-inset flex-row items-center gap-item">
          <View
            accessibilityLabel={`Accent colour ${capital.accent}`}
            className="h-[10px] w-[10px] rounded-full border-hairline border-foreground/30"
            style={{ backgroundColor: capital.accent }}
          />
          <Text className="flex-1 font-archivo text-[15px] leading-[22px] text-foreground">
            {capital.symbol}, {regionOf(capital)}
          </Text>
        </View>
      </View>

      <View className={wide ? "-mx-margin mt-group" : "mt-group"}>
        <EditionFilters startOpen />
      </View>

      <Label className={wide ? "mt-group" : "mt-group px-margin"}>
        {ids.length === 100 ? "All 100 editions" : `${ids.length} of 100 editions`}
        {open ? `, ${open} here now` : ", all coming soon"}
      </Label>
    </View>
  );

  return (
    <FlatList
      key={columns}
      className="flex-1 bg-background"
      data={ids}
      numColumns={columns}
      keyExtractor={(id) => id}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={header}
      columnWrapperStyle={columns > 1 ? { gap: 12, paddingHorizontal: wide ? 48 : 20 } : undefined}
      ListHeaderComponentStyle={wide ? { paddingHorizontal: 48 } : undefined}
      contentContainerStyle={{ paddingTop: wide ? insets.top + 16 : 12, paddingBottom: Math.max(insets.bottom, 12) + 20, rowGap: 20 }}
      renderItem={({ item }) => {
        const shoe = decode(item)!;
        if (!isAvailable(item)) {
          return (
            <View accessible accessibilityLabel={`${shoe.pattern}, ${shoe.material}, ${shoe.baseLabel}: coming soon`} style={{ width }}>
              <ShoePhoto id={item} size="thumb" />
              <View className="mt-stack opacity-50">
                <EditionIcons shoe={shoe} size={18} />
              </View>
              <Text className="mt-inline font-archivo text-[13px] leading-[18px] text-muted-foreground">
                {shoe.pattern}, {shoe.material}, {shoe.accentBase ? "accent base" : "white base"}
              </Text>
            </View>
          );
        }
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${shoe.name}: ${shoe.pattern}, ${shoe.material}, ${shoe.baseLabel}`}
            onPress={() => router.push(`/pair/${shoe.id}`)}
            className="active:opacity-70"
            style={{ width }}
          >
            <ShoePhoto id={shoe.id} size="thumb" />
            <View className="mt-stack">
              <EditionIcons shoe={shoe} size={18} />
            </View>
            <Text className="mt-inline font-archivo text-[13px] leading-[18px] text-foreground">
              {shoe.pattern}, {shoe.material}, {shoe.accentBase ? "accent base" : "white base"}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}
