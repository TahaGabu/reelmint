import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ReelMint",
    short_name: "ReelMint",
    description: "Free 5-second AI videos from a text prompt.",
    start_url: "/",
    display: "standalone",
    background_color: "#07121d",
    theme_color: "#07121d",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
