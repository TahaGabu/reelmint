import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { showRewardedAd } from "../ads";
import { canGenerate, creditLabel, grantCredit, MAX_CREDITS, readWallet, refundCredit, spendCredit, type Spend, type Wallet } from "../credits";
import { saveClip, type SavedClip } from "../library";
import { cancelClip, moderationError, outputUrl, readClip, replicateReady, startClip } from "../replicate";
import { ASPECTS, color, PRESETS, radius, type, type AspectId } from "../theme";
import { Button, Gate, Icon } from "../ui";
import { ClipPlayer, shareClip } from "./ClipViewer";

const EXPECTED_SECONDS = 60;
const MAX_PROMPT = 600;

type Phase = { name: "compose" } | { name: "rendering"; id: string | null; startedAt: number } | { name: "done"; clip: SavedClip };

function stageFor(seconds: number) {
  if (seconds < 6) return "Sending your shot";
  if (seconds < 20) return "Composing the frame";
  if (seconds < 40) return "Rendering motion";
  if (seconds < 55) return "Adding sound";
  return "Finishing up";
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function CreateScreen({
  initialPrompt,
  removedId,
  onSaved,
  onReport,
  onOpenLibrary,
  onOpenGuidelines,
}: {
  initialPrompt?: string;
  removedId: string | null;
  onSaved: () => void;
  onReport: (clip: SavedClip) => void;
  onOpenLibrary: () => void;
  onOpenGuidelines: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [prompt, setPrompt] = useState(initialPrompt ?? "");
  const [aspect, setAspect] = useState<AspectId>("9:16");
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "compose" });
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [watching, setWatching] = useState(false);
  const cancelled = useRef(false);
  const spent = useRef<Spend | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    readWallet().then(setWallet);
  }, []);

  useEffect(() => {
    if (removedId && phase.name === "done" && phase.clip.id === removedId) setPhase({ name: "compose" });
  }, [removedId, phase]);

  useEffect(() => {
    if (phase.name !== "rendering") return;
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - phase.startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    const target = phase.name === "done" ? 1 : phase.name === "rendering" ? Math.min(0.92, 1 - Math.exp(-elapsed / (EXPECTED_SECONDS * 0.55))) : 0;
    Animated.timing(progress, { toValue: target, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [elapsed, phase.name, progress]);

  const text = prompt.trim();
  const needsCredit = wallet !== null && !canGenerate(wallet);
  const full = (wallet?.credits ?? 0) >= MAX_CREDITS;

  async function giveBack() {
    if (!spent.current) return;
    setWallet(await refundCredit(spent.current));
    spent.current = null;
  }

  async function watchAd() {
    if (watching || full) return;
    setError("");
    setWatching(true);
    try {
      const earned = await showRewardedAd();
      if (earned) setWallet(await grantCredit());
      else setError("The ad closed early, so no credit was added. Watch it to the end to earn 1 credit.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The ad could not load. No credit was added.");
    } finally {
      setWatching(false);
    }
  }

  async function generate() {
    setError("");
    if (text.length < 3) return setError("Describe your shot in a few more words.");
    const blocked = moderationError(text);
    if (blocked) return setError(blocked);
    if (!replicateReady()) return setError("This build cannot reach the video model right now.");
    const payment = await spendCredit();
    if (!payment) {
      setWallet(await readWallet());
      return;
    }
    spent.current = payment.spent;
    setWallet(payment.wallet);

    cancelled.current = false;
    setElapsed(0);
    setPhase({ name: "rendering", id: null, startedAt: Date.now() });
    try {
      const prediction = await startClip(text, aspect);
      setPhase((current) => (current.name === "rendering" ? { ...current, id: prediction.id } : current));
      for (let attempt = 0; attempt < 120; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        if (cancelled.current) return;
        const job = await readClip(prediction.id);
        if (job.status === "succeeded") {
          const url = outputUrl(job.output);
          if (!url) throw new Error("The model finished without a video. Your credit was returned.");
          const clip = await saveClip(prediction.id, text, aspect, url);
          if (cancelled.current) return;
          setPhase({ name: "done", clip });
          spent.current = null;
          onSaved();
          return;
        }
        if (job.status === "failed" || job.status === "canceled") {
          throw new Error("The model could not make this clip. Try rewording the prompt. Your credit was returned.");
        }
      }
      throw new Error("This is taking longer than usual. Your credit was returned.");
    } catch (cause) {
      if (cancelled.current) return;
      await giveBack();
      setError(cause instanceof Error ? cause.message : "Could not reach the video model. Check your connection.");
      setPhase({ name: "compose" });
    }
  }

  async function cancel() {
    cancelled.current = true;
    if (phase.name === "rendering" && phase.id) await cancelClip(phase.id);
    await giveBack();
    setPhase({ name: "compose" });
  }

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  if (phase.name === "rendering") {
    return (
      <View style={[styles.center, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.label}>GENERATING</Text>
        <View style={{ marginVertical: 36 }}>
          <Gate spinning size={190} />
        </View>
        <Text style={styles.stage}>{stageFor(elapsed)}</Text>
        <Text style={styles.eta}>
          {clock(elapsed)} elapsed · usually about 1 minute
        </Text>
        <View style={styles.track} accessibilityRole="progressbar">
          <Animated.View style={[styles.bar, { width }]} />
        </View>
        <View style={styles.quote}>
          <Text style={styles.quoteText} numberOfLines={3}>
            “{text}”
          </Text>
        </View>
        <Text style={styles.hint}>You can leave this screen open. The clip saves to your Library when it is ready.</Text>
        <Button label="Cancel" variant="secondary" icon="close" onPress={cancel} style={{ alignSelf: "stretch", marginTop: 24 }} />
      </View>
    );
  }

  if (phase.name === "done") {
    const clip = phase.clip;
    return (
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 16 }]}>
        <View style={styles.topRow}>
          <Text style={styles.title}>Your clip is ready</Text>
        </View>
        <ClipPlayer clip={clip} />
        <View style={styles.actions}>
          <ActionTile icon="share-social" label="Share" onPress={() => shareClip(clip)} />
          <ActionTile icon="albums" label="Library" onPress={onOpenLibrary} />
          <ActionTile icon="flag" label="Report" onPress={() => onReport(clip)} />
        </View>
        <Text style={styles.prompt} numberOfLines={4}>
          {clip.prompt}
        </Text>
        <Button label="Make another clip" icon="add" onPress={() => setPhase({ name: "compose" })} style={{ marginTop: 20 }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Icon name="aperture" size={18} tint={color.ink} />
          </View>
          <Text style={styles.brandText}>AI Video Generator</Text>
        </View>
        <View style={styles.credits} accessibilityLabel={creditLabel(wallet)}>
          <Icon name="flash" size={14} tint={color.lamp} />
          <Text style={styles.creditsText}>{creditLabel(wallet)}</Text>
        </View>
      </View>

      <Text style={styles.display}>What should the camera see?</Text>
      <Text style={styles.sub}>Describe one shot. Your first clip is free. After that, each clip costs 1 credit, and a finished ad earns 1 credit.</Text>

      <View style={styles.promptCard}>
        <TextInput
          value={prompt}
          onChangeText={(value) => setPrompt(value.slice(0, MAX_PROMPT))}
          multiline
          placeholder="A lighthouse on a cliff at golden hour, waves crashing, slow drone push-in…"
          placeholderTextColor={color.dim}
          style={styles.input}
          accessibilityLabel="Describe your shot"
        />
        <View style={styles.promptFoot}>
          <Text style={styles.count}>
            {prompt.length}/{MAX_PROMPT}
          </Text>
          {prompt ? (
            <Pressable onPress={() => setPrompt("")} hitSlop={8} accessibilityLabel="Clear prompt">
              <Text style={styles.clear}>Clear</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.section}>Start from a template</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templates}>
        {PRESETS.map((preset) => (
          <Pressable key={preset.id} onPress={() => setPrompt(preset.prompt)} accessibilityLabel={`${preset.label} template`}>
            {({ pressed }) => (
              <LinearGradient colors={preset.tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.template, pressed && { opacity: 0.85 }, prompt === preset.prompt && styles.templateOn]}>
                <Icon name="play" size={16} tint="rgba(255,255,255,0.9)" />
                <Text style={styles.templateText}>{preset.label}</Text>
              </LinearGradient>
            )}
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.section}>Frame</Text>
      <View style={styles.segment}>
        {ASPECTS.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setAspect(item.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: aspect === item.id }}
            style={[styles.segmentItem, aspect === item.id && styles.segmentOn]}
          >
            <View style={[styles.ratio, { aspectRatio: item.ratio, height: item.ratio > 1 ? 12 : 18 }, aspect === item.id && { borderColor: color.ink }]} />
            <Text style={[styles.segmentText, aspect === item.id && { color: color.ink }]}>{item.label}</Text>
            <Text style={[styles.segmentMeta, aspect === item.id && { color: "rgba(7,6,11,0.6)" }]}>{item.id}</Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Icon name="alert-circle" size={18} tint={color.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {needsCredit ? (
        <View style={styles.limit}>
          <Icon name="play" size={20} tint={color.lamp} />
          <Text style={styles.limitText}>Your free clip has been used. Watch a short ad to earn 1 credit. Watch again any time to save more.</Text>
        </View>
      ) : null}

      <Button label="Generate video" icon="sparkles" onPress={generate} disabled={needsCredit || watching || text.length < 3} style={{ marginTop: 20 }} />
      <Button
        label={watching ? "Playing the ad" : full ? "Credit balance is full" : "Watch an ad · +1 credit"}
        icon="play"
        variant="secondary"
        onPress={watchAd}
        disabled={watching || full}
        loading={watching}
        style={{ marginTop: 10 }}
      />
      <Pressable onPress={onOpenGuidelines} style={styles.guide}>
        <Text style={styles.guideText}>
          Videos are AI-generated. By generating you agree to our <Text style={styles.link}>content guidelines</Text>.
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function ActionTile({ icon, label, onPress }: { icon: Parameters<typeof Icon>[0]["name"]; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={22} />
      <Text style={styles.tileText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: "center", paddingHorizontal: 24 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 32, height: 32, borderRadius: 10, backgroundColor: color.lamp, alignItems: "center", justifyContent: "center" },
  brandText: { ...type.heading, color: color.paper, fontSize: 19 },
  credits: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, height: 32, borderRadius: radius.pill, backgroundColor: color.lampSoft, borderWidth: 1, borderColor: "rgba(240,180,41,0.3)" },
  creditsText: { ...type.small, color: color.paper, fontWeight: "700" },
  display: { ...type.display, color: color.paper },
  sub: { ...type.body, color: color.mist, marginTop: 8 },
  title: { ...type.title, color: color.paper },
  promptCard: { marginTop: 22, borderRadius: radius.lg, backgroundColor: color.surface, borderWidth: 1, borderColor: color.lineStrong, padding: 16 },
  input: { ...type.body, color: color.paper, minHeight: 120, textAlignVertical: "top", padding: 0 },
  promptFoot: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  count: { ...type.small, color: color.dim },
  clear: { ...type.small, color: color.mint, fontWeight: "700" },
  section: { ...type.label, color: color.dim, marginTop: 26, marginBottom: 12 },
  templates: { gap: 10, paddingRight: 20 },
  template: { width: 108, height: 136, borderRadius: radius.md, padding: 12, justifyContent: "space-between", borderWidth: 2, borderColor: "transparent" },
  templateOn: { borderColor: color.paper },
  templateText: { ...type.small, color: "#fff", fontWeight: "800" },
  segment: { flexDirection: "row", gap: 8 },
  segmentItem: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 14, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  segmentOn: { backgroundColor: color.mint, borderColor: color.mint },
  ratio: { borderWidth: 2, borderColor: color.mist, borderRadius: 3 },
  segmentText: { ...type.small, color: color.paper, fontWeight: "800" },
  segmentMeta: { ...type.small, color: color.dim, fontSize: 11 },
  errorBox: { flexDirection: "row", gap: 10, marginTop: 18, padding: 14, borderRadius: radius.md, backgroundColor: color.dangerSoft },
  errorText: { ...type.small, color: color.paper, flex: 1 },
  limit: { flexDirection: "row", gap: 10, marginTop: 18, padding: 14, borderRadius: radius.md, backgroundColor: color.lampSoft },
  limitText: { ...type.small, color: color.paper, flex: 1 },
  guide: { marginTop: 14 },
  guideText: { ...type.small, color: color.dim, textAlign: "center" },
  link: { color: color.mint, fontWeight: "700" },
  label: { ...type.label, color: color.lamp },
  stage: { ...type.title, color: color.paper },
  eta: { ...type.small, color: color.mist, marginTop: 6 },
  track: { alignSelf: "stretch", height: 6, borderRadius: 3, backgroundColor: color.raised, marginTop: 22, overflow: "hidden" },
  bar: { height: 6, borderRadius: 3, backgroundColor: color.lamp },
  quote: { alignSelf: "stretch", marginTop: 24, padding: 16, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  quoteText: { ...type.body, color: color.mist, fontStyle: "italic" },
  hint: { ...type.small, color: color.dim, textAlign: "center", marginTop: 14 },
  actions: { flexDirection: "row", gap: 10, marginTop: 16 },
  tile: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 14, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  tileText: { ...type.small, color: color.paper, fontWeight: "700" },
  prompt: { ...type.body, color: color.mist, marginTop: 16 },
});
