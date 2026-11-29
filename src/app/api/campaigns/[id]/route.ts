import { db } from "@/db";
import { campaigns, clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { campaignError, normalizeDestination, text } from "@/lib/validation";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    const id = Number((await context.params).id);
    if (!Number.isInteger(id)) return Response.json({ error: "Invalid QR code." }, { status: 400 });
    const body = await request.json();
    // Same forgiving paste behaviour for updates: paste any link, we fix it.
    if (body.destination !== undefined) body.destination = normalizeDestination(body.destination);
    const error = campaignError(body, true);
    if (error) return Response.json({ error }, { status: 400 });
    if (body.clientId !== undefined) {
      const [client] = await db.select({ id: clients.id }).from(clients).where(eq(clients.id, Number(body.clientId)));
      if (!client) return Response.json({ error: "Choose a valid client." }, { status: 400 });
    }
    const updates: Partial<typeof campaigns.$inferInsert> = {};
    if (body.name !== undefined) updates.name = text(body.name);
    if (body.destination !== undefined) updates.destination = text(body.destination, 2048);
    if (body.medium !== undefined) updates.medium = body.medium;
    if (body.status !== undefined) updates.status = body.status;
    if (body.color !== undefined) updates.color = body.color;
    if (body.clientId !== undefined) updates.clientId = Number(body.clientId);
    if (body.status === "Scheduled") updates.startsAt = new Date(body.startsAt);
    else if (body.status) updates.startsAt = null;
    const [campaign] = await db.update(campaigns).set(updates).where(eq(campaigns.id, id)).returning();
    return campaign ? Response.json(campaign) : Response.json({ error: "QR code not found." }, { status: 404 });
  } catch { return Response.json({ error: "Unable to update this QR code." }, { status: 500 }); }
}
export async function DELETE(_request: Request, context: Context) {
  const id = Number((await context.params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Invalid QR code." }, { status: 400 });
  const [deleted] = await db.delete(campaigns).where(eq(campaigns.id, id)).returning({ id: campaigns.id });
  return deleted ? Response.json({ ok: true }) : Response.json({ error: "QR code not found." }, { status: 404 });
}
