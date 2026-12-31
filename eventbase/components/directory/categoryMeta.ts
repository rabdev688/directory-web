import { Armchair, Building2, Lightbulb, Music2, Users, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { Category } from "@/lib/types";

export const CATEGORY_META: Record<Category, { icon: LucideIcon; blurb: string; image: string }> = {
  Venue: {
    icon: Building2,
    blurb: "Halls, ballrooms, estates and rooftops",
    image: "/images/harbor-pavilion-hero.jpg",
  },
  Catering: {
    icon: UtensilsCrossed,
    blurb: "Plated dinners, buffets and mobile bars",
    image: "/images/brightline-catering-hero.jpg",
  },
  "AV & Production": {
    icon: Lightbulb,
    blurb: "LED walls, sound, lighting and streaming",
    image: "/images/meridian-av-hero.jpg",
  },
  Entertainment: {
    icon: Music2,
    blurb: "DJs, live bands, orchestras and speakers",
    image: "/images/lumen-collective-hero.jpg",
  },
  Rentals: {
    icon: Armchair,
    blurb: "Furniture, tents, staging and decor builds",
    image: "/images/keystone-tenting-hero.jpg",
  },
  Staffing: {
    icon: Users,
    blurb: "Registration, ushers, security and logistics",
    image: "/images/vanguard-staffing-hero.jpg",
  },
};
