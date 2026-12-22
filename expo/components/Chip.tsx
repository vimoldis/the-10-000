import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** One choice in a filter row. The chosen one gets the ivory outline and the lime dot; tapping it again clears it. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] flex-row items-center justify-center gap-stack rounded-full border-hairline px-inset active:bg-secondary",
        selected ? "border-foreground" : "border-foreground/25",
      )}
    >
      {selected ? <View className="h-[6px] w-[6px] rounded-full bg-accent" /> : null}
      <Text className={cn("font-archivo text-[14px] leading-[20px]", selected ? "text-foreground" : "text-muted-foreground")}>
        {label}
      </Text>
    </Pressable>
  );
}
