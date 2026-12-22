import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { EditionFilters } from "@/components/EditionFilters";
import { ShoePhoto } from "@/components/ShoePhoto";
import { useFilters } from "@/lib/filters";
import { useColumns } from "@/lib/layout";
import { isAvailable } from "@/lib/photos";
import { capitalByCode, decode, editionsOf, LOCAL_NAME_NOTE, regionOf } from "@/lib/shoe";

export default function CapitalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ code: string }>();
  const capital = capitalByCode(String(params.code ?? ""));
  const filters = useFilters();
  const { columns, width } = useColumns(150);

  if (!capital) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <Text className="font-archivo-bold text-[22px] leading-[28px] text-foreground">No capital here.</Text>
        <Btn label="Find a capital" variant="ink" className="mt-group" onPress={() => router.replace("/")} />
      </View>
    );
  }

  const all = editionsOf(capital.code, filters);
  // Open editions lead; the rest follow as "Coming soon".
  const ids = [...all.filter(isAvailable), ...all.filter((id) => !isAvailable(id))];
  const open = all.filter(isAvailable).length;

  const header = (
    <View className="pb-inset">
      <Stack.Screen options={{ title: capital.name }} />
      <View className="px-margin">
        <Text
          adjustsFontSizeToFit
          numberOfLines={2}
          className="text-foreground"
          // The system face: local names come in scripts Archivo does not carry.
          style={{ fontSize: 44, lineHeight: 52, letterSpacing: -1, fontWeight: "800" }}
        >
          {capital.localName}
        </Text>
        <Text className="font-archivo text-[13px] leading-[18px] text-muted-foreground">
          {capital.scriptPending ? `Local script pending. ${LOCAL_NAME_NOTE}` : LOCAL_NAME_NOTE}
        </Text>

        <View className="mt-inset flex-row items-center gap-item">
          <View
            accessibilityLabel={`Accent colour ${capital.accent}`}
            className="h-[20px] w-[20px] rounded-full border-hairline border-foreground/20"
            style={{ backgroundColor: capital.accent }}
          />
          <Text className="flex-1 font-archivo-md text-[17px] leading-[22px] text-foreground">
            {capital.name}, {capital.country}
          </Text>
        </View>
        <Text className="mt-inline font-archivo text-[15px] leading-[20px] text-muted-foreground">
          {capital.symbol} · {regionOf(capital)}
        </Text>
      </View>

      <View className="mt-group">
        <EditionFilters startOpen />
      </View>

      <Text className="mt-group px-margin font-archivo text-[13px] leading-[18px] text-muted-foreground">
        {ids.length === 100 ? "All 100 editions" : `${ids.length} of 100 editions`}
        {open ? ` · ${open} here now` : " · all coming soon"}
      </Text>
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
      columnWrapperStyle={columns > 1 ? { gap: 12, paddingHorizontal: 20 } : undefined}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: Math.max(insets.bottom, 12) + 20, rowGap: 20 }}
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
                {shoe.pattern}, {shoe.material}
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
            <Text className="mt-inline font-archivo-md text-[13px] leading-[18px] text-foreground">
              {shoe.pattern}, {shoe.material}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}
