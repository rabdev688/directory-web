import { Hero } from "@/components/landing/Hero";
import { Occasions } from "@/components/landing/Occasions";
import { FeaturedSuppliers } from "@/components/landing/FeaturedSuppliers";
import { Categories } from "@/components/landing/Categories";
import { Process } from "@/components/landing/Process";
import { Story } from "@/components/landing/Story";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Occasions />
      <FeaturedSuppliers />
      <Categories />
      <Process />
      <Story />
    </>
  );
}
