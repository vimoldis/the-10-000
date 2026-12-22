import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Label } from "./Type";

/**
 * A single-choice dropdown: a pill that shows the current choice and opens its list in place, below it.
 * `null` is the "All" choice.
 */
export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: readonly T[];
  onChange: (value: T | null) => void;
}) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const rows: { key: string; text: string; value: T | null }[] = [
    { key: "all", text: "All", value: null },
    ...options.map((option) => ({ key: option, text: option, value: option })),
  ];

  return (
    <View>
      <Label>{label}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? "All"}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className={cn(
          "mt-stack min-h-[52px] flex-row items-center gap-stack rounded-full border-hairline px-[20px] active:bg-secondary",
          open ? "border-highlight" : "border-foreground/30",
        )}
      >
        <Text numberOfLines={1} className="flex-1 font-archivo text-[16px] leading-[22px] text-foreground">
          {value ?? "All"}
        </Text>
        <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={18} tintColor={colors.mutedForeground} />
      </Pressable>

      {open ? (
        <View className="mt-stack overflow-hidden rounded-[26px] border-hairline border-foreground/30 py-stack">
          {rows.map((row) => {
            const selected = row.value === value;
            return (
              <Pressable
                key={row.key}
                accessibilityRole="button"
                accessibilityLabel={row.text}
                accessibilityState={{ selected }}
                onPress={() => {
                  tick();
                  onChange(row.value);
                  setOpen(false);
                }}
                className="min-h-[44px] flex-row items-center gap-stack px-[20px] active:bg-secondary"
              >
                <Text
                  className={cn(
                    "flex-1 font-archivo text-[15px] leading-[22px]",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {row.text}
                </Text>
                {selected ? <SymbolView {...symbolProps("checkmark")} size={16} tintColor={colors.foreground} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
