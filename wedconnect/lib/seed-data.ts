import type { Category, Enquiry, Package, Profile, ProfileStatus, Testimonial, User } from "./types";
import { slugify } from "./utils";

const U = (id: string, w = 1200, q = 80) => `https://images.unsplash.com/photo-${id}?w=${w}&q=${q}`;

const COUPLE_BOUQUET = U("1519741497674-611481863552");
const CONFETTI_KISS = U("1583939003579-730e3918a45a");
const RINGS_DETAIL = U("1606800052052-a08af7148866");
const CEREMONY_CHAIRS = U("1522673607200-164d1b6ce486");
const TABLE_SETTING = U("1519225421980-715cb0215aed");
const FLORAL_ARCH = U("1529636798458-92182e662485");
const MR_MRS_SIGN = U("1507504031003-b417219a0fde");
const FOREST_LAKE_COUPLE = U("1591604466107-ec97de577aff");
const BOUQUET_CLOSE = U("1550005809-91ad75fb315f");
const PALM_WALK = U("1606216794074-735e91aa2c92");
const HILLSIDE_SILHOUETTE = U("1532712938310-34cb3982ef74");
const RINGS_IN_BOUQUET = U("1515934751635-c81c6bc9a2d8");
const SUNSET_EMBRACE = U("1606490194859-07c18c9f0968");
const HANDS_SOFT = U("1545232979-8bf68ee9b1af");

interface Seed {
  id: string;
  name: string;
  tagline: string;
  bio: string;
  avatarUrl: string;
  heroImageUrl: string;
  category: Category;
  packages: Package[];
  capacity?: { min: number; max: number };
  showreelImages: string[];
  testimonials: Testimonial[];
  region: string;
  rating: number;
  reviewCount: number;
  status: ProfileStatus;
  ownerId?: string;
  rejectionReason?: string;
  reviewerNotes?: string;
}

function toProfile(s: Seed): Profile {
  const now = new Date().toISOString();
  return {
    ...s,
    slug: slugify(s.name, s.id),
    createdAt: now,
    updatedAt: now,
  };
}

