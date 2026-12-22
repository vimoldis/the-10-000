import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
// The idea: one pair per person. The photo and the capital's own name lead; the ID stays out of sight.
// Type: Archivo (Black for figures). Motion verb: stamp.
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f6f1e7",
    foreground: "#1a1714",
    card: "#fbf8f1",
    cardForeground: "#1a1714",
    primary: "#1a1714",
    primaryForeground: "#f6f1e7",
    secondary: "#e9e3d7",
    secondaryForeground: "#1a1714",
    muted: "#e9e3d7",
    mutedForeground: "#625f5c",
    destructive: "#be1e1e",
    destructiveForeground: "#ffffff",
    border: "#ddd6c9",
    input: "#e9e3d7",
  },
  dark: {
    background: "#1a1714",
    foreground: "#f6f1e7",
    card: "#24211d",
    cardForeground: "#f6f1e7",
    primary: "#cde05f",
    primaryForeground: "#1a1714",
    secondary: "#2e2a26",
    secondaryForeground: "#f6f1e7",
    muted: "#2e2a26",
    mutedForeground: "#aca8a1",
    destructive: "#ff6961",
    destructiveForeground: "#1a1714",
    border: "#3a3631",
    input: "#2e2a26",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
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
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
