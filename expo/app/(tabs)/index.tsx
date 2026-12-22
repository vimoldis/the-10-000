import { Link, Redirect, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn } from "@/components/Btn";
import { MaterialIcon, PatternIcon } from "@/components/EditionIcons";
import { LimeFill, LimeIcon, useLime } from "@/components/Lime";
import { hasEntered, HOME_EDITION, useHomeRequests } from "@/lib/home-slide";
import { ShoePhoto } from "@/components/ShoePhoto";
import { TopNav, useBottomClearance } from "@/components/TopNav";
import { Label, LocalName, MarkedLabel, Rule } from "@/components/Type";
import { useArrowKeys } from "@/lib/arrow-keys";
import { tick } from "@/lib/haptics";
import { useWide } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { closeUpTitles, useAvailable } from "@/lib/photos";
import { decode, type Shoe } from "@/lib/shoe";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

// The slide stays where it was left while the person looks at another place.
let lastId: string | null = null;
// Up to this many editions get a dot each; a longer set shows a thin track with the place in it.
const MOST_DOTS = 10;

/** Home: one edition per slide, hung like an artwork. Arrows, dots, a sideways swipe and the arrow keys change it. */
// What the web's <a> needs to open in a new tab; a phone ignores it and opens the browser or Instagram.
const newTab: object = { hrefAttrs: { target: "_blank", rel: "noopener noreferrer" } };

// The logo taps this screen has already answered.
let seenHomeRequests = 0;

export default function EditionsScreen() {
  // The app starts on the opening page; its button, or the logo, leads here.
  if (!hasEntered()) return <Redirect href="/welcome" />;
  return <Editions />;
}

