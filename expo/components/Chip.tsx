import { Pressable, Text } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/**
 * One filter button: a pill with a thin ivory outline and ivory text. On, it is filled blue with white text.
 * What a tap does is its group's rule: in the edition chooser one button of each group is always on.
 */
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-full border-hairline px-inset",
        selected ? "border-highlight bg-highlight active:opacity-80" : "border-foreground active:bg-secondary",
      )}
    >
      <Text className={cn("font-archivo text-[14px] leading-[20px]", selected ? "text-highlight-foreground" : "text-foreground")}>
        {label}
      </Text>
    </Pressable>
  );
}
