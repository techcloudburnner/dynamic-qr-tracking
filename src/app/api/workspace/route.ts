import { getWorkspace } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET() {
  try { return Response.json(await getWorkspace(), { headers: { "Cache-Control": "no-store" } }); }
  catch (error) { console.error("Workspace:", error); return Response.json({ error: "Unable to load your workspace. Please try again." }, { status: 500 }); }
}
