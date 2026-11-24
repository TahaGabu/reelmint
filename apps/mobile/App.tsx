import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import {
  clipsRemaining,
  DAILY_LIMIT,
  moderationError,
  outputUrl,
  readClip,
  replicateReady,
  returnClip,
  startClip,
  takeClip,
} from "./replicate";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const ONBOARD_KEY = "reelmint-onboarded";

const INTRO = [
  {
    kicker: "Welcome",
    title: "Light the frame.",
    body: "ReelMint is a small film gate. You describe one shot, and it comes back as a 5-second clip.",
  },
  {
    kicker: "The shot",
    title: "Write what the camera sees.",
    body: "Pick a mood or type the light, the place, and the move. The frame is vertical, ready for a reel.",
  },
  {
    kicker: "The gate",
    title: "This phone calls Replicate.",
    body: "The app sends the shot itself. Three free clips stay on this phone each day, then the count resets.",
  },
] as const;

const PRESETS = [
  ["Motivational", "Vertical cinematic shot of a runner on an empty coastal road at sunrise, gold light, slow push-in, no text, no logos"],
  ["Anime", "Original anime-style night market in the rain, a young adult with a paper umbrella walking past neon food stalls, gentle camera follow, no text"],
  ["Devotional", "Quiet stone courtyard at dusk, rows of oil lamps and marigold flowers, soft smoke, slow respectful camera drift, no people, no text"],
  ["Product", "A matte amber glass bottle on wet black stone, studio light, tiny water droplets, slow orbit, premium commercial look, no label text"],
  ["Facts", "Macro cinematic shot of a human eye blinking in cool blue light, clean science-documentary style, shallow depth of field, no text"],
] as const;

