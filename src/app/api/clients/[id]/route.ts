import { db } from "@/db";
import { clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { text } from "@/lib/validation";
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await context.params).id);
    if (!Number.isInteger(id)) return Response.json({ error: "Invalid client." }, { status: 400 });
    const body = await request.json();
    if (!text(body.name)) return Response.json({ error: "Business name is required." }, { status: 400 });
    const [client] = await db.update(clients).set({ name: text(body.name), contactName: text(body.contactName, 120), email: text(body.email, 180), phone: text(body.phone, 30), city: text(body.city, 80) }).where(eq(clients.id, id)).returning();
    return client ? Response.json(client) : Response.json({ error: "Client not found." }, { status: 404 });
  } catch { return Response.json({ error: "Unable to update this client." }, { status: 500 }); }
}
