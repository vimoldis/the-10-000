import type { Config } from "tailwindcss";

import { radius } from "./lib/radius";

const { hairlineWidth } = require("nativewind/theme");

// One device pixel on phones. In the web build the helper yields a bare 1, which is not a CSS length, so every
// thin line and outline vanished there: the web build gets 1px.
const nativeOS = process.env.NATIVEWIND_OS;
const hairline = nativeOS && nativeOS !== "web" ? hairlineWidth() : "1px";

const semantic = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./lib/**/*.{js,jsx,ts,tsx}"],
  // Must stay "class": with the default "media", NativeWind's web startup colorScheme.set throws → blank screen.
  // Switch schemes with colorScheme.set from nativewind; never change this flag.
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: semantic("background"),
        foreground: semantic("foreground"),
        card: { DEFAULT: semantic("card"), foreground: semantic("card-foreground") },
        primary: { DEFAULT: semantic("primary"), foreground: semantic("primary-foreground") },
        secondary: { DEFAULT: semantic("secondary"), foreground: semantic("secondary-foreground") },
        muted: { DEFAULT: semantic("muted"), foreground: semantic("muted-foreground") },
        accent: { DEFAULT: semantic("accent"), foreground: semantic("accent-foreground") },
        highlight: { DEFAULT: semantic("highlight"), foreground: semantic("highlight-foreground") },
        destructive: { DEFAULT: semantic("destructive"), foreground: semantic("destructive-foreground") },
        border: semantic("border"),
        input: semantic("input"),
      },
      // Spacing steps (Space and rhythm): gap-item, px-margin, mt-group, pt-pause, …; mirrored as `space` in lib/theme.ts.
      spacing: { inline: "4px", stack: "8px", item: "12px", inset: "16px", margin: "20px", group: "32px", pause: "48px", hero: "96px" },
      // One family per weight; pick the family, never a font-weight utility on top of it.
      // Titles are set in the thin serif (Cormorant Garamond Light); labels and small text in Archivo.
      fontFamily: {
        serif: ["CormorantGaramond_300Light"],
        archivo: ["Archivo_400Regular"],
        "archivo-md": ["Archivo_500Medium"],
        "archivo-bold": ["Archivo_700Bold"],
        "archivo-black": ["Archivo_900Black"],
        // The opening page's two faces.
        "instrument": ["InstrumentSerif_400Regular"],
        "instrument-italic": ["InstrumentSerif_400Regular_Italic"],
        "display-black": ["ArchivoBlack_400Regular"],
      },
      borderWidth: { hairline },
      height: { hairline },
      width: { hairline },
      borderRadius: {
        control: `${radius.control}px`,
        card: `${radius.card}px`,
        hero: `${radius.hero}px`,
      },
    },
  },
  plugins: [],
} satisfies Config;
