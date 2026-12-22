# The 10,000

- The app is an Expo phone app under `expo/`; there is no web app and no backend. Why: the owner asked for a native iPhone/Android app with no server.
- All ID, name and story rules live in `expo/lib/shoe.ts` as pure functions with tests in `expo/lib/shoe.test.ts` (`bun test` from `expo/`). Why: one source of truth for what an ID means.
- The shoe is drawn only by `expo/components/ShoeArt.tsx` (react-native-svg); pattern geometry is generated in `expo/components/shoe-patterns.ts` and clipped to the overlays, with no SVG `<Pattern>`. Why: identical output on iOS, Android and web.
- On-device state (My pair, current number) goes through `expo/lib/pairs.ts` (AsyncStorage). Why: screens stay in sync without a state library.
- Archivo is one font family per weight: use `font-archivo`, `-md`, `-bold`, `-black`, never a font-weight utility. Why: weight utilities fake or drop the weight on Android.
