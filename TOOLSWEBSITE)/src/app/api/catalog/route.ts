import { NextResponse } from "next/server";
import { and, asc, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { catalogItems } from "@/db/schema";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureCatalogSeeded();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
    const type = searchParams.get("type") ?? "all";
    const category = searchParams.get("category") ?? "all";
    const sort = searchParams.get("sort") ?? "popular";
    const featured = searchParams.get("featured") === "true";
    const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(48, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "24", 10) || 24));

    const conditions: SQL[] = [];
    if (type === "tool" || type === "game") {
      conditions.push(eq(catalogItems.type, type));
    }
    if (category !== "all") {
      conditions.push(eq(catalogItems.category, category));
    }
    if (featured) {
      conditions.push(eq(catalogItems.isFeatured, true));
    }
    if (q) {
      const term = `%${q}%`;
      const searchCondition = or(
        ilike(catalogItems.name, term),
        ilike(catalogItems.description, term),
        ilike(catalogItems.details, term),
        ilike(catalogItems.category, term),
        ilike(catalogItems.subcategory, term)
      );
      if (searchCondition) conditions.push(searchCondition);
    }

    const whereClause = conditions.length ? and(...conditions) : undefined;

    const orderBy =
      sort === "rating"
        ? [desc(catalogItems.rating), desc(catalogItems.plays)]
        : sort === "az"
        ? [asc(catalogItems.name)]
        : sort === "newest"
        ? [desc(catalogItems.isNew), desc(catalogItems.id)]
        : [desc(catalogItems.plays), desc(catalogItems.rating)];

    const [items, countRows, typeRows, categoryRows] = await Promise.all([
      db.select().from(catalogItems).where(whereClause).orderBy(...orderBy).limit(limit).offset((page - 1) * limit),
      db.select({ total: sql<number>`count(*)::int` }).from(catalogItems).where(whereClause),
      db.select({ type: catalogItems.type, total: sql<number>`count(*)::int` }).from(catalogItems).groupBy(catalogItems.type),
      db.select({ category: catalogItems.category, type: catalogItems.type, total: sql<number>`count(*)::int` }).from(catalogItems).groupBy(catalogItems.category, catalogItems.type),
    ]);

    const total = countRows[0]?.total ?? 0;
    const totalTools = typeRows.find((row) => row.type === "tool")?.total ?? 5000;
    const totalGames = typeRows.find((row) => row.type === "game")?.total ?? 5000;

    return NextResponse.json({
      items,
      total,
      totalTools,
      totalGames,
      totalCatalog: totalTools + totalGames,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categoryCounts: categoryRows,
    });
  } catch (error) {
    console.error("Catalog API error:", error);
    return NextResponse.json({ error: "Unable to load catalog" }, { status: 500 });
  }
}
