import type { Metadata } from "next";
import { DirectoryClient } from "@/components/directory/DirectoryClient";

export const metadata: Metadata = {
  title: "Find pet care nearby",
  description:
    "Search reviewed vets, groomers, boarders, trainers, walkers, photographers, rescuers and more. Filter by species, location, price and credentials.",
};

interface DirectoryPageProps {
  searchParams: Promise<{ q?: string; service?: string; species?: string }>;
}

export default async function DirectoryPage({ searchParams }: DirectoryPageProps) {
  const sp = await searchParams;
  const initialQuery = sp.q ?? "";
  const initialService = sp.service ?? "";
  const initialSpecies = sp.species ?? "";
  return (
    <DirectoryClient
      key={`${initialQuery}|${initialService}|${initialSpecies}`}
      initialQuery={initialQuery}
      initialService={initialService}
      initialSpecies={initialSpecies}
    />
  );
}
