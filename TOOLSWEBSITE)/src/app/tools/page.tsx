import type { Metadata } from "next";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { ToolsClient } from "@/components/tools-client";
import { toCatalogItemDTO } from "@/lib/types";

export const metadata: Metadata = {
  title: "Interactive Web & AI Tool Lab | NexusVerse",
  description: "Use interactive browser tools including AI Prompt Enhancer, Color Palette Studio, JSON Formatter, 3D Shape Lab, SVG Forge, Code Builder, SEO Analyzer, and API Architect.",
};

export const dynamic = "force-dynamic";

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ engine?: string }>;
}) {
  await ensureCatalogSeeded();
  const params = await searchParams;
  const [tools, countRows] = await Promise.all([
    db.select().from(catalogItems).where(eq(catalogItems.type, "tool")).orderBy(desc(catalogItems.plays)).limit(18),
    db.select({ total: sql<number>`count(*)::int` }).from(catalogItems).where(eq(catalogItems.type, "tool")),
  ]);
  return <ToolsClient initialTools={tools.map(toCatalogItemDTO)} totalTools={countRows[0]?.total ?? 5000} initialEngine={params.engine} />;
}
