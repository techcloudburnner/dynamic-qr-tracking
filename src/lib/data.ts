import { db } from "@/db";
import { clients, campaigns, scanLogs, workspaceSettings, stickerCategories } from "@/db/schema";
import { count, countDistinct, desc, eq, gte, sql } from "drizzle-orm";
import { ensureSeed } from "./seed";
import type { Workspace, Campaign, Client, Category } from "./types";

export async function getWorkspace(): Promise<Workspace> {
  await ensureSeed();
  const now = new Date();
  const today = new Date(now); today.setUTCHours(0, 0, 0, 0);
  const recent = new Date(now.getTime() - 30 * 86400000);
  const previous = new Date(now.getTime() - 60 * 86400000);
  const [codes, customerRows, categoryRows, totals, daily, media, devices, cities, activity, preferences] = await Promise.all([
    db.select({ id: campaigns.id, clientId: campaigns.clientId, name: campaigns.name, shortCode: campaigns.shortCode, medium: campaigns.medium, destination: campaigns.destination, status: campaigns.status, color: campaigns.color, startsAt: campaigns.startsAt, createdAt: campaigns.createdAt, clientName: clients.name, clientColor: clients.color, city: clients.city, shareToken: clients.shareToken, totalScans: count(scanLogs.id), uniqueScans: countDistinct(scanLogs.visitorHash) }).from(campaigns).innerJoin(clients, eq(campaigns.clientId, clients.id)).leftJoin(scanLogs, eq(scanLogs.campaignId, campaigns.id)).groupBy(campaigns.id, clients.id).orderBy(desc(campaigns.createdAt)),
    db.select({ id: clients.id, name: clients.name, contactName: clients.contactName, email: clients.email, phone: clients.phone, city: clients.city, color: clients.color, shareToken: clients.shareToken, createdAt: clients.createdAt, qrCount: countDistinct(campaigns.id), totalScans: count(scanLogs.id) }).from(clients).leftJoin(campaigns, eq(clients.id, campaigns.clientId)).leftJoin(scanLogs, eq(scanLogs.campaignId, campaigns.id)).groupBy(clients.id).orderBy(clients.id),
    db.select({ id: stickerCategories.id, name: stickerCategories.name, icon: stickerCategories.icon, color: stickerCategories.color, isDefault: stickerCategories.isDefault, createdAt: stickerCategories.createdAt, campaignCount: countDistinct(campaigns.id), totalScans: count(scanLogs.id) }).from(stickerCategories).leftJoin(campaigns, eq(stickerCategories.name, campaigns.medium)).leftJoin(scanLogs, eq(scanLogs.campaignId, campaigns.id)).groupBy(stickerCategories.id).orderBy(stickerCategories.id),
    db.select({ total: count(), unique: countDistinct(scanLogs.visitorHash), today: sql<number>`count(*) filter (where ${scanLogs.scannedAt} >= ${today})`.mapWith(Number), recent: sql<number>`count(*) filter (where ${scanLogs.scannedAt} >= ${recent})`.mapWith(Number), previous: sql<number>`count(*) filter (where ${scanLogs.scannedAt} >= ${previous} and ${scanLogs.scannedAt} < ${recent})`.mapWith(Number) }).from(scanLogs),
    db.select({ date: sql<string>`to_char(${scanLogs.scannedAt}, 'YYYY-MM-DD')`, scans: count(), unique: countDistinct(scanLogs.visitorHash) }).from(scanLogs).where(gte(scanLogs.scannedAt, new Date(now.getTime() - 90 * 86400000))).groupBy(sql`to_char(${scanLogs.scannedAt}, 'YYYY-MM-DD')`),
    db.select({ name: campaigns.medium, value: count(scanLogs.id) }).from(campaigns).leftJoin(scanLogs, eq(campaigns.id, scanLogs.campaignId)).groupBy(campaigns.medium),
    db.select({ name: scanLogs.device, value: count() }).from(scanLogs).groupBy(scanLogs.device).orderBy(desc(count())),
    db.select({ name: scanLogs.city, value: count() }).from(scanLogs).groupBy(scanLogs.city).orderBy(desc(count())).limit(6),
    db.select({ id: scanLogs.id, name: campaigns.name, shortCode: campaigns.shortCode, clientName: clients.name, device: scanLogs.device, city: scanLogs.city, scannedAt: scanLogs.scannedAt }).from(scanLogs).innerJoin(campaigns, eq(scanLogs.campaignId, campaigns.id)).innerJoin(clients, eq(campaigns.clientId, clients.id)).orderBy(desc(scanLogs.scannedAt)).limit(40),
    db.select().from(workspaceSettings).where(eq(workspaceSettings.id, 1)),
  ]);
  const trend = Array.from({ length: 90 }, (_, i) => {
    const date = new Date(now.getTime() - (89 - i) * 86400000).toISOString().slice(0, 10);
    return daily.find(d => d.date === date) ?? { date, scans: 0, unique: 0 };
  });
  const normalizedCodes = codes.map(c => ({ ...c, status: c.status === "Scheduled" && c.startsAt && c.startsAt <= now ? "Active" : c.status, createdAt: c.createdAt.toISOString(), startsAt: c.startsAt?.toISOString() ?? null })) as Campaign[];
  return {
    campaigns: normalizedCodes,
    clients: customerRows.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })) as Client[],
    categories: categoryRows.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })) as Category[],
    stats: { totalScans: totals[0].total, uniqueScans: totals[0].unique, todayScans: totals[0].today, activeQR: normalizedCodes.filter(c => c.status === "Active").length, totalQR: codes.length, totalClients: customerRows.length, growth: totals[0].previous ? Math.round((totals[0].recent - totals[0].previous) / totals[0].previous * 1000) / 10 : 0 },
    trend, media: media.sort((a, b) => b.value - a.value), devices, cities,
    activity: activity.map(a => ({ ...a, scannedAt: a.scannedAt.toISOString() })),
    settings: preferences[0] ?? { name: "Custom Logic Innovation", owner: "Rohit Patel", email: "rohit@customlogic.in", notifications: true },
    updatedAt: now.toISOString(),
  };
}

export async function getClientReport(token: string) {
  await ensureSeed();
  const [client] = await db.select().from(clients).where(eq(clients.shareToken, token));
  if (!client) return null;
  const codes = await db.select({ id: campaigns.id, name: campaigns.name, shortCode: campaigns.shortCode, medium: campaigns.medium, status: campaigns.status, totalScans: count(scanLogs.id), uniqueScans: countDistinct(scanLogs.visitorHash) }).from(campaigns).leftJoin(scanLogs, eq(scanLogs.campaignId, campaigns.id)).where(eq(campaigns.clientId, client.id)).groupBy(campaigns.id);
  return { name: client.name, city: client.city, color: client.color, campaigns: codes, totalScans: codes.reduce((a, c) => a + c.totalScans, 0), updatedAt: new Date().toISOString() };
}
