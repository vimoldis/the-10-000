import type { AndroidSymbol, SFSymbol } from "expo-symbols";

// The app's places, once: both tab layouts (phones and Quick view) map over this list.
export const TABS: readonly {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}[] = [
  { name: "index", title: "Find", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
  { name: "number", title: "Number", sf: { default: "number", selected: "number" }, md: "tag", web: "tag" },
  {
    name: "compare",
    title: "Compare",
    sf: { default: "square.split.2x1", selected: "square.split.2x1.fill" },
    md: "compare",
    web: "compare",
  },
];
