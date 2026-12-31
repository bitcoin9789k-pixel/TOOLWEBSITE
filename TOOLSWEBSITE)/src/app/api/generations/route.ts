import { desc, eq, and } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { generations } from "@/db/schema";
import { generateArtworkSvg, STYLE_PRESETS, MOOD_PRESETS, ASPECT_RATIOS } from "@/lib/art-engine";
import { resolveVisitorId, withVisitorCookie } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const rows = await db
      .select()
      .from(generations)
      .where(eq(generations.visitorId, visitorId))
      .orderBy(desc(generations.createdAt))
      .limit(40);
    return withVisitorCookie(NextResponse.json({ generations: rows }), visitorId, isNew);
  } catch (error) {
    console.error("Generations GET error:", error);
    return NextResponse.json({ error: "Unable to load artwork history" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const body = await request.json();
    const rawPrompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (rawPrompt.length < 3) {
      return NextResponse.json({ error: "Please enter a prompt of at least 3 characters." }, { status: 400 });
    }
    const prompt = rawPrompt.slice(0, 500);
    const style = STYLE_PRESETS.some((preset) => preset.id === body.style) ? body.style : "cinematic-3d";
    const mood = MOOD_PRESETS.some((preset) => preset.id === body.mood) ? body.mood : "epic";
    const aspectRatio = ASPECT_RATIOS.some((ratio) => ratio.id === body.aspectRatio) ? body.aspectRatio : "16:9";
    const count = Math.min(4, Math.max(1, Number(body.count) || 1));
    const seed = Number.isFinite(Number(body.seed)) ? Math.abs(Math.floor(Number(body.seed))) : Math.floor(Math.random() * 999999);

    const values = Array.from({ length: count }, (_, variation) => ({
      visitorId,
      prompt,
      style,
      mood,
      aspectRatio,
      seed: seed + variation * 101,
      imageData: generateArtworkSvg({ prompt, style, mood, aspectRatio, seed: seed + variation * 101, variation }),
    }));

    const created = await db.insert(generations).values(values).returning();
    return withVisitorCookie(NextResponse.json({ generations: created }, { status: 201 }), visitorId, isNew);
  } catch (error) {
    console.error("Generations POST error:", error);
    return NextResponse.json({ error: "Unable to generate artwork right now" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const id = Number.parseInt(request.nextUrl.searchParams.get("id") ?? "", 10);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid artwork ID" }, { status: 400 });
    }
    await db.delete(generations).where(and(eq(generations.id, id), eq(generations.visitorId, visitorId)));
    return withVisitorCookie(NextResponse.json({ ok: true }), visitorId, isNew);
  } catch (error) {
    console.error("Generations DELETE error:", error);
    return NextResponse.json({ error: "Unable to delete artwork" }, { status: 500 });
  }
}
