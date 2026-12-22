import { useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav, useBottomClearance } from "@/components/TopNav";
import { Label, LocalName, Rule, Serif } from "@/components/Type";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { useWide } from "@/lib/layout";
import { getMyPair, setComparePair, setMyPair, useComparePair, useMyPair } from "@/lib/pairs";
import { isSignedIn } from "@/lib/account";
import { isAvailable, randomAvailable, useAvailable } from "@/lib/photos";
import { decode, type Shoe } from "@/lib/shoe";

export default function CompareScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useBottomClearance();
  const wide = useWide();
  const router = useRouter();
  const toast = useToast();
  const myPair = useMyPair();
  const available = useAvailable();
  const pair = useComparePair();
  const shoes = pair.filter(isAvailable).map((id) => decode(id)!);
  // Two columns always: the second waits as "Coming soon" while only one edition is open.
  const columns: (Shoe | null)[] = [shoes[0] ?? null, shoes[1] ?? null];
  const canShuffle = available.length > 2;

  const randomPair = () => {
    tick();
    const a = randomAvailable(pair) ?? randomAvailable() ?? available[0];
    const b = randomAvailable([...pair, a]) ?? randomAvailable([a]);
    setComparePair(b ? [a, b] : [a]);
  };

  const pick = (shoe: Shoe) => {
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
    router.push(`/pair/${shoe.id}`);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: wide ? 48 : 20,
          paddingTop: wide ? insets.top + 16 : Platform.OS === "ios" ? 4 : insets.top + 4,
          paddingBottom: 32 + clearance,
        }}
      >
        <TopNav />
        <View className="w-full max-w-[920px] self-center">
        <Serif accessibilityRole="header" className={wide ? "mb-group mt-pause" : "mb-inset mt-inset"}>
          Compare
        </Serif>

        <View className={wide ? "flex-row gap-pause" : "flex-row gap-inset"}>
          {columns.map((shoe, i) =>
            shoe ? (
              <View key={shoe.id} className="flex-1">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open the passport of ${shoe.name}`}
                  onPress={() => router.push(`/pair/${shoe.id}`)}
                  className="active:opacity-80"
                >
                  <ShoePhoto id={shoe.id} size={wide ? "full" : "thumb"} />
                  <Label className="mt-inset">{shoe.capital.country}</Label>
                  <Serif size={wide ? "title" : "small"} className="mt-stack">
                    {shoe.name}
                  </Serif>
                  <LocalName size={wide ? 22 : 17} className="mt-inline text-muted-foreground">
                    {shoe.capital.localName}
                  </LocalName>
                  <View className="mt-item">
                    <EditionIcons shoe={shoe} />
                  </View>
                  <Text className="mt-item font-archivo text-[14px] leading-[21px] text-muted-foreground">{shoe.story}</Text>
                </Pressable>

                <View className="mt-inset">
                  <Fact label="Pattern" value={shoe.pattern} />
                  <Fact label="Material" value={shoe.material} />
                  <Fact label="Base" value={shoe.baseLabel} />
                  <Fact label="Symbol" value={shoe.capital.symbol} />
                  <Rule />
                </View>
              </View>
            ) : (
              <View key={`soon-${i}`} className="flex-1">
                <View>
                  <ShoePhoto id={null} />
                </View>
                <Serif size="small" className="mt-inset">
                  Coming soon
                </Serif>
                <Text className="mt-stack font-archivo text-[14px] leading-[21px] text-muted-foreground">
                  The next pair to compare arrives with the next editions.
                </Text>
              </View>
            ),
          )}
        </View>

        {/* The pick buttons share one row, so they line up whatever the stories' lengths. */}
        <View className={wide ? "mt-group flex-row gap-pause" : "mt-group flex-row gap-inset"}>
          {columns.map((shoe, i) =>
            !shoe ? (
              <View key={`soon-${i}`} className="flex-1" />
            ) : myPair === shoe.id ? (
              <View key={shoe.id} className="min-h-[52px] flex-1 items-center justify-center">
                <Label className="text-foreground">My pair</Label>
              </View>
            ) : (
              <Btn
                key={shoe.id}
                label="Pick this pair"
                variant="solid"
                accessibilityLabel={`Pick ${shoe.name}`}
                onPress={() => pick(shoe)}
                className="flex-1 px-stack"
              />
            ),
          )}
        </View>
        <Btn label="Random pair" disabled={!canShuffle} onPress={randomPair} className="mt-item" />
        {canShuffle ? null : (
          <Text className="mt-stack text-center font-archivo text-[13px] leading-[18px] text-muted-foreground">
            More pairs to shuffle are coming soon.
          </Text>
        )}
        </View>
      </ScrollView>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Rule />
      <View className="py-item">
        <Label>{label}</Label>
        <Text className="mt-inline font-archivo text-[15px] leading-[21px] text-foreground">{value}</Text>
      </View>
    </View>
  );
}
