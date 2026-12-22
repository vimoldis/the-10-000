import { Text, type TextProps, View } from "react-native";

import { cn } from "@/lib/utils";

/** A small uppercase label with open letter-spacing, in Archivo: what names a field, a section or a place. */
export function Label({ className, style, ...props }: TextProps & { className?: string }) {
  return (
    <Text
      className={cn("font-archivo-md text-[12px] uppercase leading-[16px] text-muted-foreground", className)}
      style={[{ letterSpacing: 1.6 }, style]}
      {...props}
    />
  );
}

/** A label led by the small square marker, as on a gallery caption: "■ South Korea". */
export function MarkedLabel({ children, className }: { children: string; className?: string }) {
  return (
    <View className={cn("flex-row items-center gap-stack", className)}>
      <View className="h-[7px] w-[7px] bg-foreground" />
      <Label className="flex-1 text-foreground">{children}</Label>
    </View>
  );
}

const SIZES = {
  /** A screen's own title. */
  title: { fontSize: 44, lineHeight: 50, letterSpacing: -0.6 },
  /** An edition's name inside a screen. */
  name: { fontSize: 32, lineHeight: 38, letterSpacing: -0.3 },
  small: { fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
} as const;

/** A title in the thin serif. */
export function Serif({
  size = "title",
  className,
  style,
  ...props
}: TextProps & { size?: keyof typeof SIZES; className?: string }) {
  return <Text className={cn("font-serif text-foreground", className)} style={[SIZES[size], style]} {...props} />;
}

/** A capital's own name. Set in the phone's face at a light weight: these scripts are not in the serif. */
export function LocalName({ children, size = 32, className }: { children: string; size?: number; className?: string }) {
  return (
    <Text
      className={cn("text-foreground", className)}
      style={{ fontSize: size, lineHeight: Math.round(size * 1.25), fontWeight: "300", letterSpacing: -0.3 }}
    >
      {children}
    </Text>
  );
}

/** The thin line between parts of a screen. */
export function Rule({ className }: { className?: string }) {
  return <View className={cn("h-hairline bg-foreground/20", className)} />;
}
