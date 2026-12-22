import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
// The idea: a number is a shoe. The 4-digit ID is set as large as the screen allows and the pair redraws under it.
// Type: Archivo (Black for figures). Motion verb: stamp.
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#eeece7",
    foreground: "#1a1714",
    card: "#f8f7f4",
    cardForeground: "#1a1714",
    primary: "#1a1714",
    primaryForeground: "#eeece7",
    secondary: "#dfddd8",
    secondaryForeground: "#1a1714",
    muted: "#dfddd8",
    mutedForeground: "#625f5c",
    destructive: "#be1e1e",
    destructiveForeground: "#ffffff",
    border: "#d5d2cd",
    input: "#dfddd8",
  },
  dark: {
    background: "#1a1714",
    foreground: "#eeece7",
    card: "#24211d",
    cardForeground: "#eeece7",
    primary: "#cde05f",
    primaryForeground: "#1a1714",
    secondary: "#2e2a26",
    secondaryForeground: "#eeece7",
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
