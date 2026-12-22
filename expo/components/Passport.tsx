import { Text, View } from "react-native";

import { MaterialIcon, PatternIcon } from "@/components/EditionIcons";
import { LOCAL_NAME_NOTE, type Shoe } from "@/lib/shoe";

/** One line of the passport: what it is on the left, the pair's own answer on the right. */
function Field({
  label,
  value,
  note,
  swatch,
  icon,
  last,
}: {
  label: string;
  value: string;
  note?: string;
  swatch?: string;
  icon?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <View>
      <View className="min-h-[52px] flex-row items-center gap-inset py-item">
        <Text className="w-[104px] font-archivo text-[15px] leading-[20px] text-muted-foreground">{label}</Text>
        <View className="flex-1 items-end">
          <View className="flex-row items-center gap-stack">
            {swatch ? (
              <View
                accessibilityLabel={`Accent colour ${swatch}`}
                className="h-[14px] w-[14px] rounded-full border-hairline border-foreground/20"
                style={{ backgroundColor: swatch }}
              />
            ) : null}
            {icon}
            <Text className="shrink text-right font-archivo-md text-[17px] leading-[22px] text-foreground">{value}</Text>
          </View>
          {note ? (
            <Text className="mt-inline text-right font-archivo text-[13px] leading-[18px] text-muted-foreground">{note}</Text>
          ) : null}
        </View>
      </View>
      {last ? null : <View className="h-hairline bg-border" />}
    </View>
  );
}

/** The passport's facts, the same construction wherever a pair is described in full. */
export function PassportFields({ shoe }: { shoe: Shoe }) {
  const { capital } = shoe;
  return (
    <View>
      <Field label="Capital" value={`${capital.name}, ${capital.country}`} />
      <Field
        label="Local name"
        value={capital.localName}
        note={capital.scriptPending ? `Local script pending. ${LOCAL_NAME_NOTE}` : LOCAL_NAME_NOTE}
      />
      <Field label="Pattern" value={shoe.pattern} icon={<PatternIcon index={shoe.patternIndex} size={20} />} />
      <Field label="Material" value={shoe.material} icon={<MaterialIcon index={shoe.materialIndex} size={20} />} />
      <Field label="Base" value={shoe.baseLabel} swatch={capital.accent} />
      <Field label="Symbol" value={capital.symbol} last />
    </View>
  );
}
