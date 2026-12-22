import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { setFilters, toggle, useFilters } from "@/lib/filters";
import { BASES, MATERIALS, PATTERNS } from "@/lib/shoe";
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

/** Pattern, material and base: the filters that decide which of a capital's 100 editions are shown. Full bleed. */
export function EditionFilters({ startOpen = false, wrap }: { startOpen?: boolean; /** Chips wrap in a narrow column instead of scrolling sideways. */ wrap?: boolean }) {
  const filters = useFilters();
  const colors = useThemeColors();
  const chosen = [
    filters.pattern !== null ? PATTERNS[filters.pattern] : null,
    filters.material !== null ? MATERIALS[filters.material] : null,
    filters.base !== null ? BASES.find((b) => b.value === filters.base)!.label : null,
  ].filter((v): v is string => v !== null);
  const [open, setOpen] = useState(startOpen || chosen.length > 0);

  return (
    <View>
      <View className="flex-row items-center px-margin">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel="Edition filters: pattern, material and base"
          onPress={() => setOpen(!open)}
          className="min-h-[44px] flex-1 flex-row items-center gap-stack active:opacity-60"
        >
          <View className="flex-1">
            <Label className="text-foreground">Edition filters</Label>
            <Text className="mt-inline font-archivo text-[14px] leading-[20px] text-muted-foreground">
              {chosen.length ? chosen.join(", ") : "Any pattern, material and base"}
            </Text>
          </View>
          <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} size={18} tintColor={colors.mutedForeground} />
        </Pressable>
        {chosen.length ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setFilters({ pattern: null, material: null, base: null })}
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
                selected={filters.pattern === i}
                onPress={() => setFilters({ pattern: toggle(filters.pattern, i) })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Material">
            {MATERIALS.map((material, i) => (
              <Chip
                key={material}
                label={material}
                selected={filters.material === i}
                onPress={() => setFilters({ material: toggle(filters.material, i) })}
              />
            ))}
          </ChipRow>
          <ChipRow wrap={wrap} label="Base">
            {BASES.map((base) => (
              <Chip
                key={base.value}
                label={base.label}
                selected={filters.base === base.value}
                onPress={() => setFilters({ base: toggle(filters.base, base.value) })}
              />
            ))}
          </ChipRow>
        </View>
      ) : null}
    </View>
  );
}
