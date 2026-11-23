export type AspectRatio = "9:16" | "1:1" | "16:9";

export type Preset = {
  id: string;
  label: string;
  aspect: AspectRatio;
  prompt: string;
};

export const PRESETS: Preset[] = [
  {
    id: "motivational",
    label: "Motivational",
    aspect: "9:16",
    prompt:
      "Vertical cinematic shot of a runner on an empty coastal road at sunrise, gold light, slow push-in, no text, no logos",
  },
  {
    id: "anime",
    label: "Anime",
    aspect: "9:16",
    prompt:
      "Original anime-style night market in the rain, a young adult with a paper umbrella walking past neon food stalls, gentle camera follow, no text",
  },
  {
    id: "devotional",
    label: "Devotional",
    aspect: "9:16",
    prompt:
      "Quiet stone courtyard at dusk, rows of oil lamps and marigold flowers, soft smoke, slow respectful camera drift, no people, no text",
  },
  {
    id: "product",
    label: "Product",
    aspect: "9:16",
    prompt:
      "A matte amber glass bottle on wet black stone, studio light, tiny water droplets, slow orbit, premium commercial look, no label text",
  },
  {
    id: "facts",
    label: "Faceless fact",
    aspect: "9:16",
    prompt:
      "Macro cinematic shot of a human eye blinking in cool blue light, clean science-documentary style, shallow depth of field, no text",
  },
  {
    id: "hindi",
    label: "Hindi story",
    aspect: "9:16",
    prompt:
      "A rainy evening in a small Indian town, a chai glass on a wooden counter, warm bulbs, people blurred in the background, vertical film still, no readable text",
  },
  {
    id: "status",
    label: "Status",
    aspect: "9:16",
    prompt:
      "A single diya flame in a dark room, warm flicker, shallow depth of field, slow zoom, peaceful mood, no text",
  },
];

export type Landing = {
  slug: string;
  preset: string;
  title: string;
  lede: string;
};

export const LANDINGS: Landing[] = [
  {
    slug: "free-ai-youtube-shorts-maker",
    preset: "facts",
    title: "Free AI YouTube Shorts maker",
    lede: "Type one visual idea and get a 5-second vertical clip you can post as a Short. Rendering uses the prunaai/p-video model on Replicate.",
  },
  {
    slug: "ai-instagram-reel-generator-free",
    preset: "motivational",
    title: "Free AI Instagram Reel generator",
    lede: "Start from a Reel-shaped 9:16 frame. Each free daily clip is one 5-second shot, not a full edited timeline.",
  },
  {
    slug: "text-to-anime-video-ai",
    preset: "anime",
    title: "Text to anime video",
    lede: "Describe an original anime scene. The generator will not copy a named series, character, or studio logo.",
  },
  {
    slug: "hindi-ai-story-video-generator",
    preset: "hindi",
    title: "Hindi AI story video generator",
    lede: "एक लाइन से छोटा वर्टिकल वीडियो। The prompt can be Hindi or English. The result is a 5-second clip from the same Replicate model.",
  },
  {
    slug: "ai-whatsapp-status-video-maker",
    preset: "status",
    title: "AI WhatsApp status video maker",
    lede: "Make a short status-sized clip from a calm visual prompt, then download the MP4 and share it from your phone.",
  },
];

export function presetById(id: string | undefined): Preset | undefined {
  if (!id) return undefined;
  return PRESETS.find((preset) => preset.id === id);
}

export function landingBySlug(slug: string): Landing {
  const landing = LANDINGS.find((item) => item.slug === slug);
  if (!landing) throw new Error(`Unknown page: ${slug}`);
  return landing;
}

export function isAspect(value: unknown): value is AspectRatio {
  return value === "9:16" || value === "1:1" || value === "16:9";
}
