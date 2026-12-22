import { Image } from "expo-image";
import { Text, View } from "react-native";

import { closeUpTitles, photosOf } from "@/lib/photos";
import { decode } from "@/lib/shoe";

type Props = {
  /** A four-digit ID, or null while none is complete. */
  id: string | null;
  /** thumb: the smaller copy of the main photo, for grids. */
  size?: "full" | "thumb";
  /** One of the passport's close-ups instead of the main photo. */
  closeUp?: "heel-tab" | "symbol" | "lace-tag";
};

/** The edition's photo at 4:3, or a quiet "Coming soon" plate for an edition that is not open yet. */
export function ShoePhoto({ id, size = "full", closeUp }: Props) {
  const shoe = id ? decode(id) : null;
  const photos = shoe ? photosOf(shoe.id) : undefined;

  if (!shoe || !photos) {
    return (
      <View
        className="w-full items-center justify-center rounded-control bg-secondary"
        style={{ aspectRatio: 4 / 3 }}
        accessibilityLabel={shoe ? `${shoe.capital.name}, ${shoe.pattern}, ${shoe.material}: coming soon` : undefined}
      >
        {shoe ? (
          <Text
            className={
              size === "thumb"
                ? "font-archivo-md text-[13px] leading-[18px] text-muted-foreground"
                : "font-archivo-md text-[17px] leading-[22px] text-muted-foreground"
            }
          >
            Coming soon
          </Text>
        ) : null}
      </View>
    );
  }

  const source = closeUp
    ? photos.closeUps.find((c) => c.key === closeUp)!.source
    : size === "thumb"
      ? photos.thumb
      : photos.main;
  const label = closeUp
    ? `${closeUpTitles(shoe)[closeUp]}, close-up of ${shoe.name}`
    : `Photo of ${shoe.name}: ${shoe.pattern}, ${shoe.material}, ${shoe.baseLabel}`;

  return (
    <View className="w-full overflow-hidden rounded-control border-hairline border-foreground/10 bg-secondary" style={{ aspectRatio: 4 / 3 }}>
      <Image source={source} contentFit="cover" transition={150} accessibilityLabel={label} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}
