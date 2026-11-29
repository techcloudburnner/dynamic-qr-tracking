import { db } from "@/db";
import { campaigns, clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeed } from "@/lib/seed";
import { campaignError, normalizeDestination, text } from "@/lib/validation";
import { randomBytes } from "node:crypto";
export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = await request.json();
    // Forgiving paste: "instagram.com/shop" -> "https://instagram.com/shop"
    if (body.destination !== undefined) body.destination = normalizeDestination(body.destination);
    const error = campaignError(body);
    if (error) return Response.json({ error }, { status: 400 });
    const [client] = await db.select({ id: clients.id }).from(clients).where(eq(clients.id, Number(body.clientId)));
    if (!client) return Response.json({ error: "This client no longer exists." }, { status: 400 });
    const code = text(body.shortCode, 40) || `LR-${randomBytes(4).toString("hex").toUpperCase()}`;
    if (!/^[a-zA-Z0-9_-]{3,40}$/.test(code)) return Response.json({ error: "Item ID must be 3–40 letters, numbers, hyphens or underscores." }, { status: 400 });
    const [campaign] = await db.insert(campaigns).values({ name: text(body.name), clientId: client.id, destination: text(body.destination, 2048), medium: body.medium, status: body.status || "Active", color: body.color || "#282133", shortCode: code, startsAt: body.status === "Scheduled" ? new Date(body.startsAt) : null }).returning();
    return Response.json(campaign, { status: 201 });
  } catch (error) {
    const message = String(error);
    const cause = error && typeof error === "object" && "cause" in error ? error.cause as { code?: string } : undefined;
    if (cause?.code === "23505" || message.includes("unique") || message.includes("duplicate") || message.includes("23505")) return Response.json({ error: "This item ID is already in use. Try a different one." }, { status: 409 });
    console.error(error); return Response.json({ error: "Could not create QR code. Check your details and try again." }, { status: 500 });
  }
}
