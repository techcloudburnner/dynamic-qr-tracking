import { db } from "@/db";
import { campaigns, scanLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createHash } from "node:crypto";
import { ensureSeed } from "@/lib/seed";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ code: string }> };
function notice(title: string, message: string, status: number) {
  return new Response(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · LocalReach</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f6fb;font:16px system-ui;color:#282133"><main style="max-width:400px;margin:24px;padding:40px;background:white;border:1px solid #eae6f3;border-radius:20px;text-align:center"><div style="font-size:28px;color:#784ce7;font-weight:750;margin-bottom:28px">LocalReach<span style="color:#8bb8a8">.</span></div><h1 style="font-size:24px">${title}</h1><p style="line-height:1.7;color:#827c8d">${message}</p><small style="color:#aaa4b2">Powered by Custom Logic Innovation</small></main></body></html>`, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
export async function GET(request: Request, context: Context) {
  await ensureSeed();
  const { code } = await context.params;
  const [campaign] = await db.select().from(campaigns).where(eq(campaigns.shortCode, code));
  if (!campaign) return notice("This QR code wasn't found", "Please check the code or contact the business that shared it.", 404);
  if (campaign.status === "Paused") return notice("A little pause", "This campaign is currently paused. Please check back soon or contact the business for more information.", 410);
  if (campaign.status === "Scheduled" && (!campaign.startsAt || campaign.startsAt > new Date())) return notice("Something good is coming", "This campaign hasn't launched just yet. Scan this code again after the launch.", 425);
  const ua = (request.headers.get("user-agent") || "Unknown").slice(0, 1000);
  if (!/bot|crawler|spider|facebookexternalhit|preview|slackbot/i.test(ua)) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
    const hash = createHash("sha256").update(`${process.env.TRACKING_SALT || "localreach-privacy-v1"}:${ip}:${ua}`).digest("hex");
    let city = request.headers.get("x-vercel-ip-city") || request.headers.get("cf-ipcity") || "Unknown";
    try { city = decodeURIComponent(city); } catch { city = "Unknown"; }
    await db.insert(scanLogs).values({ campaignId: campaign.id, visitorHash: hash, device: /android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : "Desktop", city: city.slice(0, 80), userAgent: ua, referrer: (request.headers.get("referer") || "").slice(0, 2048) });
  }
  return new Response(null, { status: 302, headers: { Location: campaign.destination, "Cache-Control": "no-store, no-cache, must-revalidate", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
}
export async function HEAD(_request: Request, context: Context) {
  await ensureSeed();
  const [campaign] = await db.select().from(campaigns).where(eq(campaigns.shortCode, (await context.params).code));
  if (!campaign) return new Response(null, { status: 404 });
  if (campaign.status === "Paused") return new Response(null, { status: 410 });
  if (campaign.status === "Scheduled" && (!campaign.startsAt || campaign.startsAt > new Date())) return new Response(null, { status: 425 });
  return new Response(null, { status: 302, headers: { Location: campaign.destination, "Cache-Control": "no-store" } });
}
