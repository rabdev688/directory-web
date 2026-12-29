import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "FitConnect",
    short_name: "FitConnect",
    description:
      "A directory of certified personal trainers, coaches, and studios. Find your next trainer by specialty, delivery mode, and price.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#05080b",
    theme_color: "#05080b",
    lang: "en",
    categories: ["health", "fitness", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Find a trainer",
        short_name: "Directory",
        description: "Browse certified trainers, coaches and studios",
        url: "/directory",
      },
      {
        name: "Your dashboard",
        short_name: "Dashboard",
        description: "Your profile, leads and enquiries",
        url: "/dashboard",
      },
    ],
  };
}
