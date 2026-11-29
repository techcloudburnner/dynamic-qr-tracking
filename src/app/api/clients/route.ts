import { db } from "@/db";
import { clients } from "@/db/schema";
import { randomBytes } from "node:crypto";
import { ensureSeed } from "@/lib/seed";
import { text } from "@/lib/validation";
export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = await request.json();
    if (!text(body.name)) return Response.json({ error: "Please enter the business name." }, { status: 400 });
    const [client] = await db.insert(clients).values({ name: text(body.name), contactName: text(body.contactName, 120), email: text(body.email, 180), phone: text(body.phone, 30), city: text(body.city, 80) || "Indore", color: /^#[0-9a-f]{6}$/i.test(body.color || "") ? body.color : "#7652e8", shareToken: randomBytes(18).toString("hex") }).returning();
    return Response.json(client, { status: 201 });
  } catch { return Response.json({ error: "Unable to save this client." }, { status: 500 }); }
}
