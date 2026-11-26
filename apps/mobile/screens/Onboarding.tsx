import { LinearGradient } from "expo-linear-gradient";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRIVACY, TERMS, type LegalDoc } from "../legal";
import { color, PRESETS, radius, type } from "../theme";
import { Button, Gate, Icon } from "../ui";

const SLIDES = [
  {
    kicker: "WELCOME TO REELMINT",
    title: "Turn a sentence into a cinematic clip.",
    body: "Describe one shot and get a 5-second AI video with sound, ready for Reels, Shorts, and Status.",
  },
  {
    kicker: "START FAST",
    title: "Pick a template, then make it yours.",
    body: "Choose a mood, a vertical, square, or wide frame, and tweak the words. No editing skills needed.",
  },
  {
    kicker: "EARN A CREDIT",
    title: "Your first clip is free.",
    body: "Your first clip is free, with no account. After that, watch a short ad to earn a credit, and watch again to save more. You can report anything that looks wrong.",
  },
] as const;

function Visual({ index }: { index: number }) {
  if (index === 0) return <Gate spinning={false} size={220} />;
  if (index === 1) {
    return (
      <View style={styles.cards}>
        {PRESETS.slice(0, 3).map((preset, i) => (
          <LinearGradient
            key={preset.id}
            colors={preset.tint}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.card, { transform: [{ rotate: `${(i - 1) * 9}deg` }, { translateY: i === 1 ? -14 : 6 }], zIndex: i === 1 ? 2 : 1 }]}
          >
            <Icon name="play" size={18} tint="#fff" />
            <Text style={styles.cardText}>{preset.label}</Text>
          </LinearGradient>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.shield}>
      <Icon name="shield-checkmark" size={84} tint={color.mint} />
      <View style={styles.pills}>
        <View style={styles.pill}>
          <Icon name="flash" size={14} tint={color.lamp} />
          <Text style={styles.pillText}>First clip free</Text>
        </View>
        <View style={styles.pill}>
          <Icon name="phone-portrait-outline" size={14} tint={color.mint} />
          <Text style={styles.pillText}>Stored on device</Text>
        </View>
      </View>
    </View>
  );
}

export function Onboarding({ onDone, onDoc }: { onDone: () => void; onDoc: (doc: LegalDoc) => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const last = step === SLIDES.length - 1;

  function go(next: number) {
    pager.current?.scrollTo({ x: next * width, animated: true });
    setStep(next);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.top}>
        <Text style={styles.brand}>AI Video Generator</Text>
        {!last ? (
          <Pressable onPress={() => go(SLIDES.length - 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Skip intro">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setStep(Math.round(event.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, index) => (
          <View key={slide.kicker} style={[styles.slide, { width }]}>
            <View style={styles.visual}>
              <Visual index={index} />
            </View>
            <Text style={styles.kicker}>{slide.kicker}</Text>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.body}>{slide.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, index) => (
            <View key={slide.kicker} style={[styles.dot, index === step && styles.dotOn]} />
          ))}
        </View>
        <Button label={last ? "Get started" : "Continue"} icon={last ? "sparkles" : undefined} onPress={() => (last ? onDone() : go(step + 1))} />
        {last ? (
          <Text style={styles.legal}>
            By continuing you agree to the{" "}
            <Text style={styles.link} onPress={() => onDoc(TERMS)}>
              Terms of Use
            </Text>{" "}
            and{" "}
            <Text style={styles.link} onPress={() => onDoc(PRIVACY)}>
              Privacy Policy
            </Text>
            .
          </Text>
        ) : (
          <View style={{ height: 36 }} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.ink },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, height: 52 },
  brand: { ...type.heading, color: color.paper },
  skip: { ...type.body, color: color.mist, fontWeight: "700" },
  slide: { paddingHorizontal: 28, justifyContent: "flex-end", paddingBottom: 12 },
  visual: { flex: 1, alignItems: "center", justifyContent: "center" },
  kicker: { ...type.label, color: color.lamp },
  title: { ...type.display, color: color.paper, marginTop: 10 },
  body: { ...type.body, color: color.mist, marginTop: 12 },
  footer: { paddingHorizontal: 24, gap: 18 },
  dots: { flexDirection: "row", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.lineStrong },
  dotOn: { width: 24, backgroundColor: color.lamp },
  legal: { ...type.small, color: color.dim, textAlign: "center", minHeight: 36 },
  link: { color: color.mint, fontWeight: "700" },
  cards: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  card: { width: 110, height: 180, borderRadius: radius.lg, padding: 14, justifyContent: "space-between", marginHorizontal: -10, borderWidth: 2, borderColor: "rgba(255,255,255,0.25)" },
  cardText: { ...type.small, color: "#fff", fontWeight: "800" },
  shield: { alignItems: "center", gap: 24 },
  pills: { flexDirection: "row", gap: 8 },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, height: 34, borderRadius: radius.pill, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  pillText: { ...type.small, color: color.paper },
});
