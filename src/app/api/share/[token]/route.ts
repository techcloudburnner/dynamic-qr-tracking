import { getClientReport } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const report = await getClientReport((await context.params).token);
  return report ? Response.json(report, { headers: { "Cache-Control": "no-store" } }) : Response.json({ error: "Report not found." }, { status: 404 });
}
