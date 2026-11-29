import { db } from "@/db";
import { workspaceSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { text } from "@/lib/validation";
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!text(body.name) || !text(body.owner)) return Response.json({ error: "Workspace name and owner are required." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email || "")) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    const [settings] = await db.update(workspaceSettings).set({ name: text(body.name, 120), owner: text(body.owner, 120), email: text(body.email, 180), notifications: !!body.notifications }).where(eq(workspaceSettings.id, 1)).returning();
    return Response.json(settings);
  } catch { return Response.json({ error: "Unable to update workspace settings." }, { status: 500 }); }
}
