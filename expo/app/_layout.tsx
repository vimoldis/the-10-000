// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { Archivo_400Regular } from "@expo-google-fonts/archivo/400Regular";
import { Archivo_500Medium } from "@expo-google-fonts/archivo/500Medium";
import { Archivo_700Bold } from "@expo-google-fonts/archivo/700Bold";
import { Archivo_900Black } from "@expo-google-fonts/archivo/900Black";
import { ArchivoBlack_400Regular } from "@expo-google-fonts/archivo-black/400Regular";
import { InstrumentSerif_400Regular } from "@expo-google-fonts/instrument-serif/400Regular";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif/400Regular_Italic";
import { CormorantGaramond_300Light } from "@expo-google-fonts/cormorant-garamond/300Light";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useEffect, useLayoutEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovableApiGate } from "../components/lovable-api-gate";
import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { Logo } from "../components/Logo";
import { HeaderActions } from "../components/HeaderActions";
import { HeaderShoeAndBack } from "../components/HeaderShoe";
import { ExpandHost } from "../components/ui/ExpandCard";
import { clearAccount, loadAccount } from "../lib/account";
import { loadPhotos } from "../lib/photos";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { useSession } from "../lib/supabase-auth";
import { navigationThemes, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

// The logo sits in the centre of the header. Android's header gives the title the space between the back arrow
// and the profile icon, so the logo is centred inside that space there; iOS and web centre the title themselves.
const headerLogo = () =>
  Platform.OS === "android" ? (
    <View style={{ flex: 1, alignItems: "center", paddingRight: 4 }}>
      <Logo />
    </View>
  ) : (
    <Logo />
  );

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const colors = useThemeColors();
  const [fontsLoaded, fontError] = useFonts({
    Archivo_400Regular,
    Archivo_500Medium,
    Archivo_700Bold,
    Archivo_900Black,
    CormorantGaramond_300Light,
    ArchivoBlack_400Regular,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // The photos are read from storage for everyone, signed in or not.
  useEffect(() => {
    void loadPhotos();
  }, []);

  // Browsing needs no account. The account (My pair, the owner's Regenerate) is read when someone signs in.
  const { session, loading } = useSession();
  const userId = session?.user.id ?? null;
  useEffect(() => {
    if (userId) void loadAccount(userId);
    else clearAccount();
  }, [userId]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady) return null;
  // If the font files fail to load the app still opens, in the system face.
  if (!fontsLoaded && !fontError) return null;
  // The saved session is read before the first screen, so a signed-in person never sees the sign-in screen flash.
  if (loading) return null;
  const signedIn = userId !== null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="light" />
                <ExpandHost>
                 <LovableApiGate>
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      ...platformStackOptions,
                      headerShadowVisible: false,
                      headerTintColor: colors.foreground,
                      headerTitleStyle: { fontFamily: "Archivo_500Medium", fontSize: 15, color: colors.foreground },
                      headerBackButtonDisplayMode: "minimal",
                      headerStyle: Platform.OS === "web" ? { backgroundColor: colors.background } : undefined,
                      contentStyle: { backgroundColor: colors.background },
                    }}
                  >
                    <Stack.Protected guard={!signedIn}>
                      <Stack.Screen name="sign-in" />
                    </Stack.Protected>
                    {/* Open to everyone: looking at the pairs needs no account. */}
                    <Stack.Protected guard={true}>
                      <Stack.Screen name="(tabs)" />
                      {/* The opening page: the first thing shown when the app starts. */}
                      <Stack.Screen name="welcome" />
                      <Stack.Screen
                        name="capital/[code]"
                        options={{ headerShown: true, title: "Capital", headerTitle: headerLogo, headerTitleAlign: "center", headerLeft: () => <HeaderShoeAndBack />, headerRight: () => <HeaderActions /> }}
                      />
                      <Stack.Screen
                        name="pair/[id]"
                        options={{ headerShown: true, title: "Passport", headerTitle: headerLogo, headerTitleAlign: "center", headerLeft: () => <HeaderShoeAndBack />, headerRight: () => <HeaderActions /> }}
                      />
                    </Stack.Protected>
                  </Stack>
                 </LovableApiGate>
                </ExpandHost>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
