import { db } from "@/db";
import { stickerCategories } from "@/db/schema";
import { ensureSeed } from "@/lib/seed";
import { categoryError, text } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeed();
    const rows = await db.select().from(stickerCategories).orderBy(stickerCategories.id);
    return Response.json(rows);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to load categories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = await request.json();
    const error = categoryError(body);
    if (error) return Response.json({ error }, { status: 400 });
    const [created] = await db.insert(stickerCategories).values({
      name: text(body.name, 50),
      icon: text(body.icon, 40) || "shapes",
      color: body.color || "#7c53e8",
      isDefault: false,
    }).returning();
    return Response.json(created, { status: 201 });
  } catch (error) {
    const message = String(error);
    const cause = error && typeof error === "object" && "cause" in error ? error.cause as { code?: string } : undefined;
    if (cause?.code === "23505" || message.includes("unique") || message.includes("duplicate") || message.includes("23505")) {
      return Response.json({ error: "Yeh category pehle se maujood hai. Koi aur naam daalein." }, { status: 409 });
    }
    console.error(error);
    return Response.json({ error: "Unable to create category." }, { status: 500 });
  }
}
