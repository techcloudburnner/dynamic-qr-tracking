import { pgTable, serial, varchar, text, timestamp, integer, boolean, index } from "drizzle-orm/pg-core";

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  contactName: varchar("contact_name", { length: 120 }).notNull().default(""),
  email: varchar("email", { length: 180 }).notNull().default(""),
  phone: varchar("phone", { length: 30 }).notNull().default(""),
  city: varchar("city", { length: 80 }).notNull().default("Indore"),
  color: varchar("color", { length: 9 }).notNull().default("#7652e8"),
  shareToken: varchar("share_token", { length: 64 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const stickerCategories = pgTable("sticker_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  icon: varchar("icon", { length: 40 }).notNull().default("shapes"),
  color: varchar("color", { length: 9 }).notNull().default("#7c53e8"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const campaigns = pgTable("qr_campaigns", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  shortCode: varchar("short_code", { length: 40 }).notNull().unique(),
  medium: varchar("medium", { length: 50 }).notNull(),
  destination: text("destination").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("Active"),
  color: varchar("color", { length: 9 }).notNull().default("#282133"),
  startsAt: timestamp("starts_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [index("campaign_client_idx").on(table.clientId)]);

export const scanLogs = pgTable("scan_logs", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  visitorHash: varchar("visitor_hash", { length: 64 }).notNull(),
  device: varchar("device", { length: 30 }).notNull(),
  city: varchar("city", { length: 80 }).notNull().default("Unknown"),
  userAgent: text("user_agent").notNull().default(""),
  referrer: text("referrer").notNull().default(""),
  scannedAt: timestamp("scanned_at").notNull().defaultNow(),
}, (table) => [
  index("scan_campaign_idx").on(table.campaignId),
  index("scan_time_idx").on(table.scannedAt),
  index("scan_visitor_idx").on(table.visitorHash),
]);

export const workspaceSettings = pgTable("workspace_settings", {
  id: integer("id").primaryKey().default(1),
  name: varchar("name", { length: 120 }).notNull().default("Custom Logic Innovation"),
  owner: varchar("owner", { length: 120 }).notNull().default("Rohit Patel"),
  email: varchar("email", { length: 180 }).notNull().default("rohit@customlogic.in"),
  notifications: boolean("notifications").notNull().default(true),
  demoSeeded: boolean("demo_seeded").notNull().default(false),
});
