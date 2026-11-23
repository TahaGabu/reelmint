import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const DEVICE_KEY = "reelmint-device";
const API_KEY = "reelmint-api";
const DEFAULT_API = process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:8030";

const PRESETS = [
  ["Motivational", "Vertical cinematic shot of a runner on an empty coastal road at sunrise, gold light, slow push-in, no text, no logos"],
  ["Anime", "Original anime-style night market in the rain, a young adult with a paper umbrella walking past neon food stalls, gentle camera follow, no text"],
  ["Devotional", "Quiet stone courtyard at dusk, rows of oil lamps and marigold flowers, soft smoke, slow respectful camera drift, no people, no text"],
  ["Product", "A matte amber glass bottle on wet black stone, studio light, tiny water droplets, slow orbit, premium commercial look, no label text"],
  ["Facts", "Macro cinematic shot of a human eye blinking in cool blue light, clean science-documentary style, shallow depth of field, no text"],
] as const;

type Health = { ok?: boolean; replicate?: boolean; dailyLimit?: number; model?: string };

function Clip({ url }: { url: string }) {
  const player = useVideoPlayer(url, (item) => {
    item.loop = true;
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />;
}

export default function App() {
  const [api, setApi] = useState(DEFAULT_API);
  const [prompt, setPrompt] = useState<string>(PRESETS[0][1]);
  const [status, setStatus] = useState("Set the web server address, then generate a 5-second clip.");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(API_KEY).then((saved) => {
      if (saved) setApi(saved);
    });
  }, []);

  async function deviceId(): Promise<string> {
    const existing = await AsyncStorage.getItem(DEVICE_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    await AsyncStorage.setItem(DEVICE_KEY, created);
    return created;
  }

  function origin(): string {
    return api.trim().replace(/\/$/, "");
  }

  async function checkServer() {
    setError("");
    const base = origin();
    await AsyncStorage.setItem(API_KEY, base);
    try {
      const response = await fetch(`${base}/api/health`);
      const body = (await response.json()) as Health;
      setHealth(body);
      const device = await deviceId();
      const credits = await fetch(`${base}/api/credits?deviceId=${device}`);
      const creditBody = await credits.json();
      if (typeof creditBody.remaining === "number") setRemaining(creditBody.remaining);
      setStatus(body.replicate ? `Connected to ${body.model || "Replicate"}.` : "The server is up, but REPLICATE_API_TOKEN is missing.");
    } catch {
      setHealth(null);
      setError("Could not reach the web server. Use your computer LAN address, not localhost, on a phone.");
    }
  }

  async function generate() {
    const text = prompt.trim();
    if (text.length < 3) {
      setError("Enter a prompt of at least 3 characters.");
      return;
    }
    setBusy(true);
    setError("");
    setVideoUrl("");
    setStatus("Sending the prompt to Replicate.");
    const base = origin();
    await AsyncStorage.setItem(API_KEY, base);
    try {
      const device = await deviceId();
      const response = await fetch(`${base}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, deviceId: device, aspectRatio: "9:16" }),
      });
      const body = await response.json();
      if (typeof body.remaining === "number") setRemaining(body.remaining);
      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Generation failed.");
        setStatus("Nothing was rendered.");
        setBusy(false);
        return;
      }
      for (let attempt = 0; attempt < 90; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const poll = await fetch(`${base}/api/jobs/${body.id}?deviceId=${device}`);
        const job = await poll.json();
        if (typeof job.remaining === "number") setRemaining(job.remaining);
        if (job.status === "succeeded" && typeof job.mediaPath === "string") {
          setVideoUrl(`${base}${job.mediaPath}`);
          setStatus("Your clip is ready.");
          setBusy(false);
          return;
        }
        if (job.status === "failed" || (!poll.ok && job.status !== "processing")) {
          setError(typeof job.error === "string" ? job.error : "Video generation failed.");
          setStatus("The clip did not finish.");
          setBusy(false);
          return;
        }
        setStatus("Replicate is rendering the 5 second clip.");
      }
      setError("The render took too long.");
    } catch {
      setError("Could not reach the web server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>FREE AI VIDEO</Text>
      <Text style={styles.title}>ReelMint</Text>
      <Text style={styles.lede}>Same Replicate model as the web app. Each clip is 5 seconds.</Text>

      <Text style={styles.label}>Web server</Text>
      <TextInput
        value={api}
        onChangeText={setApi}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        placeholder="http://192.168.1.20:8030"
        placeholderTextColor="#6f8796"
      />
      <Pressable style={styles.secondary} onPress={checkServer}>
        <Text style={styles.secondaryText}>Check server</Text>
      </Pressable>
      {health ? (
        <Text style={styles.meta}>
          {health.replicate ? "Replicate is configured." : "Replicate token is missing."}
          {typeof remaining === "number" ? ` ${remaining} free clips left today.` : ""}
        </Text>
      ) : null}

      <Text style={styles.label}>Prompt</Text>
      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        multiline
        style={[styles.input, styles.prompt]}
        placeholder="Describe one 5-second shot."
        placeholderTextColor="#6f8796"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
        {PRESETS.map(([label, value]) => (
          <Pressable key={label} style={styles.chip} onPress={() => setPrompt(value)}>
            <Text style={styles.chipText}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable style={[styles.primary, busy && styles.disabled]} disabled={busy} onPress={generate}>
        <Text style={styles.primaryText}>{busy ? "Rendering…" : "Generate video"}</Text>
      </Pressable>
      <Text style={styles.status}>{status}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {videoUrl ? (
        <View style={styles.player}>
          <Clip url={videoUrl} />
        </View>
      ) : null}
      <StatusBar style="light" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#07121d" },
  content: { padding: 20, paddingTop: 64, paddingBottom: 40 },
  kicker: { color: "#70e2d2", letterSpacing: 2, fontSize: 11 },
  title: { color: "#f3f7f8", fontSize: 40, fontWeight: "700", marginTop: 6 },
  lede: { color: "#91a9ba", marginTop: 8, lineHeight: 22 },
  label: { color: "#d5e4ee", marginTop: 22, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "#051018",
    color: "#f3f7f8",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  prompt: { minHeight: 120, textAlignVertical: "top" },
  presets: { gap: 8, paddingVertical: 12 },
  chip: { borderWidth: 1, borderColor: "rgba(255,255,255,0.16)", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { color: "#f3f7f8" },
  primary: { backgroundColor: "#70e2d2", borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: "#062028", fontWeight: "700", fontSize: 16 },
  secondary: { marginTop: 10, alignSelf: "flex-start", borderColor: "rgba(112,226,210,0.4)", borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  secondaryText: { color: "#70e2d2" },
  disabled: { opacity: 0.6 },
  status: { color: "#d5e4ee", marginTop: 12 },
  error: { color: "#ff877c", marginTop: 8 },
  meta: { color: "#91a9ba", marginTop: 8 },
  player: { marginTop: 16, borderRadius: 18, overflow: "hidden", backgroundColor: "black" },
  video: { width: "100%", aspectRatio: 9 / 16 },
});
