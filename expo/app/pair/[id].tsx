import * as Linking from "expo-linking";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { PassportFields } from "@/components/Passport";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav } from "@/components/TopNav";
import { Label, LocalName, MarkedLabel, Rule, Serif } from "@/components/Type";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable, useWide } from "@/lib/layout";
import { getMyPair, setMyPair, useMyPair } from "@/lib/pairs";
import { isSignedIn } from "@/lib/account";
import { CLOSE_UPS, closeUpTitles, isAvailable, useAvailable } from "@/lib/photos";
import { decode, heroIdOf, PATTERNS, patternFamily } from "@/lib/shoe";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { SHARE_LABEL, shareLink } from "@/lib/share-link";
import { useToastClearance } from "@/lib/toast-clearance";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function PassportScreen() {
  const insets = useSafeAreaInsets();
  // The pinned bar is 12 + 52 pt tall above the safe area; toasts rise clear of it.
  useToastClearance(64);
  const colors = useThemeColors();
  const wide = useWide();
  const router = useRouter();
  const toast = useToast();
  const params = useLocalSearchParams<{ id: string }>();
  const raw = String(params.id ?? "");
  const asked = decode(raw);
  const myPair = useMyPair();
  // One shoe in every pattern shares a passport: the capital's hero edition carries the close-ups,
  // and the pattern picked in the row decides the main photo, the icon, the pattern name and the story.
  const family = asked ? patternFamily(asked.id) : null;
  const heroId = asked && family ? heroIdOf(asked.capital.code) : (asked?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);
  const open = useAvailable().includes(heroId);
  const wanted = picked ?? asked?.id ?? "";
  const shoe = asked ? decode(isAvailable(wanted) ? wanted : heroId) : null;

  if (!shoe) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <Serif>No pair here.</Serif>
        <Text className="mt-stack font-archivo text-[16px] leading-[25px] text-muted-foreground">
          This link doesn't lead to a pair. Find one by its capital instead.
        </Text>
        <Btn label="Find a pair" variant="solid" className="mt-group self-start" onPress={() => router.replace("/find")} />
      </View>
    );
  }

  if (!open) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <View className="w-full max-w-[640px] self-center">
          <ShoePhoto id={shoe.id} />
          <Serif className="mt-inset">{shoe.name}</Serif>
          <Text className="mt-stack font-archivo text-[16px] leading-[25px] text-muted-foreground">
            {shoe.pattern}, {shoe.material}. This pair is coming soon.
          </Text>
          <Btn label="See the editions that are here" variant="solid" className="mt-group self-start" onPress={() => router.replace("/")} />
        </View>
      </View>
    );
  }

  const titles = closeUpTitles(shoe);
  const isMine = myPair === shoe.id;

  const pick = () => {
    // Browsing needs no account; a pick is saved to one.
    if (!isSignedIn()) {
      toast.show({ message: "Sign in to save your pair" });
      router.push("/sign-in");
      return;
    }
    const before = getMyPair();
    success();
    toast.show({ message: "Saved as My pair", action: { label: "Undo", onPress: () => void setMyPair(before) } });
    void setMyPair(shoe.id).then((saved) => {
      if (!saved) toast.show({ message: "My pair couldn't be saved to your account. Try again." });
    });
  };

  const share = async () => {
    const said = await shareLink(Linking.createURL(`/pair/${shoe.id}`), `${shoe.name}, my pair from The 10,000`);
    if (said) toast.show({ message: said });
  };

  const heading = (
    <View>
      <MarkedLabel>{shoe.capital.country}</MarkedLabel>
      <View className="mt-item flex-row items-end justify-between gap-inset">
        <Serif accessibilityRole="header" className="flex-1">
          {shoe.name}
        </Serif>
        <View className="pb-stack">
          <EditionIcons shoe={shoe} />
        </View>
      </View>
      <LocalName size={22} className="mt-inline text-muted-foreground">
        {shoe.capital.localName}
      </LocalName>
    </View>
  );

  const facts = (
    <View>
      <Text className="font-archivo text-[16px] leading-[25px] text-muted-foreground">{shoe.story}</Text>
      <View className="mt-group">
        <Rule />
        <PassportFields shoe={shoe} />
        <Rule />
      </View>
    </View>
  );

  const patterns = family ? (
    <View className="mt-group">
      <View className="flex-row items-center justify-between gap-inset">
        <Label>Patterns</Label>
        <Label className="text-foreground">{shoe.pattern}</Label>
      </View>
      {wide ? (
        <View className="mt-item flex-row flex-wrap gap-stack">
          {family.map((id, index) => (
            <PatternThumb key={id} id={id} index={index} selected={id === shoe.id} onPress={() => setPicked(id)} />
          ))}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-margin mt-item" contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
          {family.map((id, index) => (
            <PatternThumb key={id} id={id} index={index} selected={id === shoe.id} onPress={() => setPicked(id)} />
          ))}
        </ScrollView>
      )}
    </View>
  ) : null;

  // The close-ups are the hero edition's own: the heel tab, embroidery and lace tag are the same in every pattern.
  const closeUps = CLOSE_UPS.map((key) => (
    <View key={key} className={wide ? "flex-1" : "mt-inset"}>
      <ShoePhoto id={heroId} closeUp={key} regenerable />
      <Label className="mt-stack">{titles[key]}</Label>
    </View>
  ));

  const allEditions = (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/capital/${shoe.capital.code}`)}
      className="min-h-[52px] flex-row items-center gap-item active:opacity-60"
    >
      <Label className="flex-1 text-foreground">All {shoe.capital.name} editions</Label>
      <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
    </Pressable>
  );

  const mine = (
    <View accessibilityLabel="This is my pair" className="min-h-[52px] flex-row items-center justify-center gap-stack">
      <View className="h-[6px] w-[6px] rounded-full bg-accent" />
      <Label className="text-foreground">My pair</Label>
    </View>
  );

  if (wide) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ paddingHorizontal: 48, paddingTop: insets.top + 16, paddingBottom: 48 }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <TopNav />
        <View className="mt-group w-full max-w-[1280px] flex-row gap-pause self-center">
          <View className="flex-[1.4]">
            <ShoePhoto id={shoe.id} regenerable fade={450} />
            {patterns}
            <Label className="mt-group">Details</Label>
            <View className="mt-item flex-row gap-item">{closeUps}</View>
          </View>
          <View className="flex-1">
            {heading}
            <View className="mt-group">{facts}</View>
            <View className="mt-group flex-row items-center gap-item">
              {isMine ? <View className="flex-1">{mine}</View> : <Btn label="Pick this pair" variant="solid" onPress={pick} className="flex-1" />}
              <Btn label={SHARE_LABEL} onPress={share} className="flex-1" />
            </View>
            <View className="mt-inset">{allEditions}</View>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 }}
      >
        {heading}
        <View className="mt-inset">
          <ShoePhoto id={shoe.id} regenerable fade={450} />
        </View>
        {patterns}
        <View className="mt-inset">{facts}</View>

        <Label className="mt-group">Details</Label>
        {closeUps}

        <Rule className="mt-group" />
        {allEditions}
      </ScrollView>

      <View
        className="flex-row items-center gap-item bg-background px-margin pt-item"
        style={{ ...readable, paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Btn label={SHARE_LABEL} onPress={share} className="flex-1" />
        {isMine ? <View className="flex-[1.4]">{mine}</View> : <Btn label="Pick this pair" variant="solid" onPress={pick} className="flex-[1.4]" />}
      </View>
    </View>
  );
}

/** One pattern of the shoe as a small photo. The one shown has an ivory outline; one without a photo yet waits, dimmed. */
function PatternThumb({ id, index, selected, onPress }: { id: string; index: number; selected: boolean; onPress: () => void }) {
  const ready = isAvailable(id);
  const name = PATTERNS[index] ?? "";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ready ? `${name} pattern` : `${name} pattern, coming soon`}
      accessibilityState={{ selected, disabled: !ready }}
      disabled={!ready}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn("w-[76px] rounded-card border p-[3px] active:opacity-70", selected ? "border-foreground" : "border-transparent")}
    >
      {ready ? (
        <ShoePhoto id={id} size="thumb" />
      ) : (
        <View className="w-full rounded-control border-hairline border-foreground/15 bg-card" style={{ aspectRatio: 4 / 3 }} />
      )}
    </Pressable>
  );
}
