import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "WedConnect",
    short_name: "WedConnect",
    description: "A curated directory of wedding venues, photographers, planners and more — browse vendors, save favourites and plan your day.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fbf8f4",
    theme_color: "#fbf8f4",
    lang: "en",
    categories: ["lifestyle", "shopping", "events"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Browse vendors",
        short_name: "Suppliers",
        description: "Browse wedding venues, photographers and more",
        url: "/directory",
      },
      {
        name: "Your planner",
        short_name: "Planner",
        description: "Your countdown, checklist and saved vendors",
        url: "/planner",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/wide.jpg",
        sizes: "1280x800",
        type: "image/jpeg",
        form_factor: "wide",
        label: "Browse the WedConnect homepage on desktop",
      },
      {
        src: "/screenshots/narrow.jpg",
        sizes: "375x812",
        type: "image/jpeg",
        form_factor: "narrow",
        label: "Browse the WedConnect homepage on mobile",
      },
    ],
  };
}
