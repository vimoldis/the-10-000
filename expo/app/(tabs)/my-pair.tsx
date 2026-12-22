import { useRouter } from "expo-router";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { EditionIcons } from "@/components/EditionIcons";
import { PassportFields } from "@/components/Passport";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav, useBottomClearance } from "@/components/TopNav";
import { MarkedLabel, Serif } from "@/components/Type";
import { tick } from "@/lib/haptics";
import { useWide } from "@/lib/layout";
import { useSignedIn } from "@/lib/account";
import { setComparePair, useMyPair } from "@/lib/pairs";
import { randomAvailable, useAvailable } from "@/lib/photos";
import { decode } from "@/lib/shoe";

/** The pair saved to the signed-in account with "Pick this pair". */
export default function MyPairScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useBottomClearance();
  const wide = useWide();
  const router = useRouter();
  const myPairId = useMyPair();
  const signedIn = useSignedIn();
  const available = useAvailable();
  const shoe = myPairId && available.includes(myPairId) ? decode(myPairId) : null;

  const random = () => {
    tick();
    const id = randomAvailable();
    if (id) router.push(`/pair/${id}`);
  };

  const compare = () => {
    if (!shoe) return;
    const other = randomAvailable([shoe.id]);
    setComparePair(other ? [shoe.id, other] : [shoe.id]);
    router.navigate("/compare");
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: wide ? 48 : 20,
        paddingTop: wide ? insets.top + 16 : Platform.OS === "ios" ? 4 : insets.top + 4,
        paddingBottom: 32 + clearance,
      }}
    >
      <TopNav />
      <View className="w-full max-w-[1100px] self-center">
        <Serif accessibilityRole="header" className={wide ? "mt-pause" : "mt-inset"}>
          My pair
        </Serif>

        {shoe ? (
          <View className={wide ? "mt-group flex-row gap-pause" : "mt-inset"}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open the passport of ${shoe.name}`}
              onPress={() => router.push(`/pair/${shoe.id}`)}
              className={wide ? "flex-[1.3] active:opacity-80" : "active:opacity-80"}
            >
              <ShoePhoto id={shoe.id} />
            </Pressable>
            <View className={wide ? "flex-1" : "mt-group"}>
              <MarkedLabel>{shoe.capital.country}</MarkedLabel>
              <View className="mt-item flex-row items-center justify-between gap-inset">
                <Serif size="name" className="flex-1">
                  {shoe.name}
                </Serif>
                <EditionIcons shoe={shoe} />
              </View>
              <Text className="mt-item font-archivo text-[16px] leading-[25px] text-muted-foreground">{shoe.story}</Text>
              <View className="mt-group">
                <PassportFields shoe={shoe} />
              </View>
              <Btn label="View detail" variant="solid" className="mt-group" onPress={() => router.push(`/pair/${shoe.id}`)} />
              <Btn label="Compare with another pair" className="mt-item" onPress={compare} />
            </View>
          </View>
        ) : (
          <View className="mt-inset max-w-[520px]">
            <Text className="font-archivo text-[16px] leading-[25px] text-muted-foreground">
              {signedIn
                ? 'No pair picked yet. Open an edition and choose "Pick this pair": it is saved to your account and waits here.'
                : "Looking around needs no account. Sign in with Google to pick a pair and keep it here."}
            </Text>
            {signedIn ? (
              <Btn label="See the editions" variant="solid" className="mt-group" onPress={() => router.navigate("/")} />
            ) : (
              <>
                <Btn label="Sign in" variant="solid" className="mt-group" onPress={() => router.push("/sign-in")} />
                <Btn label="See the editions" className="mt-item" onPress={() => router.navigate("/")} />
              </>
            )}
            <Btn label="Random pair" className="mt-item" onPress={random} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}