const seeds: Seed[] = [
  {
    id: "p01",
    name: "The Wildflower Barn",
    tagline: "Where country elegance meets golden-hour light.",
    bio: "A restored 1890s dairy barn on 40 acres of rolling pasture, The Wildflower Barn pairs rustic timber beams with soft string lighting for a ceremony and reception that feels effortlessly romantic from the first toast to the last dance.",
    avatarUrl: "https://i.pravatar.cc/300?img=51",
    heroImageUrl: CEREMONY_CHAIRS,
    category: "Venue",
    packages: [
      { name: "Full Weekend Buyout", priceFrom: 8500, inclusions: ["Friday rehearsal access", "Ceremony + reception space", "Bridal suite & groom's quarters", "Onsite parking for 150"] },
      { name: "Saturday Celebration", priceFrom: 6200, inclusions: ["10-hour venue access", "Ceremony lawn + reception barn", "Round tables & chiavari chairs", "String lighting included"] },
    ],
    capacity: { min: 50, max: 220 },
    showreelImages: [CEREMONY_CHAIRS, CONFETTI_KISS, MR_MRS_SIGN],
    testimonials: [
      { coupleNames: "Mara & Dev Chandran", weddingDate: "2025-09-20", quote: "The barn looked like something out of a dream — our guests are still talking about the sunset over the pasture." },
      { coupleNames: "Lily & Tom Ferreira", weddingDate: "2025-06-14", quote: "Every detail of the grounds felt considered. We didn't need to bring in a single extra decoration." },
    ],
    region: "Hudson Valley, NY",
    rating: 4.9,
    reviewCount: 61,
    status: "published",
  },
  {
    id: "p02",
    name: "Harborlight Estate",
    tagline: "Your day, beautifully planned, seaside.",
    bio: "A cliffside estate overlooking the Atlantic, Harborlight pairs a glass-walled pavilion with manicured gardens for couples who want ocean views without sacrificing shelter from the elements.",
    avatarUrl: "https://i.pravatar.cc/300?img=52",
    heroImageUrl: HILLSIDE_SILHOUETTE,
    category: "Venue",
    packages: [
      { name: "Oceanview Ceremony & Reception", priceFrom: 11000, inclusions: ["Cliffside ceremony terrace", "Glass pavilion reception", "In-house catering kitchen", "Bridal villa for two nights"] },
    ],
    capacity: { min: 80, max: 180 },
    showreelImages: [HILLSIDE_SILHOUETTE, SUNSET_EMBRACE],
    testimonials: [
      { coupleNames: "Noor & Sam Whitfield", weddingDate: "2025-08-02", quote: "Watching the sunset from the terrace during our vows is a memory we'll keep forever." },
      { coupleNames: "Priya & Marcus Dell", weddingDate: "2024-10-11", quote: "The staff anticipated things we hadn't even thought to ask for. Flawless day." },
    ],
    region: "Newport, RI",
    rating: 5.0,
    reviewCount: 44,
    status: "published",
  },
  {
    id: "p03",
    name: "Gardenia Hall",
    tagline: "A ballroom softened by botanicals.",
    bio: "Gardenia Hall is a restored 1920s ballroom in the city's historic district, brought to life with living wall installations and a crystal chandelier that couples lean into for their first dance photos.",
    avatarUrl: "https://i.pravatar.cc/300?img=53",
    heroImageUrl: TABLE_SETTING,
    category: "Venue",
    packages: [
      { name: "Grand Ballroom Package", priceFrom: 9800, inclusions: ["Historic ballroom, 12-hour access", "In-house floral wall backdrop", "Round tables, linens, chiavari chairs", "Bridal suite with vanity lighting"] },
    ],
    capacity: { min: 100, max: 260 },
    showreelImages: [TABLE_SETTING, FLORAL_ARCH],
    testimonials: [
      { coupleNames: "Grace & Owen Mbeki", weddingDate: "2025-04-26", quote: "Dancing under that chandelier felt like stepping into another era. Guests are still raving." },
      { coupleNames: "Elena & Jack Petrov", weddingDate: "2024-12-07", quote: "The living wall backdrop made every photo look editorial without us lifting a finger." },
    ],
    region: "Charleston, SC",
    rating: 4.8,
    reviewCount: 52,
    status: "published",
  },
  {
    id: "p04",
    name: "Stonebridge Vineyard",
    tagline: "Vows among the vines.",
    bio: "A working vineyard with a stone pavilion overlooking terraced rows, Stonebridge pairs estate-grown wine with a reception that spills gracefully from lawn to terrace as the sun sets.",
    avatarUrl: "https://i.pravatar.cc/300?img=54",
    heroImageUrl: MR_MRS_SIGN,
    category: "Venue",
    packages: [
      { name: "Harvest Celebration", priceFrom: 7400, inclusions: ["Vineyard ceremony site", "Stone pavilion reception", "Estate wine package for 100", "Day-of coordinator included"] },
    ],
    capacity: { min: 60, max: 150 },
    showreelImages: [MR_MRS_SIGN, PALM_WALK],
    testimonials: [
      { coupleNames: "Simone & Will Ashbourne", weddingDate: "2025-10-04", quote: "Getting married among the vines at golden hour is something we'll be grateful for forever." },
    ],
    region: "Sonoma, CA",
    rating: 4.7,
    reviewCount: 38,
    status: "published",
  },
  {
    id: "p05",
    name: "Juniper & Light Photography",
    tagline: "Capturing your story in natural light.",
    bio: "Juniper & Light specializes in documentary-style wedding photography, favoring candid emotion and golden-hour portraits over posed formality — a quiet, observant presence on your day.",
    avatarUrl: "https://i.pravatar.cc/300?img=55",
    heroImageUrl: COUPLE_BOUQUET,
    category: "Photography",
    packages: [
      { name: "Full Day Documentary", priceFrom: 4200, inclusions: ["10 hours of coverage", "Two photographers", "500+ edited images", "Online gallery for sharing"] },
      { name: "Intimate Elopement", priceFrom: 1800, inclusions: ["4 hours of coverage", "One photographer", "150+ edited images"] },
    ],
    showreelImages: [COUPLE_BOUQUET, FOREST_LAKE_COUPLE, SUNSET_EMBRACE],
    testimonials: [
      { coupleNames: "Hana & Leo Okafor", weddingDate: "2025-05-17", quote: "Our photos feel like they capture exactly how the day felt, not just how it looked." },
      { coupleNames: "Beatrix & Sam Horne", weddingDate: "2024-09-28", quote: "They disappeared into the background all day and somehow caught every important moment." },
    ],
    region: "Asheville, NC",
    rating: 4.9,
    reviewCount: 73,
    status: "published",
  },
  {
    id: "p06",
    name: "Marrow & Light Studio",
    tagline: "Timeless portraits, modern storytelling.",
    bio: "A two-photographer studio blending fine-art composition with photojournalistic instinct, Marrow & Light is known for album design as thoughtful as the images themselves.",
    avatarUrl: "https://i.pravatar.cc/300?img=56",
    heroImageUrl: SUNSET_EMBRACE,
    category: "Photography",
    packages: [
      { name: "Signature Collection", priceFrom: 5100, inclusions: ["12 hours of coverage", "Engagement session included", "Custom linen album", "600+ edited images"] },
    ],
    showreelImages: [SUNSET_EMBRACE, FOREST_LAKE_COUPLE],
    testimonials: [
      { coupleNames: "Odalys & Ray Munroe", weddingDate: "2025-07-12", quote: "The album they designed is the most beautiful object in our home now." },
    ],
    region: "Austin, TX",
    rating: 4.8,
    reviewCount: 49,
    status: "published",
  },
  {
    id: "p07",
    name: "Field Notes Photo Co.",
    tagline: "For couples who'd rather forget the camera is there.",
    bio: "Field Notes brings a relaxed, unobtrusive approach to wedding photography, prioritizing genuine moments over directed poses — ideal for couples who want their day to feel like their day.",
    avatarUrl: "https://i.pravatar.cc/300?img=57",
    heroImageUrl: FOREST_LAKE_COUPLE,
    category: "Photography",
    packages: [
      { name: "Story Package", priceFrom: 3600, inclusions: ["8 hours of coverage", "One photographer", "400+ edited images", "Print release"] },
    ],
    showreelImages: [FOREST_LAKE_COUPLE, COUPLE_BOUQUET],
    testimonials: [
      { coupleNames: "Ingrid & Paul Castellano", weddingDate: "2025-03-08", quote: "We completely forgot a camera was even there, which is exactly what we wanted." },
      { coupleNames: "Yuki & Daniel Forsythe", weddingDate: "2024-11-23", quote: "Every photo feels honest. No stiff posing, just us actually enjoying our day." },
    ],
    region: "Portland, OR",
    rating: 4.9,
    reviewCount: 35,
    status: "published",
  },
  {
    id: "p08",
    name: "Thistle & Twine Events",
    tagline: "Your story, thoughtfully orchestrated.",
    bio: "A full-service planning studio known for calm, detail-obsessed execution, Thistle & Twine takes on a limited number of weddings each season to give every couple genuinely personal attention.",
    avatarUrl: "https://i.pravatar.cc/300?img=58",
    heroImageUrl: TABLE_SETTING,
    category: "Planning",
    packages: [
      { name: "Full-Service Planning", priceFrom: 7500, inclusions: ["12 months of planning support", "Vendor sourcing & contract review", "Full design & styling", "Two-day onsite coordination"] },
      { name: "Month-Of Coordination", priceFrom: 2400, inclusions: ["Final vendor confirmations", "Timeline creation", "Day-of coordination, 10 hours"] },
    ],
    showreelImages: [TABLE_SETTING, FLORAL_ARCH],
    testimonials: [
      { coupleNames: "Camille & André Fontaine", weddingDate: "2025-06-21", quote: "We handed them our vague Pinterest board and they built something more beautiful than we imagined." },
      { coupleNames: "Devi & Arjun Rao", weddingDate: "2024-10-19", quote: "Nothing went wrong on our day — or if it did, we never knew. That's the whole point." },
    ],
    region: "Chicago, IL",
    rating: 5.0,
    reviewCount: 41,
    status: "published",
  },
  {
    id: "p09",
    name: "Oleander Lane Planning",
    tagline: "Say yes to the details.",
    bio: "Oleander Lane specializes in destination and multicultural weddings, blending tradition with modern design sensibility for couples blending two families' customs into one celebration.",
    avatarUrl: "https://i.pravatar.cc/300?img=59",
    heroImageUrl: FLORAL_ARCH,
    category: "Planning",
    packages: [
      { name: "Destination Full Planning", priceFrom: 9200, inclusions: ["Venue sourcing abroad", "Guest travel coordination", "Multi-day event design", "Onsite team of three"] },
    ],
    showreelImages: [FLORAL_ARCH, CEREMONY_CHAIRS],
    testimonials: [
      { coupleNames: "Fatima & Diego Reyes", weddingDate: "2025-01-18", quote: "Blending our two cultures into one weekend felt effortless with their guidance." },
    ],
    region: "Miami, FL",
    rating: 4.8,
    reviewCount: 29,
    status: "published",
  },
  {
    id: "p10",
    name: "The Quiet Hour Co.",
    tagline: "Calm planning for a joyful day.",
    bio: "A boutique planning team of two, The Quiet Hour Co. takes on intimate weddings and elopements, offering a slower, more personal planning process for couples who want less noise, not more.",
    avatarUrl: "https://i.pravatar.cc/300?img=60",
    heroImageUrl: MR_MRS_SIGN,
    category: "Planning",
    packages: [
      { name: "Elopement Planning", priceFrom: 2800, inclusions: ["Location scouting", "Permit handling", "Vendor coordination for up to 20 guests", "Day-of support"] },
    ],
    showreelImages: [MR_MRS_SIGN, HILLSIDE_SILHOUETTE],
    testimonials: [
      { coupleNames: "Ren & Avery Lindqvist", weddingDate: "2025-02-14", quote: "They understood immediately that we wanted something small and unhurried. It was perfect." },
    ],
    region: "Taos, NM",
    rating: 4.9,
    reviewCount: 18,
    status: "published",
  },
  {
    id: "p11",
    name: "Dahlia & Dust Beauty",
    tagline: "Soft glam that lasts through the last dance.",
    bio: "Dahlia & Dust offers onsite bridal hair and makeup with a focus on long-wear, photograph-ready looks that still feel like you — never a mask of product.",
    avatarUrl: "https://i.pravatar.cc/300?img=61",
    heroImageUrl: HANDS_SOFT,
    category: "Beauty & Makeup",
    packages: [
      { name: "Bridal Party Glam", priceFrom: 1200, inclusions: ["Bridal trial session", "Day-of hair & makeup for bride + 4", "Touch-up kit left onsite"] },
      { name: "Bride-Only Package", priceFrom: 450, inclusions: ["Trial session", "Day-of hair & makeup", "False lash application"] },
    ],
    showreelImages: [HANDS_SOFT, RINGS_IN_BOUQUET],
    testimonials: [
      { coupleNames: "Marisol & Theo Grant", weddingDate: "2025-05-03", quote: "My makeup looked radiant in every single photo, and didn't budge through hours of dancing." },
      { coupleNames: "Chiara & Ben Alvarez", weddingDate: "2024-08-24", quote: "She made my whole bridal party feel calm and beautiful before the chaos of the day began." },
    ],
    region: "Nashville, TN",
    rating: 4.9,
    reviewCount: 56,
    status: "published",
  },
  {
    id: "p12",
    name: "Velvet Hour Artistry",
    tagline: "Beauty that photographs like golden hour.",
    bio: "Velvet Hour specializes in airbrush bridal makeup and soft romantic updos, working closely with photographers to ensure every look reads beautifully in natural light.",
    avatarUrl: "https://i.pravatar.cc/300?img=62",
    heroImageUrl: RINGS_IN_BOUQUET,
    category: "Beauty & Makeup",
    packages: [
      { name: "Airbrush Bridal Package", priceFrom: 520, inclusions: ["Trial session", "Airbrush makeup, day-of", "Hair styling with extensions option"] },
    ],
    showreelImages: [RINGS_IN_BOUQUET, HANDS_SOFT],
    testimonials: [
      { coupleNames: "Jasmine & Cole Everhart", weddingDate: "2025-09-06", quote: "My skin looked flawless in every photo, and I felt completely like myself." },
    ],
    region: "Phoenix, AZ",
    rating: 4.7,
    reviewCount: 31,
    status: "published",
  },
  {
    id: "p13",
    name: "Bare & Bloom Bridal Beauty",
    tagline: "Effortless, luminous, unmistakably you.",
    bio: "Bare & Bloom champions a skin-first bridal beauty philosophy — dewy, natural-finish makeup paired with relaxed undone-up hairstyles for couples who want to look like the best version of themselves.",
    avatarUrl: "https://i.pravatar.cc/300?img=63",
    heroImageUrl: COUPLE_BOUQUET,
    category: "Beauty & Makeup",
    packages: [
      { name: "Natural Glow Package", priceFrom: 480, inclusions: ["Skin prep consultation", "Trial session", "Day-of hair & makeup"] },
    ],
    showreelImages: [COUPLE_BOUQUET, HANDS_SOFT],
    testimonials: [
      { coupleNames: "Esme & Patrick Voss", weddingDate: "2025-04-11", quote: "I asked for 'me, but rested' and that's exactly what I got." },
      { coupleNames: "Naomi & Idris Bello", weddingDate: "2024-07-20", quote: "She listened closely to what I didn't want, which mattered just as much as what I did." },
    ],
    region: "Denver, CO",
    rating: 4.8,
    reviewCount: 27,
    status: "published",
  },
  {
    id: "p14",
    name: "Hollow & Stem Florals",
    tagline: "Wild, romantic arrangements grown with intention.",
    bio: "Hollow & Stem sources seasonal, often locally grown blooms to design arrangements that feel gathered rather than arranged — garden-style centerpieces, cascading bouquets, and ceremony installations.",
    avatarUrl: "https://i.pravatar.cc/300?img=64",
    heroImageUrl: BOUQUET_CLOSE,
    category: "Florals",
    packages: [
      { name: "Full Floral Design", priceFrom: 6800, inclusions: ["Bridal & bridesmaid bouquets", "Ceremony arch installation", "Reception centerpieces for 12 tables", "Delivery & setup"] },
      { name: "Bouquet & Boutonniere Set", priceFrom: 950, inclusions: ["Bridal bouquet", "4 bridesmaid bouquets", "6 boutonnieres"] },
    ],
    showreelImages: [BOUQUET_CLOSE, FLORAL_ARCH],
    testimonials: [
      { coupleNames: "Juliet & Marco Bianchi", weddingDate: "2025-06-07", quote: "My bouquet looked like it had been picked from an overgrown English garden that morning." },
      { coupleNames: "Tess & Oliver Hargrove", weddingDate: "2024-09-14", quote: "The ceremony arch took our breath away — genuinely the centerpiece of every photo." },
    ],
    region: "Savannah, GA",
    rating: 4.9,
    reviewCount: 48,
    status: "published",
  },
  {
    id: "p15",
    name: "Botanic & Vine Studio",
    tagline: "Florals with a sculptural, editorial eye.",
    bio: "Botanic & Vine brings a fine-art sensibility to wedding florals, favoring asymmetry, unexpected textures, and dramatic scale for couples wanting their flowers to feel like installation art.",
    avatarUrl: "https://i.pravatar.cc/300?img=65",
    heroImageUrl: FLORAL_ARCH,
    category: "Florals",
    packages: [
      { name: "Editorial Design Package", priceFrom: 7200, inclusions: ["Custom mood board & design consult", "Statement installation", "Full reception florals"] },
    ],
    showreelImages: [FLORAL_ARCH, BOUQUET_CLOSE],
    testimonials: [
      { coupleNames: "Zahra & Felix Lindgren", weddingDate: "2025-11-01", quote: "They turned our reception into something that looked like a gallery opening." },
    ],
    region: "Brooklyn, NY",
    rating: 4.8,
    reviewCount: 22,
    status: "published",
  },
  {
    id: "p16",
    name: "Sweet Pea & Sage",
    tagline: "Soft, seasonal, and sustainably grown.",
    bio: "A farmer-florist duo growing most of their own stock, Sweet Pea & Sage offers soft, cottage-garden-style arrangements with a minimal-waste, locally sourced ethos.",
    avatarUrl: "https://i.pravatar.cc/300?img=66",
    heroImageUrl: RINGS_IN_BOUQUET,
    category: "Florals",
    packages: [
      { name: "Seasonal Garden Package", priceFrom: 3200, inclusions: ["Bridal bouquet & boutonnieres", "Reception table florals", "Compostable packaging"] },
    ],
    showreelImages: [RINGS_IN_BOUQUET, BOUQUET_CLOSE],
    testimonials: [
      { coupleNames: "Annika & Peter Solberg", weddingDate: "2025-07-26", quote: "Knowing the flowers came from their own farm made the whole day feel even more special." },
      { coupleNames: "Rosalind & Cal Fenwick", weddingDate: "2024-06-01", quote: "Every arrangement looked like it had just been cut from a cottage garden that morning." },
    ],
    region: "Burlington, VT",
    rating: 4.9,
    reviewCount: 33,
    status: "published",
  },
  {
    id: "p17",
    name: "Wildheart String Quartet",
    tagline: "Timeless music for your most important moments.",
    bio: "A four-piece string ensemble performing everything from classical processionals to modern-pop arrangements, Wildheart tailors every set list to the couple's own story.",
    avatarUrl: "https://i.pravatar.cc/300?img=67",
    heroImageUrl: CEREMONY_CHAIRS,
    category: "Entertainment",
    packages: [
      { name: "Ceremony + Cocktail Hour", priceFrom: 2100, inclusions: ["String quartet, 2.5 hours", "Custom arrangement of one requested song", "Sound equipment included"] },
    ],
    showreelImages: [CEREMONY_CHAIRS, CONFETTI_KISS],
    testimonials: [
      { coupleNames: "Imogen & Casper Lund", weddingDate: "2025-05-24", quote: "Walking down the aisle to their arrangement of our song still gives me chills." },
    ],
    region: "Boston, MA",
    rating: 4.9,
    reviewCount: 26,
    status: "published",
  },
  {
    id: "p18",
    name: "DJ Marisol Vega",
    tagline: "Reading the room, keeping the floor full.",
    bio: "With over a decade spinning weddings across genres and generations, DJ Marisol Vega specializes in building a night that flows naturally from dinner through the last dance without a single lull.",
    avatarUrl: "https://i.pravatar.cc/300?img=68",
    heroImageUrl: PALM_WALK,
    category: "Entertainment",
    packages: [
      { name: "Full Reception DJ Package", priceFrom: 1800, inclusions: ["6 hours of performance", "MC services & announcements", "Dance floor lighting", "Wireless mic for toasts"] },
    ],
    showreelImages: [PALM_WALK, SUNSET_EMBRACE],
    testimonials: [
      { coupleNames: "Bianca & Theo Marchetti", weddingDate: "2025-08-16", quote: "She had every generation of our family on the dance floor at the same time. Incredible read of the room." },
      { coupleNames: "Freya & Nikolai Petrov", weddingDate: "2024-11-09", quote: "Our reception never had a single dead moment thanks to her pacing." },
    ],
    region: "Los Angeles, CA",
    rating: 4.8,
    reviewCount: 64,
    status: "published",
  },
  {
    id: "p19",
    name: "The Golden Hour Band",
    tagline: "A live six-piece band built for celebration.",
    bio: "The Golden Hour Band brings horn-driven soul, motown classics, and modern crossover hits to the reception floor with a lead vocalist known for reading a crowd mid-set.",
    avatarUrl: "https://i.pravatar.cc/300?img=69",
    heroImageUrl: SUNSET_EMBRACE,
    category: "Entertainment",
    packages: [
      { name: "Live Reception Band", priceFrom: 5600, inclusions: ["Six-piece live band, 4 sets", "Cocktail hour acoustic set", "Full sound & lighting rig"] },
    ],
    showreelImages: [SUNSET_EMBRACE, HILLSIDE_SILHOUETTE],
    testimonials: [
      { coupleNames: "Odessa & Milo Kavanagh", weddingDate: "2025-10-18", quote: "Guests still bring up the band's cover of our first dance song months later." },
    ],
    region: "New Orleans, LA",
    rating: 4.9,
    reviewCount: 39,
    status: "published",
  },
  {
    id: "p20",
    name: "Ember & Oak Venue",
    tagline: "An industrial-chic space with warmth built in.",
    bio: "A converted foundry with soaring ceilings and exposed brick, Ember & Oak softens its industrial bones with warm Edison lighting and a flexible floor plan for ceremony and reception in one room.",
    avatarUrl: "https://i.pravatar.cc/300?img=70",
    heroImageUrl: TABLE_SETTING,
    category: "Venue",
    packages: [
      { name: "Foundry Buyout", priceFrom: 7800, inclusions: ["10-hour venue access", "In-house bar service", "Flexible ceremony/reception flip", "Loading dock for vendors"] },
    ],
    capacity: { min: 70, max: 200 },
    showreelImages: [TABLE_SETTING, MR_MRS_SIGN],
    testimonials: [
      { coupleNames: "Selah &Amos Okoye", weddingDate: "2025-03-29", quote: "The exposed brick and warm lighting gave us exactly the industrial-romantic look we wanted." },
    ],
    region: "Pittsburgh, PA",
    rating: 4.7,
    reviewCount: 30,
    status: "published",
  },
  {
    id: "p21",
    name: "Amara Lens Photography",
    tagline: "Honest portraits, elegantly composed.",
    bio: "Amara Lens blends fine-art composition with warm, true-to-skin-tone color grading, specializing in multicultural ceremonies and large family group portraiture handled with patience and care.",
    avatarUrl: "https://i.pravatar.cc/300?img=71",
    heroImageUrl: CONFETTI_KISS,
    category: "Photography",
    packages: [
      { name: "All-Day Coverage", priceFrom: 4600, inclusions: ["11 hours of coverage", "Two photographers", "550+ edited images", "Engagement session"] },
    ],
    showreelImages: [CONFETTI_KISS, COUPLE_BOUQUET],
    testimonials: [
      { coupleNames: "Adaeze & Connor Lynch", weddingDate: "2025-01-25", quote: "She handled our huge extended family photos with so much patience and good humor." },
    ],
    region: "Houston, TX",
    rating: 4.9,
    reviewCount: 45,
    status: "published",
  },
  {
    id: "p22",
    name: "Rowan & Rue Planning",
    tagline: "Design-forward planning for modern couples.",
    bio: "Rowan & Rue pairs meticulous logistics with a strong point of view on design, helping couples build a cohesive visual identity for their wedding from save-the-date through the final toast.",
    avatarUrl: "https://i.pravatar.cc/300?img=72",
    heroImageUrl: RINGS_DETAIL,
    category: "Planning",
    packages: [
      { name: "Design & Full Planning", priceFrom: 8600, inclusions: ["Custom visual design concept", "Full vendor management", "Two-day onsite coordination", "Rentals sourcing"] },
    ],
    showreelImages: [RINGS_DETAIL, TABLE_SETTING],
    testimonials: [
      { coupleNames: "Vivienne & Alex Mercer", weddingDate: "2025-09-13", quote: "Every single detail, down to the napkin fold, matched the mood board we dreamed up together." },
      { coupleNames: "Soraya & Patrick Lowe", weddingDate: "2024-05-18", quote: "They turned our scattered Pinterest ideas into one cohesive, gorgeous day." },
    ],
    region: "Seattle, WA",
    rating: 4.8,
    reviewCount: 24,
    status: "published",
  },
  {
    id: "p23",
    name: "The Lacquered Brush",
    tagline: "Bridal beauty with a editorial finish.",
    bio: "The Lacquered Brush offers full glam bridal makeup and sculpted updos with a focus on camera-ready finishes for couples planning extensive portrait sessions.",
    avatarUrl: "https://i.pravatar.cc/300?img=73",
    heroImageUrl: HANDS_SOFT,
    category: "Beauty & Makeup",
    packages: [
      { name: "Full Glam Package", priceFrom: 560, inclusions: ["Trial session", "Day-of hair & makeup", "Touch-up visit mid-reception"] },
    ],
    showreelImages: [HANDS_SOFT, COUPLE_BOUQUET],
    testimonials: [
      { coupleNames: "Larissa & Dominic Reyes", weddingDate: "2025-02-22", quote: "My makeup looked just as sharp at midnight as it did walking down the aisle." },
    ],
    region: "Dallas, TX",
    rating: 4.6,
    reviewCount: 19,
    status: "published",
  },
  {
    id: "p24",
    name: "Moss & Marigold Florals",
    tagline: "Textural, earthy arrangements with warmth.",
    bio: "Moss & Marigold leans into unexpected textures — dried grasses, trailing greenery, and warm-toned blooms — for couples drawn to an organic, slightly undone aesthetic.",
    avatarUrl: "https://i.pravatar.cc/300?img=74",
    heroImageUrl: BOUQUET_CLOSE,
    category: "Florals",
    packages: [
      { name: "Organic Textures Package", priceFrom: 4100, inclusions: ["Bridal bouquet with dried elements", "Ceremony installation", "Reception centerpieces for 10 tables"] },
    ],
    showreelImages: [BOUQUET_CLOSE, RINGS_IN_BOUQUET],
    testimonials: [
      { coupleNames: "Wren & Gabriel Ostrander", weddingDate: "2025-10-25", quote: "The dried florals meant we got to keep pieces of our bouquets forever. Such a thoughtful touch." },
      { coupleNames: "Ines & Carlos Beltran", weddingDate: "2024-08-09", quote: "So much warmth and texture in every arrangement — nothing felt stiff or overdone." },
    ],
    region: "Santa Fe, NM",
    rating: 4.8,
    reviewCount: 21,
    status: "published",
  },
  {
    id: "p25",
    name: "Lantern & Lace Events",
    tagline: "Gentle, detail-oriented day-of coordination.",
    bio: "A new planning studio focused on month-of and day-of coordination, Lantern & Lace is still building out its public portfolio but already has a small roster of enthusiastic couples.",
    avatarUrl: "https://i.pravatar.cc/300?img=75",
    heroImageUrl: MR_MRS_SIGN,
    category: "Planning",
    packages: [
      { name: "Month-Of Coordination", priceFrom: 1900, inclusions: ["Final vendor confirmations", "Timeline build", "8 hours day-of coordination"] },
    ],
    showreelImages: [MR_MRS_SIGN],
    testimonials: [],
    region: "Richmond, VA",
    rating: 0,
    reviewCount: 0,
    status: "pending",
    ownerId: "user-provider-1",
  },
  {
    id: "p26",
    name: "Crescent & Co. Makeup Artistry",
    tagline: "Soft glam, reliably long-wearing.",
    bio: "Crescent & Co. offers onsite bridal hair and makeup across the Twin Cities, with packages for brides and full bridal parties.",
    avatarUrl: "https://i.pravatar.cc/300?img=76",
    heroImageUrl: HANDS_SOFT,
    category: "Beauty & Makeup",
    packages: [
      { name: "Bride + Party Package", priceFrom: 980, inclusions: ["Trial session", "Day-of hair & makeup for bride + 3"] },
    ],
    showreelImages: [HANDS_SOFT],
    testimonials: [{ coupleNames: "Petra & Sam Willoughby", weddingDate: "2024-07-13", quote: "Lovely, steady hands and a calming presence on a busy morning." }],
    region: "Minneapolis, MN",
    rating: 4.3,
    reviewCount: 9,
    status: "changes_requested",
    reviewerNotes: "Please add current liability insurance documentation and at least one more recent testimonial before resubmitting.",
  },
];

