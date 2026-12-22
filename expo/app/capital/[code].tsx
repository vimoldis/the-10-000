import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionFilters } from "@/components/EditionFilters";
import { EditionIcons } from "@/components/EditionIcons";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav } from "@/components/TopNav";
import { Label, LocalName, MarkedLabel, Serif } from "@/components/Type";
import { readable, useWide } from "@/lib/layout";
import { editionsWithPhoto, useAvailable } from "@/lib/photos";
import { capitalByCode, chooserStart, closestEdition, decode, LOCAL_NAME_NOTE, regionOf, withChoice } from "@/lib/shoe";

/**
 * A capital's edition chooser: one large photo that follows the pattern, material and colour placement chosen below it.
 * A combination without a photo of its own shows the closest edition of this capital that has one, and says so.
 */
export default function CapitalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ code: string; edition?: string }>();
  const capital = capitalByCode(String(params.code ?? ""));
  // The page opens on one whole edition (the one it was opened from, else the capital's main one), so every group
  // of buttons has its choice from the start.
  const start = chooserStart(capital?.code ?? "", params.edition);
  const [picked, setPicked] = useState(start);
  const chosen = capital && picked.startsWith(capital.code) ? picked : start;
  // Re-renders as photos arrive from storage.
  useAvailable();
  const wide = useWide();

  if (!capital) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <Serif>No capital here.</Serif>
        <Btn label="Find a capital" variant="solid" className="mt-group self-start" onPress={() => router.replace("/find")} />
      </View>
    );
  }

  // The chosen combination names the edition: its name, story and icons. The photo is its own, or the closest one.
  const shoe = decode(chosen)!;
  const withPhoto = editionsWithPhoto(capital.code);
  const shown = closestEdition(shoe.id, withPhoto);
  const exact = shown === shoe.id;

  const note = (text: string) => (
    <Text accessibilityLiveRegion="polite" className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">
      {text}
    </Text>
  );

  const photo = shown ? (
    <View>
      <ShoePhoto id={shown} fade={450} />
      {exact ? null : note("Closest available edition — this one is coming soon")}
    </View>
  ) : (
    note("Photos of this capital are coming soon")
  );

  const heading = (
    <View>
      <MarkedLabel>{capital.country}</MarkedLabel>
      <View className="mt-item flex-row items-end justify-between gap-inset">
        <Serif accessibilityRole="header" className="flex-1">
          {shoe.name}
        </Serif>
        <View className="pb-stack">
          <EditionIcons shoe={shoe} />
        </View>
      </View>
      <LocalName size={22} className="mt-inline text-muted-foreground">
        {capital.localName}
      </LocalName>
      <Label className="mt-item text-foreground">
        {shoe.pattern}, {shoe.material}, {shoe.baseLabel}
      </Label>
      <Text className="mt-item font-archivo text-[16px] leading-[25px] text-muted-foreground">{shoe.story}</Text>
    </View>
  );

  const detail = shown ? (
    <Btn label="View detail" variant="solid" onPress={() => router.push(`/pair/${shown}`)} />
  ) : null;

  const about = (
    <View>
      <View className="flex-row items-center gap-item">
        <View
          accessibilityLabel={`Accent colour ${capital.accent}`}
          className="h-[10px] w-[10px] rounded-full border-hairline border-foreground/30"
          style={{ backgroundColor: capital.accent }}
        />
        <Text className="flex-1 font-archivo text-[15px] leading-[22px] text-foreground">
          {capital.symbol}, {regionOf(capital)}
        </Text>
      </View>
      <Text className="mt-stack font-archivo text-[13px] leading-[18px] text-muted-foreground">
        {capital.scriptPending ? `Local script pending. ${LOCAL_NAME_NOTE}` : LOCAL_NAME_NOTE}
      </Text>
    </View>
  );

  if (wide) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ paddingHorizontal: 48, paddingTop: insets.top + 16, paddingBottom: 48 }}
      >
        <Stack.Screen options={{ title: capital.name, headerShown: false }} />
        <TopNav />
        <View className="mt-group w-full max-w-[1280px] flex-row gap-pause self-center">
          <View className="flex-[1.4]">{photo}</View>
          <View className="flex-1">
            {heading}
            <View className="-mx-margin mt-group">
              <EditionFilters edition={chosen} onChoose={(choice) => setPicked(withChoice(chosen, choice))} startOpen wrap />
            </View>
            <View className="mt-group">{detail}</View>
            <View className="mt-group">{about}</View>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      stickyHeaderIndices={[0]}
      contentContainerStyle={{ ...readable, paddingBottom: Math.max(insets.bottom, 12) + 20 }}
    >
      {/* The photo stays in view while the filters under it are tapped. */}
      <View className="bg-background px-margin pb-item pt-item">
        <Stack.Screen options={{ title: capital.name, headerShown: true }} />
        {photo}
      </View>
      <View className="mt-stack px-margin">{heading}</View>
      <View className="mt-inset">
        <EditionFilters edition={chosen} onChoose={(choice) => setPicked(withChoice(chosen, choice))} startOpen />
      </View>
      <View className="mt-group px-margin">
        {detail}
        <View className="mt-group">{about}</View>
      </View>
    </ScrollView>
  );
}