function Editions() {
  const insets = useSafeAreaInsets();
  const clearance = useBottomClearance();
  const wide = useWide();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const available = useAvailable();
  const shoes = useMemo(() => available.map((id) => decode(id)!), [available]);
  // The slide is remembered by its edition, so it stays put when more editions arrive from storage.
  const [currentId, setCurrentId] = useState(() => lastId ?? available[0] ?? null);
  const found = shoes.findIndex((s) => s.id === currentId);
  const index = found < 0 ? 0 : found;
  const shoe = shoes[index];
  // The slide just left stays mounted so it can dissolve out; no other photo is loaded.
  const leaving = useRef<string | null>(null);

  // The logo always leads to the Seoul edition, from any page and from any slide.
  const homeRequests = useHomeRequests();
  useEffect(() => {
    if (homeRequests === seenHomeRequests) return;
    seenHomeRequests = homeRequests;
    lastId = HOME_EDITION;
    setCurrentId((before) => {
      if (before !== HOME_EDITION) leaving.current = before;
      return HOME_EDITION;
    });
  }, [homeRequests]);

  const go = (to: number) => {
    if (shoes.length < 2) return;
    const next = shoes[(to + shoes.length) % shoes.length];
    leaving.current = shoe?.id ?? null;
    lastId = next.id;
    tick();
    setCurrentId(next.id);
  };
  useArrowKeys(
    () => go(index - 1),
    () => go(index + 1),
  );
  // A sideways swipe on the photo; an up-and-down drag stays the page's own scroll.
  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-20, 20],
    failOffsetY: [-14, 14],
    onDeactivate: (event) => {
      if (event.canceled) return;
      if (event.translationX < -40) go(index + 1);
      else if (event.translationX > 40) go(index - 1);
    },
  });

  if (!shoe) {
    return (
      <View className="flex-1 bg-background px-margin" style={{ paddingTop: insets.top + 12 }}>
        <TopNav />
        <Text className="mt-group font-serif text-foreground" style={{ fontSize: 44, lineHeight: 50 }}>
          The first editions are coming soon.
        </Text>
      </View>
    );
  }

  const open = () => router.push(`/pair/${shoe.id}`);
  // The credit at the bottom: a plain link to her Instagram. On the web it is an <a> the browser opens in a new tab.
  const credit = (
    <Link href="https://www.instagram.com/vimoldis" target="_blank" rel="noopener noreferrer" asChild>
      <Btn
        label="@vimoldis"
        labelClassName="normal-case"
        accessibilityRole="link"
        accessibilityLabel="@vimoldis on Instagram"
        className="min-h-[44px]"
        {...newTab}
      />
    </Link>
  );

  const photo = (
    <GestureDetector gesture={swipe}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${shoe.name}: view detail`}
        onPress={open}
        className="w-full overflow-hidden rounded-card bg-card"
        style={{ aspectRatio: 4 / 3 }}
      >
        {shoes
          .filter((s) => s.id === shoe.id || s.id === leaving.current)
          .map((s) => (
            <SlidePhoto key={s.id} id={s.id} active={s.id === shoe.id} first={leaving.current === null} />
          ))}
      </Pressable>
    </GestureDetector>
  );

  const controls = (
    <View className="flex-row items-center justify-between">
      {shoes.length <= MOST_DOTS ? (
        <View accessibilityRole="tablist" className="flex-row items-center">
          {shoes.map((s, i) => (
            <Pressable
              key={s.id}
              accessibilityRole="tab"
              accessibilityLabel={s.name}
              accessibilityState={{ selected: i === index }}
              onPress={() => go(i)}
              className="min-h-[44px] min-w-[28px] items-center justify-center active:opacity-60"
            >
              <View className={i === index ? "h-[8px] w-[8px] rounded-full bg-accent" : "h-[6px] w-[6px] rounded-full bg-foreground/30"} />
            </Pressable>
          ))}
        </View>
      ) : (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${shoe.name}, one of ${shoes.length} editions`}
          className="mr-inset h-[44px] flex-1 justify-center"
        >
          <View className="h-hairline bg-foreground/30" />
          <View
            className="absolute h-[8px] w-[8px] rounded-full bg-accent"
            style={{ left: `${(index / (shoes.length - 1)) * 100}%`, marginLeft: -4 }}
          />
        </View>
      )}
      <View className="flex-row items-center gap-stack">
        <Arrow name="arrow.left" label="Previous edition" onPress={() => go(index - 1)} />
        <Arrow name="arrow.right" label="Next edition" onPress={() => go(index + 1)} />
      </View>
    </View>
  );

  const thumbs = (shoe: Shoe) =>
    (["heel-tab", "symbol"] as const).map((key) => (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityLabel={`${closeUpTitles(shoe)[key]}: view detail`}
        onPress={open}
        className={wide ? "w-full active:opacity-80" : "flex-1 active:opacity-80"}
      >
        <ShoePhoto id={shoe.id} closeUp={key} />
      </Pressable>
    ));

  if (wide) {
    const titleSize = Math.round(Math.min(96, Math.max(56, width * 0.055)));
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 48, paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 12) + 20 }}
      >
        <TopNav />
        <View className="w-full max-w-[1440px] flex-1 flex-row items-center gap-pause self-center py-group">
          {/* NativeWind classes go on plain Views; the animated wrappers only carry the dissolve. */}
          <Animated.View key={shoe.id} entering={FadeIn.duration(600)} style={{ width: "30%" }}>
            <MarkedLabel>{shoe.capital.country}</MarkedLabel>
            <Title size={titleSize}>{shoe.name}</Title>
            <Text className="mt-group max-w-[360px] font-archivo text-[15px] leading-[24px] text-muted-foreground">{shoe.story}</Text>
            <Facts shoe={shoe} />
          </Animated.View>
          <View className="flex-1">{photo}</View>
          <Animated.View key={`details-${shoe.id}`} entering={FadeIn.duration(600)} style={{ width: 180 }}>
            <View className="gap-item">
              {thumbs(shoe)}
              <Text className="mt-stack font-archivo text-[14px] leading-[20px] text-muted-foreground">Observe the details</Text>
              <Btn label="View detail" variant="solid" onPress={open} />
            </View>
          </Animated.View>
        </View>
        <View className="w-full max-w-[1440px] flex-row items-center justify-between self-center">
          <View className="w-[30%]">{controls}</View>
          <View className="flex-row items-center gap-inset">
            <Label>Designed by</Label>
            {credit}
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "ios" ? 4 : insets.top + 4,
        paddingBottom: 32 + clearance,
      }}
    >
      <TopNav />
      <Animated.View key={shoe.id} entering={FadeIn.duration(600)}>
        {/* Room for a two-line name on every slide, so the photo below does not jump between them. */}
        <View className="justify-end" style={{ minHeight: 164 }}>
          <MarkedLabel>{shoe.capital.country}</MarkedLabel>
          <Title size={52}>{shoe.name}</Title>
        </View>
      </Animated.View>

      <View className="mt-inset">{photo}</View>
      <View className="mt-stack">{controls}</View>

      <Animated.View key={`story-${shoe.id}`} entering={FadeIn.duration(600)}>
        <Text className="mt-item font-archivo text-[16px] leading-[25px] text-muted-foreground">{shoe.story}</Text>
        <Facts shoe={shoe} />

        <Rule className="mt-group" />
        <Label className="mt-group">Observe the details</Label>
        <View className="mt-item flex-row gap-item">{thumbs(shoe)}</View>
        <Btn label="View detail" variant="solid" onPress={open} className="mt-inset" />

        <Rule className="mt-group" />
        <View className="mt-stack flex-row items-center justify-between">
          <Label>Designed by</Label>
          {credit}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

