import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CreatorBase",
    short_name: "CreatorBase",
    description: "Find creators by platform, niche and engagement, with audience data and rates on every profile.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4f4f4",
    theme_color: "#f4f4f4",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Browse creators", url: "/directory", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Your dashboard", url: "/dashboard", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
