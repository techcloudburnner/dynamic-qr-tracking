export const MEDIUMS = ["Water bottle", "Tea cup", "Clothing tag", "PVC insert", "Custom"] as const;
export type Medium = string;
export type Status = "Active" | "Paused" | "Scheduled";
export type View = "overview" | "qrcodes" | "campaigns" | "clients" | "analytics" | "activity" | "settings" | "help";
export interface Category {
  id: number; name: string; icon: string; color: string; isDefault: boolean; createdAt: string; campaignCount: number; totalScans: number;
}
export interface Client {
  id: number; name: string; contactName: string; email: string; phone: string; city: string; color: string; shareToken: string; createdAt: string; qrCount: number; totalScans: number;
}
export interface Campaign {
  id: number; clientId: number; name: string; shortCode: string; medium: Medium; destination: string; status: Status; color: string; startsAt: string | null; createdAt: string; clientName: string; clientColor: string; city: string; shareToken: string; totalScans: number; uniqueScans: number;
}
export interface Scan {
  id: number; name: string; shortCode: string; clientName: string; device: string; city: string; scannedAt: string;
}
export interface Workspace {
  campaigns: Campaign[]; clients: Client[]; categories: Category[];
  stats: { totalScans: number; uniqueScans: number; todayScans: number; activeQR: number; totalQR: number; totalClients: number; growth: number };
  trend: { date: string; scans: number; unique: number }[];
  media: { name: string; value: number }[];
  devices: { name: string; value: number }[];
  cities: { name: string; value: number }[];
  activity: Scan[];
  settings: { name: string; owner: string; email: string; notifications: boolean };
  updatedAt: string;
}
export const MEDIUM_COLORS: Record<string, string> = { "Water bottle": "#7c53e8", "Tea cup": "#4bbbab", "Clothing tag": "#f1b454", "PVC insert": "#78a6ed", "Shopping bag": "#e47297", "Food box": "#ea8c55", "Table menu": "#5ea6d8", "Custom": "#d58cbb" };
export const DEFAULT_CATEGORIES = [
  { name: "Water bottle", icon: "droplets", color: "#7c53e8" },
  { name: "Tea cup", icon: "coffee", color: "#4bbbab" },
  { name: "Clothing tag", icon: "shirt", color: "#f1b454" },
  { name: "PVC insert", icon: "credit-card", color: "#78a6ed" },
  { name: "Shopping bag", icon: "shopping-bag", color: "#e47297" },
  { name: "Food box", icon: "package", color: "#ea8c55" },
  { name: "Table menu", icon: "utensils", color: "#5ea6d8" },
  { name: "Custom", icon: "shapes", color: "#d58cbb" },
] as const;
export const CATEGORY_ICONS = [
  { key: "droplets", label: "Bottle" },
  { key: "coffee", label: "Tea / Coffee" },
  { key: "shirt", label: "Clothing" },
  { key: "credit-card", label: "PVC Card" },
  { key: "shopping-bag", label: "Carry Bag" },
  { key: "package", label: "Box / Parcel" },
  { key: "utensils", label: "Menu / Cafe" },
  { key: "cup-soda", label: "Cold Drink" },
  { key: "pizza", label: "Food Box" },
  { key: "wine", label: "Glass Bottle" },
  { key: "tag", label: "Price Tag" },
  { key: "gift", label: "Gift Box" },
  { key: "store", label: "Shop / Stand" },
  { key: "truck", label: "Delivery" },
  { key: "ticket", label: "Coupon / Pass" },
  { key: "book-open", label: "Catalog" },
  { key: "megaphone", label: "Poster / Banner" },
  { key: "smartphone", label: "Standee" },
  { key: "layers", label: "Flyer / Insert" },
  { key: "sparkles", label: "Special" },
  { key: "shapes", label: "Custom" },
] as const;
export const CATEGORY_COLORS = ["#7c53e8", "#4bbbab", "#f1b454", "#78a6ed", "#e47297", "#ea8c55", "#5ea6d8", "#73a86b", "#d58cbb", "#6870d8"] as const;
export const number = (n: number) => new Intl.NumberFormat("en-IN").format(n);
export const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map(v => v[0]).join("").toUpperCase();
