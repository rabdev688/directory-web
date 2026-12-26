export const DRESS_CATEGORIES = [
  "Wedding dresses",
  "Suits and tuxedos",
  "Mother of the bride",
  "Bridesmaid dresses",
  "Jewellery",
  "Shoes",
  "Cufflinks",
] as const;

export type DressCategory = (typeof DRESS_CATEGORIES)[number];

export interface DressItem {
  id: string;
  category: DressCategory;
  style: string;
  gradient: string;
}

export const DRESS_ITEMS: DressItem[] = [
  { id: "d1", category: "Wedding dresses", style: "A-line", gradient: "linear-gradient(160deg, #f3ece3, #d9c4b0)" },
  { id: "d2", category: "Wedding dresses", style: "Ball gown", gradient: "linear-gradient(160deg, #f6efe9, #c9a66b)" },
  { id: "d3", category: "Wedding dresses", style: "Sheath", gradient: "linear-gradient(160deg, #efe4da, #8a3b4a)" },
  { id: "d4", category: "Wedding dresses", style: "Lace sleeves", gradient: "linear-gradient(160deg, #f6efe9, #b68769)" },
  { id: "d5", category: "Wedding dresses", style: "Mermaid", gradient: "linear-gradient(160deg, #efe4da, #702e38)" },
  { id: "d6", category: "Wedding dresses", style: "Tea-length", gradient: "linear-gradient(160deg, #f3ece3, #a9846a)" },
  { id: "d7", category: "Suits and tuxedos", style: "Classic tuxedo", gradient: "linear-gradient(160deg, #e7ded3, #1f1a17)" },
  { id: "d8", category: "Suits and tuxedos", style: "Linen suit", gradient: "linear-gradient(160deg, #f3ece3, #8d6247)" },
  { id: "d9", category: "Mother of the bride", style: "Tailored dress", gradient: "linear-gradient(160deg, #efe4da, #8a3b4a)" },
  { id: "d10", category: "Bridesmaid dresses", style: "Satin slip", gradient: "linear-gradient(160deg, #f3ece3, #974853)" },
  { id: "d11", category: "Jewellery", style: "Pearl drop", gradient: "linear-gradient(160deg, #f6efe9, #c9a66b)" },
  { id: "d12", category: "Shoes", style: "Block heel", gradient: "linear-gradient(160deg, #efe4da, #6f2e3a)" },
  { id: "d13", category: "Cufflinks", style: "Mother of pearl", gradient: "linear-gradient(160deg, #f3ece3, #8d6247)" },
];
