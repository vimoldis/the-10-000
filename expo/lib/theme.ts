import { DarkTheme, type Theme } from "expo-router";
import { colorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
// The idea: every pair is hung like an artwork; the page stays black and quiet so the ivory plate is the only light.
// Type: Cormorant Garamond Light for titles, Archivo for labels and small text. Motion verb: dissolve.
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// The app is the same dark gallery in both appearances, so the two halves are one set.
const gallery = {
  background: "#0b0b0b",
  foreground: "#f6f1e7",
  card: "#141413",
  cardForeground: "#f6f1e7",
  primary: "#f6f1e7",
  primaryForeground: "#0b0b0b",
  secondary: "#1b1b1a",
  secondaryForeground: "#f6f1e7",
  muted: "#1b1b1a",
  mutedForeground: "#98958f",
  accent: "#cde05f",
  accentForeground: "#0b0b0b",
  highlight: "#2f6bff",
  highlightForeground: "#ffffff",
  destructive: "#ff6961",
  destructiveForeground: "#0b0b0b",
  border: "#292826",
  input: "#1b1b1a",
} as const;

export const palette = { light: gallery, dark: gallery } as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
// The app is one dark gallery whatever the phone's appearance, so every part that asks gets "dark".
export function useAppColorScheme(): ColorScheme {
  return "dark";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DarkTheme),
  dark: navigationTheme("dark", DarkTheme),
};
