import type { AndroidSymbol, SFSymbol } from "expo-symbols";

// The app's places, once: both tab layouts (phones and Quick view) and the wide top navigation map over this list.
export const TABS: readonly {
  name: string;
  /** Where the place lives. */
  href: "/" | "/find" | "/compare" | "/my-pair";
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}[] = [
  {
    name: "index",
    href: "/",
    title: "Editions",
    sf: { default: "rectangle.stack", selected: "rectangle.stack.fill" },
    md: "view_carousel",
    web: "view_carousel",
  },
  { name: "find", href: "/find", title: "Find", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
  {
    name: "compare",
    href: "/compare",
    title: "Compare",
    sf: { default: "square.split.2x1", selected: "square.split.2x1.fill" },
    md: "compare",
    web: "compare",
  },
  { name: "my-pair", href: "/my-pair", title: "My pair", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
];
