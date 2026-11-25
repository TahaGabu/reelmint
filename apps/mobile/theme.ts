export const color = {
  ink: "#07060b",
  surface: "#0f0e15",
  raised: "#16151e",
  line: "rgba(255,255,255,0.08)",
  lineStrong: "rgba(255,255,255,0.16)",
  paper: "#f6f1e7",
  mist: "#b7c3c8",
  dim: "#7d8790",
  lamp: "#f0b429",
  lampSoft: "rgba(240,180,41,0.12)",
  mint: "#7ef0d8",
  mintSoft: "rgba(126,240,216,0.12)",
  danger: "#ff8a7a",
  dangerSoft: "rgba(255,138,122,0.12)",
} as const;

export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

export const type = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: "800" as const, letterSpacing: -0.6 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700" as const, letterSpacing: -0.2 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: "700" as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" as const },
  small: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
  label: { fontSize: 11, lineHeight: 14, fontWeight: "800" as const, letterSpacing: 1.6 },
} as const;

export const PRESETS = [
  {
    id: "motivational",
    label: "Motivational",
    tint: ["#f0b429", "#a3471f"] as const,
    prompt: "Vertical cinematic shot of a runner on an empty coastal road at sunrise, gold light, slow push-in, no text, no logos",
  },
  {
    id: "anime",
    label: "Anime",
    tint: ["#ff7eb6", "#4b2bd6"] as const,
    prompt: "Original anime-style night market in the rain, a young adult with a paper umbrella walking past neon food stalls, gentle camera follow, no text",
  },
  {
    id: "devotional",
    label: "Devotional",
    tint: ["#ffb347", "#7a2e0e"] as const,
    prompt: "Quiet stone courtyard at dusk, rows of oil lamps and marigold flowers, soft smoke, slow respectful camera drift, no people, no text",
  },
  {
    id: "product",
    label: "Product",
    tint: ["#7ef0d8", "#145a64"] as const,
    prompt: "A matte amber glass bottle on wet black stone, studio light, tiny water droplets, slow orbit, premium commercial look, no label text",
  },
  {
    id: "facts",
    label: "Science",
    tint: ["#6fb7ff", "#1b2c7a"] as const,
    prompt: "Macro cinematic shot of a human eye blinking in cool blue light, clean science-documentary style, shallow depth of field, no text",
  },
] as const;

export const ASPECTS = [
  { id: "9:16", label: "Reel", ratio: 9 / 16 },
  { id: "1:1", label: "Square", ratio: 1 },
  { id: "16:9", label: "Wide", ratio: 16 / 9 },
] as const;

export type AspectId = (typeof ASPECTS)[number]["id"];
