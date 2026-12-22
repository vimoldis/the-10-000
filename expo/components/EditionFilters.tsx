import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { BASES, decode, type EditionChoice, MATERIALS, PATTERNS } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { Chip } from "./Chip";
import { Label } from "./Type";

function ChipRow({ label, wrap, children }: { label: string; wrap?: boolean; children: ReactNode }) {
  if (wrap) {
    return (
      <View className="mt-inset px-margin">
        <Label>{label}</Label>
        <View className="mt-stack flex-row flex-wrap gap-stack">{children}</View>
      </View>
    );
  }
  return (
    <View className="mt-inset">
      <Label className="px-margin">{label}</Label>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="mt-stack"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {children}
      </ScrollView>
    </View>
  );
}

/**
 * Pattern, material and colour placement of the edition a capital's chooser shows. Each group always has exactly
 * one button on, the shown edition's: tapping another moves the choice to it, tapping the one that is on keeps it.
 * Full bleed.
 */
export function EditionFilters({
  edition,
  onChoose,
  startOpen = false,
  wrap,
}: {
  /** The chosen edition's ID. */
  edition: string;
  onChoose: (choice: EditionChoice) => void;
  startOpen?: boolean;
  /** Chips wrap in a narrow column instead of scrolling sideways. */
  wrap?: boolean;
}) {
  const colors = useThemeColors();
  const shoe = decode(edition)!;
  const summary = [shoe.pattern, shoe.material, shoe.baseLabel];
  const [open, setOpen] = useState(startOpen);

  return (
    <View>
      <View className="flex-row items-center px-margin">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel="Edition filters: pattern, material and colour placement"
          onPress={() => setOpen(!open)}
          className="min-h-[44px] flex-1 flex-row items-center gap-stack active:opacity-60"
        >
          <View className="flex-1">
            <Label className="text-foreground">Edition filters</Label>
            <Text className="mt-inline font-archivo text-[14px] leading-[20px] text-muted-foreground">
              {summary.join(", ")}
            </Text>
          </View>
          <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={18} tintColor={colors.mutedForeground} />
        </Pressable>
      </View>

      {open ? (
        <View>
          <ChipRow wrap={wrap} label="Pattern">
            {PATTERNS.map((pattern, i) => (
              <Chip
                key={pattern}
                label={pattern}
                selected={shoe.patternIndex === i}
                onPress={() => onChoose({ pattern: i })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Material">
            {MATERIALS.map((material, i) => (
              <Chip
                key={material}
                label={material}
                selected={shoe.materialIndex === i}
                onPress={() => onChoose({ material: i })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Colour placement">
            {BASES.map((base) => (
              <Chip
                key={base.value}
                label={base.label}
                selected={shoe.base === base.value}
                onPress={() => onChoose({ base: base.value })}
              />
            ))}
          </ChipRow>
        </View>
      ) : null}
    </View>
  );
}
