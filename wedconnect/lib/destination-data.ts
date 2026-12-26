export interface Destination {
  slug: string;
  name: string;
  imageId: string;
  description: string;
}

const U = (id: string, w = 1200, q = 80) => `https://images.unsplash.com/photo-${id}?w=${w}&q=${q}`;

export const DESTINATIONS: Destination[] = [
  {
    slug: "brazil",
    name: "Brazil",
    imageId: U("1516306580123-e6e52b1b7b5f"),
    description:
      "From the cliffs above Rio to the beaches of the northeast, Brazil pairs dramatic scenery with a famously warm, celebratory atmosphere — a favourite for couples who want their wedding to feel like a festival.",
  },
  {
    slug: "france",
    name: "France",
    imageId: U("1570097703229-b195d6dd291f"),
    description:
      "Château courtyards, lavender fields and riverside terraces make France a classic choice for a romantic, unhurried destination wedding, whether in Provence, the Loire Valley or Paris itself.",
  },
  {
    slug: "italy",
    name: "Italy",
    imageId: U("1583844056361-4418a8f2a985"),
    description:
      "The Amalfi Coast, Tuscan hillsides and Venetian canals have made Italy one of the most sought-after settings for a destination wedding, with cliffside villages, long dinners and golden-hour light.",
  },
  {
    slug: "mexico",
    name: "Mexico",
    imageId: U("1605216663980-b7ca6e9f2451"),
    description:
      "Tulum's cliffside ruins, Riviera Maya beaches and colonial courtyards give Mexico a mix of laid-back beach ceremonies and rich cultural backdrops for couples planning a warm-weather wedding.",
  },
  {
    slug: "portugal",
    name: "Portugal",
    imageId: U("1555881400-74d7acaacd8b"),
    description:
      "Porto's riverside quays, the Algarve coastline and Sintra's hillside palaces give Portugal a quieter, more affordable alternative to its Mediterranean neighbours, without sacrificing dramatic scenery.",
  },
  {
    slug: "spain",
    name: "Spain",
    imageId: U("1728249960363-13079cc2c6f6"),
    description:
      "Between Barcelona's architecture, Andalusian courtyards and the Balearic coastline, Spain offers destination couples a range of settings from grand cathedral cities to relaxed island ceremonies.",
  },
];
