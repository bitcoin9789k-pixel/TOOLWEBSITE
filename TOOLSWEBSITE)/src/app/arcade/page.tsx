import type { Metadata } from "next";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { ArcadeClient } from "@/components/arcade-client";
import { toCatalogItemDTO } from "@/lib/types";

export const metadata: Metadata = {
  title: "Play 5,000 3D Browser Games | NexusVerse Arcade",
  description: "Play real-time Three.js 3D racing, space combat, crystal adventure, mech arena, and floating island builder games instantly.",
};

export const dynamic = "force-dynamic";

export default async function ArcadePage() {
  await ensureCatalogSeeded();
  const [games, countRows] = await Promise.all([
    db.select().from(catalogItems).where(eq(catalogItems.type, "game")).orderBy(desc(catalogItems.plays)).limit(18),
    db.select({ total: sql<number>`count(*)::int` }).from(catalogItems).where(eq(catalogItems.type, "game")),
  ]);
  return <ArcadeClient initialGames={games.map(toCatalogItemDTO)} totalGames={countRows[0]?.total ?? 5000} />;
}
