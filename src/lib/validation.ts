import { CATEGORY_ICONS } from "./types";

/** Make pasted links forgiving: trim, strip wrappers, add https:// when missing. */
export function normalizeDestination(input: unknown): string {
  if (typeof input !== "string") return "";
  const value = input.trim().replace(/^<+|>+$/g, "").replace(/^["']+|["']+$/g, "").replace(/\s+/g, "");
  if (!value) return "";
  if (value.length > 2048) return value.slice(0, 2048);
  // Already has a scheme (http/https, wa.me links pasted with https, etc.)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value)) return value;
  // Handle common paste styles: "www.instagram.com/..." or "instagram.com/..."
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/.test(value)) return `https://${value}`;
  // WhatsApp numbers pasted without a link, e.g. "919876543210"
  if (/^\+?\d{10,15}$/.test(value.replace(/[\s-]/g, ""))) {
    const digits = value.replace(/\D/g, "");
    return `https://wa.me/${digits}`;
  }
  return value;
}

export function validDestination(value: unknown) {
  if (typeof value !== "string" || !value || value.length > 2048) return false;
  try {
    const u = new URL(value);
    
    // 1. Protocol Check
    if (!["http:", "https:"].includes(u.protocol)) return false;
    
    // 2. Credential Check
    if (u.username || u.password) return false;
    
    // 3. Hostname Check (No empty, must have a dot)
    if (!u.hostname || !u.hostname.includes(".")) return false;

    // 4. IP Address Block (Naya Check)
    // Ye IPv4 aur IPv6 format ko block karega
    const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^\[?[a-fA-F0-9:]+\]?$/;
    if (ipRegex.test(u.hostname)) return false;

    // 5. Localhost Block
    if (u.hostname === "localhost") return false;

    // 6. Internal/Private IP Block (agar IP bypass ho jaye)
    // Common private ranges ko block karne ke liye
    const privateIPs = ["10.", "127.", "169.254.", "172.16.", "192.168."];
    if (privateIPs.some(prefix => u.hostname.startsWith(prefix))) return false;

    return true;
  } catch {
    return false;
  }
}

export function destinationHostname(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function campaignError(body: Record<string, unknown>, partial = false): string | null {
  if ((!partial || "name" in body) && (typeof body.name !== "string" || !body.name.trim() || body.name.length > 160)) return "Enter a campaign name (up to 160 characters).";
  if (!partial || "destination" in body) {
    const normalized = normalizeDestination(body.destination);
    if (!validDestination(normalized))
      return "Paste any valid link — e.g. https://instagram.com/your-page, your website, or a WhatsApp link. If it has no https://, we add it automatically.";
  }
  if ((!partial || "medium" in body) && (typeof body.medium !== "string" || !body.medium.trim() || body.medium.trim().length > 50)) return "Choose or enter a valid sticker category (up to 50 characters).";
  if ("status" in body && !["Active", "Paused", "Scheduled"].includes(String(body.status))) return "Choose a valid campaign status.";
  if ("color" in body && !/^#[0-9a-f]{6}$/i.test(String(body.color))) return "Choose a valid QR color.";
  if (body.status === "Scheduled" && (!body.startsAt || !Number.isFinite(new Date(String(body.startsAt)).getTime()) || new Date(String(body.startsAt)) <= new Date())) return "Choose a future launch date for the scheduled campaign.";
  if (!partial && (!Number.isInteger(Number(body.clientId)) || Number(body.clientId) < 1)) return "Choose a client for this QR code.";
  return null;
}

export function categoryError(body: Record<string, unknown>): string | null {
  const name = text(body.name, 50);
  if (!name || name.length < 2) return "Category name kam se kam 2 characters ka hona chahiye.";
  const allowedIcons = CATEGORY_ICONS.map(i => i.key) as readonly string[];
  if (body.icon !== undefined && !allowedIcons.includes(String(body.icon))) return "Choose a valid icon for this category.";
  if (body.color !== undefined && !/^#[0-9a-f]{6}$/i.test(String(body.color))) return "Choose a valid category color.";
  return null;
}

export function text(value: unknown, max = 160) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
