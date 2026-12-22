import { Pressable, Text } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** One choice in a filter row. The chosen one wears the lime; tapping it again clears it. */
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
        "min-h-[44px] items-center justify-center rounded-control px-inset",
        selected ? "bg-[#CDE05F] dark:bg-[#CDE05F]" : "bg-secondary active:bg-border",
      )}
    >
      <Text
        className={cn(
          "font-archivo-md text-[15px] leading-[20px]",
          selected ? "text-[#1A1714] dark:text-[#1A1714]" : "text-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
