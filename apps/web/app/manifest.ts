import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Free AI Video Generator",
    short_name: "AI Video",
    description: "Free AI video generator. Turn a text prompt into a 5-second video.",
    start_url: "/",
    display: "standalone",
    background_color: "#07121d",
    theme_color: "#07121d",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
