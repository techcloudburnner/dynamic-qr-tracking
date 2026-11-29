import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import bwipjs from "bwip-js/node";
import sharp from "sharp";
import { requestOrigin } from "@/lib/origin";
export const runtime = "nodejs";
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const id = Number((await context.params).id);
    if (!Number.isInteger(id)) return Response.json({ error: "Invalid QR code." }, { status: 400 });
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    if (!campaign) return Response.json({ error: "QR code not found." }, { status: 404 });
    const url = new URL(request.url);
    const format = url.searchParams.get("format") === "svg" ? "svg" : "png";
    const barcode = url.searchParams.get("type") === "barcode";
    const label = url.searchParams.get("label") !== "0";
    const target = `${requestOrigin(request)}/r/${campaign.shortCode}`;
    let svg: string;
    if (barcode) {
      svg = bwipjs.toSVG({ bcid: "code128", text: target, scale: 3, height: 20, padding: 10, includetext: label, textxalign: "center", backgroundcolor: "FFFFFF", barcolor: campaign.color.replace("#", "") });
    } else {
      svg = await QRCode.toString(target, { type: "svg", errorCorrectionLevel: "H", margin: 4, color: { dark: campaign.color, light: "#ffffff" } });
      if (label) {
        const size = Number(svg.match(/viewBox="0 0 (\d+)/)?.[1] || 45);
        const contents = svg.replace(/<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size + 5}" width="1200" height="${Math.round(1200 * (size + 5) / size)}"><rect width="100%" height="100%" fill="white"/>${contents}<text x="${size / 2}" y="${size + 1}" text-anchor="middle" fill="${campaign.color}" font-family="Arial,sans-serif" font-weight="bold" font-size="2.1">${campaign.shortCode}</text></svg>`;
      }
    }
    const headers = { "Content-Type": format === "svg" ? "image/svg+xml" : "image/png", "Content-Disposition": `${url.searchParams.get("preview") ? "inline" : "attachment"}; filename="${campaign.shortCode}-${barcode ? "barcode" : "qr"}.${format}"`, "Cache-Control": "no-store" };
    if (format === "svg") return new Response(svg, { headers });
    const png = await sharp(Buffer.from(svg), { density: 300 }).resize({ width: barcode ? 2400 : 1200 }).withMetadata({ density: 300 }).png().toBuffer();
    return new Response(new Uint8Array(png), { headers });
  } catch (error) { console.error(error); return Response.json({ error: "Unable to generate this download. Please try again." }, { status: 500 }); }
}
