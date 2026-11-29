import { db } from "@/db";
import { clients, campaigns, scanLogs, workspaceSettings, stickerCategories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { randomBytes, createHash } from "node:crypto";
import { DEFAULT_CATEGORIES } from "./types";

let seedPromise: Promise<void> | undefined;
export async function ensureSeed() {
  if (!seedPromise) seedPromise = seed().catch((error) => { seedPromise = undefined; throw error; });
  return seedPromise;
}
async function seed() {
  await db.transaction(async tx => {
    // A transaction-level advisory lock makes first-run initialization safe across workers.
    const { sql } = await import("drizzle-orm");
    await tx.execute(sql`select pg_advisory_xact_lock(71029381)`);

    // Ensure sticker categories are initialized even on existing workspaces.
    const existingCats = await tx.select({ id: stickerCategories.id }).from(stickerCategories).limit(1);
    if (!existingCats.length) {
      await tx.insert(stickerCategories).values(
        DEFAULT_CATEGORIES.map(c => ({ name: c.name, icon: c.icon, color: c.color, isDefault: true }))
      ).onConflictDoNothing();
    }

    const settings = await tx.select().from(workspaceSettings).where(eq(workspaceSettings.id, 1));
    if (settings[0]?.demoSeeded) return;
    const existing = await tx.select({ id: clients.id }).from(clients).limit(1);
    if (existing.length) {
      await tx.insert(workspaceSettings).values({ id: 1, demoSeeded: true }).onConflictDoUpdate({ target: workspaceSettings.id, set: { demoSeeded: true } });
      return;
    }
    const rows = [
      ["S3 Fashion Shoes", "Sanjay Sharma", "Indore", "#7c57d9"],
      ["Chai Sutta Bar", "Ankit Jain", "Indore", "#bc8050"],
      ["Dewas Boutique", "Priya Verma", "Dewas", "#d1779d"],
      ["Rajwada Kitchen", "Rahul Joshi", "Indore", "#dc9554"],
      ["AquaPure", "Vikram Singh", "Dewas", "#589bd0"],
      ["Urban Threads", "Neha Gupta", "Ujjain", "#638b79"],
      ["The Coffee House", "Aman Mehta", "Indore", "#ab7a64"],
      ["The Local Store", "Riya Shah", "Dewas", "#8c7bc2"],
      ["FitLife Studio", "Karan Soni", "Indore", "#5eaca2"],
      ["Bloom & Co.", "Aisha Khan", "Ujjain", "#c77da2"],
      ["Craft Collective", "Dev Patel", "Indore", "#bc9c61"],
      ["Freshly Yours", "Meera Rao", "Dewas", "#7ea15e"],
    ];
    const customerRows = await tx.insert(clients).values(rows.map((r, i) => ({ name: r[0], contactName: r[1], city: r[2], color: r[3], phone: `+91 98765 ${String(43210 + i)}`, email: r[0].toLowerCase().replace(/[^a-z]/g, "") + "@example.com", shareToken: randomBytes(18).toString("hex") }))).returning();
    const names = ["Summer refresh", "Sip. Scan. Repeat.", "The summer collection", "A taste of Indore", "Every drop connects", "Wear your story", "Your daily brew", "Shop a little local", "Move with us", "A little in bloom", "Made with a story", "Fresh finds", "Step into something new", "Chai & conversations", "The festive edit", "Flavours of Rajwada", "Hydrate & discover", "New season essentials", "Coffee on the go", "Your neighbourhood finds", "The wellness edit", "Blooms for you", "Crafted for you", "A fresh beginning"];
    const mediums = ["Water bottle", "Tea cup", "Clothing tag", "Tea cup", "Water bottle", "Clothing tag", "Tea cup", "PVC insert", "Water bottle", "PVC insert", "Clothing tag", "Water bottle"];
    const now = Date.now();
    const campaignRows = await tx.insert(campaigns).values(names.map((name, i) => ({ clientId: customerRows[i % 12].id, name, shortCode: `LR-${9135 + i}`, medium: mediums[i % 12], destination: i % 3 === 0 ? "https://www.instagram.com/" : i % 3 === 1 ? "https://wa.me/919876543210" : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(rows[i % 12][0] + " " + rows[i % 12][2]), status: [5, 17, 22].includes(i) ? "Paused" : i === 23 ? "Scheduled" : "Active", startsAt: i === 23 ? new Date(now + 7 * 86400000) : null, createdAt: new Date(now - (65 + i) * 86400000) }))).returning();
    const counts = [6284, 4820, 3248, 2635, 1984, 1430, 964, 780, 638, 512, 440, 316, 280, 183, 154, 106, 84, 57, 42, 23, 16, 9, 6, 0];
    let state = 4385;
    const rand = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
    let batch: (typeof scanLogs.$inferInsert)[] = [];
    for (let c = 0; c < campaignRows.length; c++) {
      for (let i = 0; i < counts[c]; i++) {
        const daysAgo = Math.floor(Math.pow(rand(), 1.28) * 60);
        const date = new Date(now - daysAgo * 86400000);
        date.setHours(Math.floor(rand() * 24), Math.floor(rand() * 60), Math.floor(rand() * 60));
        if (date.getTime() > now) date.setTime(now - Math.floor(rand() * 3600000));
        batch.push({ campaignId: campaignRows[c].id, visitorHash: createHash("sha256").update(`demo-${c}-${Math.floor(i * .77)}`).digest("hex"), device: rand() < .73 ? "Android" : rand() < .8 ? "iOS" : "Desktop", city: rand() < .56 ? "Indore" : rand() < .65 ? "Dewas" : "Ujjain", userAgent: "LocalReach sample campaign data", scannedAt: date });
        if (batch.length === 1000) { await tx.insert(scanLogs).values(batch); batch = []; }
      }
    }
    if (batch.length) await tx.insert(scanLogs).values(batch);
    await tx.insert(workspaceSettings).values({ id: 1, demoSeeded: true }).onConflictDoUpdate({ target: workspaceSettings.id, set: { demoSeeded: true } });
  });
}
