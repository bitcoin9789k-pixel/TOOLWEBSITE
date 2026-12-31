import type { Metadata } from "next";
import { CatalogExplorer } from "@/components/catalog-explorer";

export const metadata: Metadata = {
  title: "Explore 10,000 AI Tools & 3D Games | NexusVerse",
  description: "Search 5,000 web and AI tools and 5,000 playable 3D games by category, rating, popularity, or keyword.",
};

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; category?: string }>;
}) {
  const params = await searchParams;
  return (
    <CatalogExplorer
      initial={{
        q: typeof params.q === "string" ? params.q : "",
        type: typeof params.type === "string" ? params.type : "all",
        category: typeof params.category === "string" ? params.category : "all",
      }}
    />
  );
}
