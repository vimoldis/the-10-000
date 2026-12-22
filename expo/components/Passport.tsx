import { Text, View } from "react-native";

import type { Shoe } from "@/lib/shoe";

/** One line of the passport: what it is on the left, the pair's own answer on the right. */
function Field({ label, value, swatch, last }: { label: string; value: string; swatch?: string; last?: boolean }) {
  return (
    <View>
      <View className="min-h-[52px] flex-row items-center gap-inset py-item">
        <Text className="w-[104px] font-archivo text-[15px] leading-[20px] text-muted-foreground">{label}</Text>
        <View className="flex-1 flex-row items-center justify-end gap-stack">
          {swatch ? (
            <View
              accessibilityLabel={`Accent colour ${swatch}`}
              className="h-[14px] w-[14px] rounded-full border-hairline border-foreground/20"
              style={{ backgroundColor: swatch }}
            />
          ) : null}
          <Text className="shrink text-right font-archivo-md text-[17px] leading-[22px] text-foreground">{value}</Text>
        </View>
      </View>
      {last ? null : <View className="h-hairline bg-border" />}
    </View>
  );
}

/** The passport's facts, the same construction wherever a pair is described in full. */
export function PassportFields({ shoe }: { shoe: Shoe }) {
  return (
    <View>
      <Field label="Capital" value={shoe.capital.name} />
      <Field label="Pattern" value={shoe.pattern} />
      <Field label="Colourway" value={shoe.colourway} swatch={shoe.capital.accent} />
      <Field label="Symbol" value={shoe.capital.symbol} last />
    </View>
  );
}
