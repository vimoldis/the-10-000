import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { choose, setFilters, useFilters } from "@/lib/filters";
import { BASES, type EditionFilter, type FilterGroup, MATERIALS, PATTERNS } from "@/lib/shoe";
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

/** Pattern, material and colour placement: the filters that decide which edition a capital's chooser shows. Full bleed. */
export function EditionFilters({
  startOpen = false,
  wrap,
  canChoose,
}: {
  startOpen?: boolean;
  /** Chips wrap in a narrow column instead of scrolling sideways. */
  wrap?: boolean;
  /** When given, a button it answers false for is dimmed and cannot be tapped. The active button always can. */
  canChoose?: <G extends FilterGroup>(group: G, value: EditionFilter[G][number]) => boolean;
}) {
  const filters = useFilters();
  const colors = useThemeColors();
  const chosen = [
    ...filters.patterns.map((i) => PATTERNS[i]),
    ...filters.materials.map((i) => MATERIALS[i]),
    ...filters.bases.map((value) => BASES.find((b) => b.value === value)!.label),
  ];
  const anyOn = chosen.length > 0;
  const summary = chosen;
  const [open, setOpen] = useState(startOpen || chosen.length > 0);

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
              {summary.length ? summary.join(", ") : "Any pattern, material and colour placement"}
            </Text>
          </View>
          <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={18} tintColor={colors.mutedForeground} />
        </Pressable>
        {anyOn ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
            onPress={() => setFilters({ patterns: [], materials: [], bases: [] })}
            className="ml-item min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
          >
            <Label className="text-foreground">Clear</Label>
          </Pressable>
        ) : null}
      </View>

      {open ? (
        <View>
          <ChipRow wrap={wrap} label="Pattern">
            {PATTERNS.map((pattern, i) => (
              <Chip
                key={pattern}
                label={pattern}
                selected={filters.patterns.includes(i)}
                disabled={!filters.patterns.includes(i) && canChoose?.("patterns", i) === false}
                onPress={() => setFilters({ patterns: choose(filters.patterns, i) })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Material">
            {MATERIALS.map((material, i) => (
              <Chip
                key={material}
                label={material}
                selected={filters.materials.includes(i)}
                disabled={!filters.materials.includes(i) && canChoose?.("materials", i) === false}
                onPress={() => setFilters({ materials: choose(filters.materials, i) })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Colour placement">
            {BASES.map((base) => (
              <Chip
                key={base.value}
                label={base.label}
                selected={filters.bases.includes(base.value)}
                disabled={!filters.bases.includes(base.value) && canChoose?.("bases", base.value) === false}
                onPress={() => setFilters({ bases: choose(filters.bases, base.value) })}
              />
            ))}
          </ChipRow>
        </View>
      ) : null}
    </View>
  );
}