/** The edition's name, very large, in the thin serif. */
function Title({ size, children }: { size: number; children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="mt-item font-serif text-foreground"
      style={{ fontSize: size, lineHeight: Math.round(size * 1.08), letterSpacing: -size * 0.015 }}
    >
      {children}
    </Text>
  );
}

/** One slide's photo. It dissolves in while easing back from a slight zoom; the one leaving dissolves out. */
function SlidePhoto({ id, active, first }: { id: string; active: boolean; first: boolean }) {
  const reduce = useReduceMotion();
  // The first slide of a visit is simply there; every later one starts clear and dissolves in.
  const shown = useSharedValue(first ? 1 : 0);
  useEffect(() => {
    shown.value = withTiming(active ? 1 : 0, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [active, shown]);
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ scale: reduce ? 1 : 1.07 - 0.07 * shown.value }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      style={[StyleSheet.absoluteFill, style]}
    >
      <ShoePhoto id={id} bare />
    </Animated.View>
  );
}

function Arrow({ name, label, onPress }: { name: "arrow.left" | "arrow.right"; label: string; onPress: () => void }) {
  const lime = useLime();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...lime.handlers}
      onPress={onPress}
      className="h-[44px] w-[44px] items-center justify-center rounded-full border-hairline border-foreground/40"
    >
      <LimeFill progress={lime.progress} />
      <LimeIcon name={name} size={18} progress={lime.progress} />
    </Pressable>
  );
}

/** Pattern and Material with their marks, and the capital's own name. */
function Facts({ shoe }: { shoe: Shoe }) {
  return (
    <View className="mt-group flex-row gap-inset">
      <Fact label="Pattern" icon={<PatternIcon index={shoe.patternIndex} size={20} />}>
        {shoe.pattern}
      </Fact>
      <Fact label="Material" icon={<MaterialIcon index={shoe.materialIndex} size={20} />}>
        {shoe.material}
      </Fact>
      <View className="flex-1">
        <Label>Local name</Label>
        <LocalName size={18} className="mt-stack">
          {shoe.capital.localName}
        </LocalName>
      </View>
    </View>
  );
}

function Fact({ label, icon, children }: { label: string; icon: ReactNode; children: string }) {
  return (
    <View className="flex-1">
      <Label>{label}</Label>
      <View className="mt-stack flex-row items-center gap-stack">
        {icon}
        <Text className="flex-1 font-archivo text-[15px] leading-[22px] text-foreground">{children}</Text>
      </View>
    </View>
  );
}
