import { Image } from "expo-image";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { regenerate, useCanRegenerate, usePhotoOverride } from "@/lib/account";
import { closeUpTitles, photosOf } from "@/lib/photos";
import { decode } from "@/lib/shoe";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Props = {
  /** A four-digit ID, or null while none is complete. */
  id: string | null;
  /** thumb: the smaller copy of the main photo, for grids. */
  size?: "full" | "thumb";
  /** One of the passport's close-ups instead of the main photo. */
  closeUp?: "heel-tab" | "symbol" | "lace-tag";
  /** Offers Regenerate under the photo. Only the owner's account ever sees it, and the server checks again. */
  regenerable?: boolean;
  /** No frame of its own: for a photo that sits inside a frame the caller draws. */
  bare?: boolean;
};

/** The edition's ivory photo at 4:3, framed like an artwork on the black page (soft corners, no shadow), or a quiet "Coming soon" plate for an edition that is not open yet. */
export function ShoePhoto({ id, size = "full", closeUp, regenerable, bare }: Props) {
  const shoe = id ? decode(id) : null;
  const photos = shoe ? photosOf(shoe.id) : undefined;
  const kind = closeUp ?? "main";
  const regenerated = usePhotoOverride(id ?? "", kind);
  const owner = useCanRegenerate();
  const colors = useThemeColors();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!shoe || !photos) {
    return (
      <View
        className={cn("w-full items-center justify-center border-hairline border-foreground/15 bg-card", size === "thumb" ? "rounded-control" : "rounded-card")}
        style={{ aspectRatio: 4 / 3 }}
        accessibilityLabel={shoe ? `${shoe.capital.name}, ${shoe.pattern}, ${shoe.material}: coming soon` : undefined}
      >
        {shoe ? (
          <Text
            className={
              size === "thumb"
                ? "font-archivo-md text-[11px] uppercase leading-[16px] text-muted-foreground"
                : "font-archivo-md text-[12px] uppercase leading-[16px] text-muted-foreground"
            }
            style={{ letterSpacing: 1.6 }}
          >
            Coming soon
          </Text>
        ) : null}
      </View>
    );
  }

  const builtIn = closeUp
    ? photos.closeUps.find((c) => c.key === closeUp)!.source
    : size === "thumb"
      ? photos.thumb
      : photos.main;
  // A photo the owner regenerated replaces the built-in one.
  const source = regenerated ? { uri: regenerated } : builtIn;

  const again = async () => {
    setBusy(true);
    const problem = await regenerate(shoe.id, kind);
    setBusy(false);
    toast.show({ message: problem ?? "New photo saved" });
  };
  const label = closeUp
    ? `${closeUpTitles(shoe)[closeUp]}, close-up of ${shoe.name}`
    : `Photo of ${shoe.name}: ${shoe.pattern}, ${shoe.material}, ${shoe.baseLabel}`;

  return (
    <View>
      <View
        className={cn("w-full overflow-hidden bg-card", !bare && (size === "thumb" || closeUp ? "rounded-control" : "rounded-card"))}
        style={{ aspectRatio: 4 / 3 }}
      >
        <Image source={source} contentFit="cover" transition={150} accessibilityLabel={label} style={{ width: "100%", height: "100%" }} />
      </View>
      {regenerable && owner ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={busy ? "Making a new photo" : `Regenerate ${closeUp ? closeUpTitles(shoe)[closeUp] : "main photo"}`}
          accessibilityState={{ busy, disabled: busy }}
          disabled={busy}
          onPress={again}
          className="mt-stack min-h-[44px] flex-row items-center justify-center gap-stack self-start rounded-full border-hairline border-foreground/40 px-inset active:bg-secondary"
        >
          {busy ? <ActivityIndicator size="small" color={colors.foreground} /> : null}
          <Text className="font-archivo-md text-[12px] uppercase leading-[16px] text-foreground" style={{ letterSpacing: 1.4 }}>
            {busy ? "Making a new photo, about a minute…" : "Regenerate"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
