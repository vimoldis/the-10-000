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
  {
    name: "pairs",
    title: "Pairs",
    sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" },
    md: "grid_view",
    web: "grid_view",
  },
  {
    name: "compare",
    title: "Compare",
    sf: { default: "square.split.2x1", selected: "square.split.2x1.fill" },
    md: "compare",
    web: "compare",
  },
];