function Intro({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const slide = INTRO[step];
  const last = step === INTRO.length - 1;

  async function finish() {
    await AsyncStorage.setItem(ONBOARD_KEY, "1");
    onDone();
  }

  return (
    <View style={styles.intro}>
      <Text style={styles.kicker}>{slide.kicker}</Text>
      <Text style={styles.title}>{slide.title}</Text>
      <Text style={styles.lede}>{slide.body}</Text>
      <View style={styles.dots}>
        {INTRO.map((item, index) => (
          <View key={item.kicker} style={[styles.dot, index === step && styles.dotOn]} />
        ))}
      </View>
      <View style={styles.introActions}>
        <Pressable onPress={finish}>
          <Text style={styles.secondaryText}>Skip</Text>
        </Pressable>
        <Pressable style={styles.primary} onPress={() => (last ? finish() : setStep(step + 1))}>
          <Text style={styles.primaryText}>{last ? "Start creating" : "Next"}</Text>
        </Pressable>
      </View>
      <Gate spinning={false} />
    </View>
  );
}

function Gate({ spinning }: { spinning: boolean }) {
  const spin = useRef(new Animated.Value(0)).current;
  const scan = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: spinning ? 1400 : 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin, spinning]);

  useEffect(() => {
    if (!spinning) return;
    scan.setValue(0);
    const loop = Animated.loop(
      Animated.timing(scan, {
        toValue: 1,
        duration: 1700,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [scan, spinning]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const translateY = scan.interpolate({ inputRange: [0, 1], outputRange: [-30, 210] });

  return (
    <View style={styles.gate}>
      <Animated.View style={[styles.iris, { transform: [{ rotate }] }]}>
        {Array.from({ length: 6 }, (_, index) => (
          <View key={index} style={[styles.blade, { transform: [{ rotate: `${index * 60}deg` }] }]} />
        ))}
      </Animated.View>
      {spinning ? <Animated.View pointerEvents="none" style={[styles.scan, { transform: [{ translateY }] }]} /> : null}
    </View>
  );
}

function Clip({ url }: { url: string }) {
  const player = useVideoPlayer(url, (item) => {
    item.loop = true;
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />;
}

export default function App() {
  const [screen, setScreen] = useState<"boot" | "intro" | "studio">("boot");
  const [prompt, setPrompt] = useState<string>(PRESETS[0][1]);
  const [status, setStatus] = useState("This phone sends the shot straight to Replicate.");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [enter]);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARD_KEY).then((saved) => {
      setScreen(saved === "1" ? "studio" : "intro");
    });
    clipsRemaining().then(setRemaining);
  }, []);

  async function generate() {
    const text = prompt.trim();
    if (text.length < 3) {
      setError("Enter a prompt of at least 3 characters.");
      return;
    }
    const blocked = moderationError(text);
    if (blocked) {
      setError(blocked);
      return;
    }
    if (!replicateReady()) {
      setError("This build is missing the Replicate token.");
      return;
    }
    const left = await clipsRemaining();
    if (left <= 0) {
      setRemaining(0);
      setError("Today's free clips are used up. The allowance resets tomorrow.");
      return;
    }
    setBusy(true);
    setError("");
    setVideoUrl("");
    setRemaining(await takeClip());
    setStatus("This phone is sending the shot to Replicate.");
    try {
      const prediction = await startClip(text, "9:16");
      for (let attempt = 0; attempt < 90; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const job = await readClip(prediction.id);
        if (job.status === "succeeded") {
          const url = outputUrl(job.output);
          if (!url) throw new Error("Replicate finished without a video file.");
          setVideoUrl(url);
          setStatus("Your clip is ready.");
          setBusy(false);
          return;
        }
        if (job.status === "failed" || job.status === "canceled") {
          throw new Error(typeof job.error === "string" ? job.error : "Video generation failed.");
        }
        setStatus("This phone is waiting on Replicate.");
      }
      throw new Error("The render took too long.");
    } catch (cause) {
      setRemaining(await returnClip());
      setError(cause instanceof Error ? cause.message : "Could not reach Replicate.");
      setStatus("Nothing was rendered.");
    } finally {
      setBusy(false);
    }
  }

  const rise = enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  if (screen === "boot") return <View style={styles.screen} />;
  if (screen === "intro") return <Intro onDone={() => setScreen("studio")} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.glow} pointerEvents="none" />
      <Animated.View style={{ opacity: enter, transform: [{ translateY: rise }] }}>
        <Text style={styles.kicker}>FIVE SECONDS · ONE GATE</Text>
        <Text style={styles.title}>Light the frame.</Text>
        <Text style={styles.accent}>Mint the reel.</Text>
        <Text style={styles.lede}>This phone sends each shot to Replicate. A clip is 5 seconds.</Text>

        <View style={styles.card}>
          <View style={styles.sprocket} />
          <Text style={styles.meta}>
            {remaining === null ? "Checking free clips." : `${remaining} of ${DAILY_LIMIT} free clips left today.`}
          </Text>

          <Text style={styles.label}>The shot</Text>
          <TextInput
            value={prompt}
            onChangeText={setPrompt}
            multiline
            style={[styles.input, styles.prompt]}
            placeholder="Describe one 5-second shot."
            placeholderTextColor="#8d8476"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
            {PRESETS.map(([label, value]) => (
              <Pressable key={label} style={styles.chip} onPress={() => setPrompt(value)}>
                <Text style={styles.chipText}>{label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable style={[styles.primary, busy && styles.disabled]} disabled={busy} onPress={generate}>
            <Text style={styles.primaryText}>{busy ? "Developing the shot" : "Develop this shot"}</Text>
          </Pressable>
          <Text style={styles.status}>{status}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        <View style={styles.stageCard}>
          <Text style={styles.kicker}>{videoUrl ? "DEVELOPED" : busy ? "EXPOSING" : "THE GATE"}</Text>
          {videoUrl ? (
            <View style={styles.player}>
              <Clip url={videoUrl} />
            </View>
          ) : (
            <Gate spinning={busy} />
          )}
        </View>
      </Animated.View>
      <StatusBar style="light" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#07060b" },
  intro: { flex: 1, backgroundColor: "#07060b", padding: 24, paddingTop: 72 },
  dots: { flexDirection: "row", gap: 8, marginTop: 22 },
  dot: { width: 8, height: 8, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.2)" },
  dotOn: { width: 22, backgroundColor: "#f0b429" },
  introActions: { marginTop: 22, gap: 16 },
  content: { padding: 20, paddingTop: 58, paddingBottom: 48 },
  glow: {
    position: "absolute",
    top: -80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(240,180,41,0.16)",
  },
  kicker: { color: "#f0b429", letterSpacing: 2.4, fontSize: 11, fontWeight: "700" },
  title: { color: "#f6f1e7", fontSize: 40, fontWeight: "700", marginTop: 8 },
  accent: { color: "#7ef0d8", fontSize: 40, fontWeight: "700" },
  lede: { color: "#b7c3c8", marginTop: 8, lineHeight: 22, marginBottom: 18 },
  card: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(12,14,20,0.92)",
    padding: 16,
    paddingLeft: 28,
    overflow: "hidden",
  },
  sprocket: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 14,
    backgroundColor: "rgba(240,180,41,0.55)",
  },
  label: { color: "#f6f1e7", marginTop: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "#05060a",
    color: "#f6f1e7",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  prompt: { minHeight: 120, textAlignVertical: "top" },
  presets: { gap: 8, paddingVertical: 12 },
  chip: {
    borderWidth: 1,
    borderColor: "rgba(240,180,41,0.45)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "rgba(240,180,41,0.08)",
  },
  chipText: { color: "#f6f1e7" },
  primary: {
    backgroundColor: "#f0b429",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
  },
  primaryText: { color: "#1a1206", fontWeight: "800", fontSize: 16 },
  secondary: {
    marginTop: 10,
    alignSelf: "flex-start",
    borderColor: "rgba(126,240,216,0.5)",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  secondaryText: { color: "#7ef0d8" },
  disabled: { opacity: 0.65 },
  status: { color: "#f6f1e7", marginTop: 12 },
  error: { color: "#ffb4a2", marginTop: 8 },
  meta: { color: "#b7c3c8", marginTop: 8 },
  stageCard: { marginTop: 18 },
  gate: {
    marginTop: 14,
    height: 280,
    borderRadius: 28,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#05060a",
    borderWidth: 1,
    borderColor: "rgba(126,240,216,0.25)",
  },
  iris: { width: 150, height: 150, alignItems: "center", justifyContent: "center" },
  blade: {
    position: "absolute",
    width: 16,
    height: 64,
    left: 67,
    top: 43,
    borderRadius: 8,
    backgroundColor: "rgba(240,180,41,0.88)",
  },
  scan: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 48,
    backgroundColor: "rgba(126,240,216,0.18)",
  },
  player: { marginTop: 14, borderRadius: 28, overflow: "hidden", backgroundColor: "black" },
  video: { width: "100%", aspectRatio: 9 / 16 },
});
