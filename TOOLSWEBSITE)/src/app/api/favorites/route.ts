import { desc, eq, and } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { catalogItems, favorites } from "@/db/schema";
import { resolveVisitorId, withVisitorCookie } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const rows = await db
      .select({ item: catalogItems, savedAt: favorites.createdAt })
      .from(favorites)
      .innerJoin(catalogItems, eq(favorites.itemId, catalogItems.id))
      .where(eq(favorites.visitorId, visitorId))
      .orderBy(desc(favorites.createdAt));
    return withVisitorCookie(
      NextResponse.json({ items: rows.map((row) => row.item), ids: rows.map((row) => row.item.id) }),
      visitorId,
      isNew
    );
  } catch (error) {
    console.error("Favorites GET error:", error);
    return NextResponse.json({ error: "Unable to load saved items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const body = await request.json();
    const itemId = Number.parseInt(String(body.itemId ?? ""), 10);
    if (!Number.isFinite(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }
    const [exists] = await db.select({ id: catalogItems.id }).from(catalogItems).where(eq(catalogItems.id, itemId)).limit(1);
    if (!exists) {
      return NextResponse.json({ error: "Catalog item not found" }, { status: 404 });
    }
    await db.insert(favorites).values({ visitorId, itemId }).onConflictDoNothing();
    return withVisitorCookie(NextResponse.json({ ok: true, itemId }), visitorId, isNew);
  } catch (error) {
    console.error("Favorites POST error:", error);
    return NextResponse.json({ error: "Unable to save item" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const itemId = Number.parseInt(request.nextUrl.searchParams.get("itemId") ?? "", 10);
    if (!Number.isFinite(itemId) || itemId <= 0) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }
    await db.delete(favorites).where(and(eq(favorites.visitorId, visitorId), eq(favorites.itemId, itemId)));
    return withVisitorCookie(NextResponse.json({ ok: true, itemId }), visitorId, isNew);
  } catch (error) {
    console.error("Favorites DELETE error:", error);
    return NextResponse.json({ error: "Unable to remove item" }, { status: 500 });
  }
}
