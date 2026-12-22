import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { PassportFields } from "@/components/Passport";
import { ShoePhoto } from "@/components/ShoePhoto";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { getMyPair, setMyPair, useMyPair } from "@/lib/pairs";
import { closeUpTitles, photosOf } from "@/lib/photos";
import { decode } from "@/lib/shoe";
import { useToastClearance } from "@/lib/toast-clearance";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function PassportScreen() {
  const insets = useSafeAreaInsets();
  // The pinned bar is 12 + 52 pt tall above the safe area; toasts rise clear of it.
  useToastClearance(64);
  const colors = useThemeColors();
  const router = useRouter();
  const toast = useToast();
  const params = useLocalSearchParams<{ id: string }>();
  const raw = String(params.id ?? "");
  const shoe = decode(raw);
  const myPair = useMyPair();
  const photos = shoe ? photosOf(shoe.id) : undefined;

  if (!shoe) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <Text className="font-archivo-black text-[34px] leading-[40px] text-foreground">No pair here.</Text>
        <Text className="mt-stack font-archivo text-[17px] leading-[22px] text-muted-foreground">
          This link doesn't lead to a pair. Find one by its capital instead.
        </Text>
        <Btn label="Find a pair" variant="ink" className="mt-group" onPress={() => router.replace("/")} />
      </View>
    );
  }

  if (!photos) {
    return (
      <View className="flex-1 justify-center bg-background px-margin">
        <ShoePhoto id={shoe.id} />
        <Text className="mt-inset font-archivo-black text-[34px] leading-[40px] text-foreground">{shoe.name}</Text>
        <Text className="mt-stack font-archivo text-[17px] leading-[22px] text-muted-foreground">
          {shoe.pattern}, {shoe.material}. This pair is coming soon.
        </Text>
        <Btn label="See the pairs that are here" variant="ink" className="mt-group" onPress={() => router.replace("/pairs")} />
      </View>
    );
  }

  const titles = closeUpTitles(shoe);
  const isMine = myPair === shoe.id;

  const pick = () => {
    const before = getMyPair();
    success();
    toast.show({ message: "Saved as My pair", action: { label: "Undo", onPress: () => void setMyPair(before) } });
    void setMyPair(shoe.id).then((saved) => {
      if (!saved) toast.show({ message: "My pair couldn't be saved to your account. Try again." });
    });
  };

  const share = async () => {
    const url = Linking.createURL(`/pair/${shoe.id}`);
    try {
      await Share.share({ message: `${shoe.name}, my pair from The 10,000\n${url}` });
    } catch {
      toast.show({ message: "Sharing isn't available here" });
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 }}
      >
        <Text
          adjustsFontSizeToFit
          numberOfLines={2}
          className="text-foreground"
          // The system face: local names come in scripts Archivo does not carry.
          style={{ fontSize: 44, lineHeight: 52, letterSpacing: -1, fontWeight: "800" }}
        >
          {shoe.capital.localName}
        </Text>
        <Text className="font-archivo text-[15px] leading-[20px] text-muted-foreground">
          {shoe.capital.name}, {shoe.capital.country}
        </Text>

        <View className="mt-item">
          <ShoePhoto id={shoe.id} regenerable />
        </View>

        <View className="mt-inset flex-row items-center justify-between gap-inset">
          <Text className="flex-1 font-archivo-bold text-[22px] leading-[28px] text-foreground">{shoe.name}</Text>
          <EditionIcons shoe={shoe} />
        </View>
        <Text className="mt-stack font-archivo text-[17px] leading-[24px] text-foreground">{shoe.story}</Text>

        <View className="mt-group">
          <PassportFields shoe={shoe} />
        </View>

        <Text accessibilityRole="header" className="mt-group font-archivo-bold text-[22px] leading-[28px] text-foreground">
          Details
        </Text>
        {photos.closeUps.map((closeUp) => (
          <View key={closeUp.key} className="mt-item">
            <ShoePhoto id={shoe.id} closeUp={closeUp.key} regenerable />
            <Text className="mt-stack font-archivo-md text-[15px] leading-[20px] text-foreground">{titles[closeUp.key]}</Text>
          </View>
        ))}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/capital/${shoe.capital.code}`)}
          className="mt-inset min-h-[52px] flex-row items-center gap-item active:opacity-60"
        >
          <Text className="flex-1 font-archivo-bold text-[17px] leading-[22px] text-foreground">
            All {shoe.capital.name} editions
          </Text>
          <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={colors.mutedForeground} />
        </Pressable>
      </ScrollView>

      <View
        className="flex-row items-center gap-item bg-background px-margin pt-item"
        style={{ ...readable, paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Btn label="Share link" onPress={share} className="flex-1" />
        {isMine ? (
          <View accessibilityLabel="This is my pair" className="min-h-[52px] flex-[1.4] flex-row items-center justify-center gap-stack">
            <SymbolView {...symbolProps("checkmark.circle.fill")} size={20} tintColor={colors.foreground} />
            <Text className="font-archivo-bold text-[17px] leading-[22px] text-foreground">My pair</Text>
          </View>
        ) : (
          <Btn label="Pick this pair" variant="lime" onPress={pick} className="flex-[1.4]" />
        )}
      </View>
    </View>
  );
}
