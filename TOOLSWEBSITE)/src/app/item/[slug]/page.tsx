import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { ItemDetailClient } from "@/components/item-detail-client";
import { toCatalogItemDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await ensureCatalogSeeded();
  const [item] = await db.select().from(catalogItems).where(eq(catalogItems.slug, slug)).limit(1);
  if (!item) return { title: "Item Not Found | NexusVerse" };
  return { title: `${item.name} | NexusVerse`, description: item.description };
}

export default async function ItemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureCatalogSeeded();
  const [item] = await db.select().from(catalogItems).where(eq(catalogItems.slug, slug)).limit(1);
  if (!item) notFound();

  const relatedItems = await db
    .select()
    .from(catalogItems)
    .where(and(eq(catalogItems.type, item.type), eq(catalogItems.category, item.category), ne(catalogItems.id, item.id)))
    .orderBy(desc(catalogItems.rating))
    .limit(4);

  return <ItemDetailClient item={toCatalogItemDTO(item)} related={relatedItems.map(toCatalogItemDTO)} />;
}
