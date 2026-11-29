import { db } from "@/db";
import { campaigns, stickerCategories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { categoryError, text } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const id = Number((await context.params).id);
    if (!Number.isInteger(id)) return Response.json({ error: "Invalid category." }, { status: 400 });
    const body = await request.json();
    const error = categoryError(body);
    if (error) return Response.json({ error }, { status: 400 });

    const [existing] = await db.select().from(stickerCategories).where(eq(stickerCategories.id, id));
    if (!existing) return Response.json({ error: "Category not found." }, { status: 404 });

    const nextName = text(body.name, 50);
    const updated = await db.transaction(async tx => {
      const [row] = await tx.update(stickerCategories).set({
        name: nextName,
        icon: text(body.icon, 40) || existing.icon,
        color: body.color || existing.color,
      }).where(eq(stickerCategories.id, id)).returning();
      // Keep existing QR campaigns synced when a category is renamed.
      if (nextName !== existing.name) {
        await tx.update(campaigns).set({ medium: nextName }).where(eq(campaigns.medium, existing.name));
      }
      return row;
    });
    return Response.json(updated);
  } catch (error) {
    const message = String(error);
    const cause = error && typeof error === "object" && "cause" in error ? error.cause as { code?: string } : undefined;
    if (cause?.code === "23505" || message.includes("unique") || message.includes("duplicate") || message.includes("23505")) {
      return Response.json({ error: "Yeh category naam pehle se maujood hai." }, { status: 409 });
    }
    console.error(error);
    return Response.json({ error: "Unable to update category." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const id = Number((await context.params).id);
    if (!Number.isInteger(id)) return Response.json({ error: "Invalid category." }, { status: 400 });
    const [existing] = await db.select().from(stickerCategories).where(eq(stickerCategories.id, id));
    if (!existing) return Response.json({ error: "Category not found." }, { status: 404 });
    const used = await db.select({ id: campaigns.id }).from(campaigns).where(eq(campaigns.medium, existing.name)).limit(1);
    if (used.length) {
      return Response.json({ error: "Is category mein campaigns active hain — pehle unhe doosri category mein shift karein." }, { status: 409 });
    }
    await db.delete(stickerCategories).where(eq(stickerCategories.id, id));
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Unable to delete category." }, { status: 500 });
  }
}
