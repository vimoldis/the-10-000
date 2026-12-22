import { Pressable, Text } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/**
 * One filter button: a pill with a thin ivory outline and ivory text. On, it is filled blue with white text.
 * Tapping it again turns it off; several can be on at once.
 */
export function Chip({
  label,
  selected,
  onPress,
  disabled = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Dimmed and not tappable: this choice has nothing to show yet. */
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-full border-hairline px-inset",
        selected ? "border-highlight bg-highlight active:opacity-80" : "border-foreground active:bg-secondary",
        disabled && "opacity-30",
      )}
    >
      <Text className={cn("font-archivo text-[14px] leading-[20px]", selected ? "text-highlight-foreground" : "text-foreground")}>
        {label}
      </Text>
    </Pressable>
  );
}