export const seedProfiles: Profile[] = seeds.map(toProfile);

export const seedUsers: User[] = [
  { id: "user-visitor-1", role: "visitor", name: "Guest", email: "guest@example.com" },
  { id: "user-customer-1", role: "customer", name: "Harper & Jules Okonkwo-Reyes", email: "harper.jules@example.com" },
  { id: "user-provider-1", role: "provider", name: "Lantern & Lace Events", email: "hello@lanternandlace.example.com" },
  { id: "user-admin-1", role: "admin", name: "WedConnect Review Team", email: "review@wedconnect.example.com" },
];

function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString();
}

export const seedEnquiries: Enquiry[] = [
  { id: "e01", profileId: "p01", coupleNames: "Freya & Lucas Byrne", customerEmail: "freya.lucas@example.com", weddingDate: "2026-06-13", guestCount: 140, budgetRange: "$7,000-$9,000", message: "Hoping for a Saturday in June — is the barn available, and can you accommodate a late-afternoon ceremony on the lawn?", status: "new", createdAt: daysAgo(1) },
  { id: "e02", profileId: "p05", coupleNames: "Harper & Jules Okonkwo-Reyes", customerEmail: "harper.jules@example.com", weddingDate: "2026-05-02", guestCount: 90, budgetRange: "$3,500-$5,000", message: "We love the documentary style in your portfolio. Would love to chat about an engagement session too.", status: "contacted", createdAt: daysAgo(3) },
  { id: "e03", profileId: "p08", coupleNames: "Noor & Theo Lindqvist", customerEmail: "noor.theo@example.com", weddingDate: "2026-09-19", guestCount: 180, budgetRange: "$7,500-$10,000", message: "Looking for full planning support for a wedding blending Lebanese and Swedish traditions.", status: "new", createdAt: daysAgo(2) },
  { id: "e04", profileId: "p11", coupleNames: "Simone & Ray Castellano", customerEmail: "simone.ray@example.com", weddingDate: "2026-04-25", guestCount: 6, budgetRange: "$1,000-$1,500", message: "Bride + 2 bridesmaids, need trial scheduled about 6 weeks before the date.", status: "closed", createdAt: daysAgo(14) },
  { id: "e05", profileId: "p14", coupleNames: "Adaeze & Finn Moriarty", customerEmail: "adaeze.finn@example.com", weddingDate: "2026-07-11", guestCount: 120, budgetRange: "$6,000-$8,000", message: "Garden-style arrangements, lots of greenery, want to reuse ceremony florals at the reception.", status: "new", createdAt: daysAgo(1) },
  { id: "e06", profileId: "p18", coupleNames: "Odette & Marcus Hale", customerEmail: "odette.marcus@example.com", weddingDate: "2026-08-08", guestCount: 160, budgetRange: "$1,800-$2,500", message: "Need an MC who can read a very mixed-generation crowd. Also want to confirm your availability for a Saturday.", status: "contacted", createdAt: daysAgo(5) },
  { id: "e07", profileId: "p03", coupleNames: "Ingrid & Owen Faraday", customerEmail: "ingrid.owen@example.com", weddingDate: "2026-11-14", guestCount: 200, budgetRange: "$9,000-$12,000", message: "Would love a walkthrough of the ballroom before booking — is a weekday tour possible?", status: "new", createdAt: daysAgo(4) },
];
