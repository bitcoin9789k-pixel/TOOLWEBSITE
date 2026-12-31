import { sql } from "drizzle-orm";
import { db } from "@/db";
import { catalogItems, type NewCatalogItem } from "@/db/schema";
import { generateCatalogItems } from "@/lib/catalog-data";

let seedPromise: Promise<number> | null = null;

async function performSeed(): Promise<number> {
  const [existing] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(catalogItems);

  if (existing && existing.total >= 10000) {
    return existing.total;
  }

  const allItems: NewCatalogItem[] = generateCatalogItems();
  const batchSize = 500;

  for (let i = 0; i < allItems.length; i += batchSize) {
    const batch = allItems.slice(i, i + batchSize);
    await db.insert(catalogItems).values(batch).onConflictDoNothing({ target: catalogItems.slug });
  }

  const [finalCount] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(catalogItems);

  return finalCount?.total ?? allItems.length;
}

export async function ensureCatalogSeeded(): Promise<number> {
  if (!seedPromise) {
    seedPromise = performSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export async function forceSeedCatalog(): Promise<number> {
  seedPromise = null;
  return ensureCatalogSeeded();
}
