import { desc, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { submissions } from "@/db/schema";
import { resolveVisitorId, withVisitorCookie } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const rows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.visitorId, visitorId))
      .orderBy(desc(submissions.createdAt))
      .limit(20);
    return withVisitorCookie(NextResponse.json({ submissions: rows }), visitorId, isNew);
  } catch (error) {
    console.error("Submissions GET error:", error);
    return NextResponse.json({ error: "Unable to load submissions" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { visitorId, isNew } = resolveVisitorId(request);
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const type = body.type === "game" ? "game" : "tool";
    const category = typeof body.category === "string" ? body.category.trim().slice(0, 60) : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 800) : "";
    if (name.length < 3 || category.length < 2 || description.length < 10) {
      return NextResponse.json({ error: "Please complete the name, category, and description (10+ characters)." }, { status: 400 });
    }
    const [created] = await db
      .insert(submissions)
      .values({ visitorId, name, type, category, description })
      .returning();
    return withVisitorCookie(NextResponse.json({ submission: created }, { status: 201 }), visitorId, isNew);
  } catch (error) {
    console.error("Submissions POST error:", error);
    return NextResponse.json({ error: "Unable to submit your idea" }, { status: 500 });
  }
}
