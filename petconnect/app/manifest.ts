import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PetConnect — Pet Care Directory",
    short_name: "PetConnect",
    description: "Find reviewed vets, groomers, boarders, trainers, sitters and more near you.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff9f2",
    theme_color: "#ff8a65",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
