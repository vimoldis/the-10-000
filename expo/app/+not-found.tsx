import { Link, Stack } from "expo-router";
import { Pressable, View } from "react-native";

import { Serif } from "@/components/Type";
import { Text } from "@/components/ui/Text";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="flex-1 items-center justify-center bg-background p-6">
        <Serif className="mb-4">Screen not found</Serif>
        <Link href="/" asChild>
          <Pressable className="min-h-[44px] min-w-[44px] items-center justify-center px-4">
            <Text className="text-foreground underline">See the editions</Text>
          </Pressable>
        </Link>
      </View>
    </>
  );
}
