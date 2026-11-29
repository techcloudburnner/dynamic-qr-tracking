"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import {
  ArrowUpRight, ArrowDownRight, QrCode, ScanLine, Users, Fingerprint,
  Droplets, Coffee, Shirt, CreditCard, Shapes, TrendingUp, Sparkles, ArrowRight,
  ShoppingBag, Package, Utensils, CupSoda, Pizza, Wine, Tag, Gift, Store,
  Truck, Ticket, BookOpen, Megaphone, Smartphone, Layers
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { MEDIUM_COLORS, number, type Category, type Workspace } from "@/lib/types";

const ICON_MAP = {
  "droplets": Droplets,
  "coffee": Coffee,
  "shirt": Shirt,
  "credit-card": CreditCard,
  "shopping-bag": ShoppingBag,
  "package": Package,
  "utensils": Utensils,
  "cup-soda": CupSoda,
  "pizza": Pizza,
  "wine": Wine,
  "tag": Tag,
  "gift": Gift,
  "store": Store,
  "truck": Truck,
  "ticket": Ticket,
  "book-open": BookOpen,
  "megaphone": Megaphone,
  "smartphone": Smartphone,
  "layers": Layers,
  "sparkles": Sparkles,
  "shapes": Shapes,
} as const;

export function CategoryIconByKey({ iconKey, size = 15 }: { iconKey: string; size?: number }) {
  const Icon = ICON_MAP[iconKey as keyof typeof ICON_MAP] || Shapes;
  return <Icon size={size} strokeWidth={1.65} />;
}

export function resolveCategory(medium: string, categories?: Category[]) {
  const match = categories?.find(c => c.name.toLowerCase() === medium.toLowerCase());
  if (match) return { icon: match.icon, color: match.color };
  const fallbackIcon =
    medium === "Water bottle" ? "droplets"
    : medium === "Tea cup" ? "coffee"
    : medium === "Clothing tag" ? "shirt"
    : medium === "PVC insert" ? "credit-card"
    : medium === "Shopping bag" ? "shopping-bag"
    : medium === "Food box" ? "package"
    : medium === "Table menu" ? "utensils"
    : "shapes";
  return { icon: fallbackIcon, color: MEDIUM_COLORS[medium] || "#7c53e8" };
}

export function MediumIcon({ medium, categories, size = 15 }: { medium: string; categories?: Category[]; size?: number }) {
  const { icon } = resolveCategory(medium, categories);
  return <CategoryIconByKey iconKey={icon} size={size} />;
}

export function StatCards({ data }: { data: Workspace }) {
  const s = data.stats;
  const cards = [
    { title: "Total scans", value: s.totalScans, icon: ScanLine, color: "purple", change: `${s.growth >= 0 ? "+" : ""}${s.growth}%`, detail: "vs. previous 30 days", down: s.growth < 0 },
    { title: "Active QR codes", value: s.activeQR, icon: QrCode, color: "blue", change: `${s.totalQR} total codes`, detail: "always ready to connect", down: false },
    { title: "Total clients", value: s.totalClients, icon: Users, color: "orange", change: `${new Set(data.clients.map(c => c.city)).size} cities`, detail: "one connected workspace", down: false },
    { title: "Unique scans", value: s.uniqueScans, icon: Fingerprint, color: "teal", change: `${s.totalScans ? Math.round(s.uniqueScans / s.totalScans * 100) : 0}% of scans`, detail: "new connections made", down: false },
  ];
  return <div className="stats-grid">{cards.map((c, i) => <article className="card stat-card" key={c.title}><div className="stat-top"><span>{c.title}</span><span className={`stat-icon ${c.color}`}><c.icon size={18} strokeWidth={1.7}/></span></div><div className="stat-value">{number(c.value)}<svg className={`sparkline spark-${c.color}`} viewBox="0 0 96 36" aria-hidden="true"><path d={i === 0 ? "M2 31L12 26L23 28L34 19L45 23L56 15L67 18L78 8L86 11L94 3" : i === 1 ? "M2 31L16 31L16 24L33 24L33 19L50 19L50 13L70 13L70 6L94 6" : i === 2 ? "M2 32L17 29L29 30L40 22L53 22L65 17L75 20L85 10L94 6" : "M2 31L12 24L23 27L34 20L45 21L56 13L66 18L78 7L87 11L94 3"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div className="stat-bottom"><span className={c.down ? "trend negative" : "trend"}>{i === 0 ? c.down ? <ArrowDownRight size={12}/> : <ArrowUpRight size={12}/> : <span className="tiny-dot"/>}{c.change}</span><span>{c.detail}</span></div></article>)}</div>;
}
export function WelcomeBanner({ onExplore }: { onExplore: () => void }) {
  return <section className="welcome-banner"><div className="banner-copy"><div className="banner-eyebrow"><Sparkles size={12}/> REAL CONNECTIONS START HERE</div><h2>Small codes. <span>Big possibilities.</span></h2><p>Turn every bottle, cup, and tag into your next customer connection.</p><button onClick={onExplore}>See what’s working <ArrowRight size={14}/></button></div><div className="banner-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span><span className="art-dot"/><div className="floating-chip"><span className="chip-green"><TrendingUp size={13}/></span> Your reach is growing <ArrowUpRight size={12}/></div><div className="sticker-shadow"/><div className="hero-sticker"><QRCodeSVG value="https://localreach.in/connect" size={65} fgColor="#5e36b9" level="L" marginSize={0}/><span>SCAN. CONNECT. GROW.</span></div><div className="scan-bracket bracket-one"/><div className="scan-bracket bracket-two"/><span className="scan-tag"><span/> Dynamic by design</span></div></section>;
}
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: readonly { value?: number | string; color?: string; name?: string }[]; label?: string | number }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{new Date(String(label) + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</strong>{payload.map(p => <div key={p.name}><span style={{ background: p.color }}/>{p.name}<b>{number(Number(p.value || 0))}</b></div>)}</div>;
}
export function ScanChart({ data, range, setRange, expanded = false }: { data: Workspace; range: number; setRange: (n: number) => void; expanded?: boolean }) {
  const chartData = data.trend.slice(-range);
  const total = chartData.reduce((a, d) => a + d.scans, 0);
  return <section className={`card scan-chart ${expanded ? "expanded-chart" : ""}`}><div className="chart-heading"><div><h2>Scan overview <span className="info-dot" title="Total and unique visits to your tracking links">i</span></h2><p>A little insight into every connection.</p></div><div className="segmented">{[7, 30, 90].map(n => <button className={range === n ? "selected" : ""} onClick={() => setRange(n)} key={n}>{n} days</button>)}</div></div><div className="chart-summary"><strong>{number(total)}</strong><span>scans this period</span><div className="chart-legend"><span><i/>Total scans</span><span><i/>Unique scans</span></div></div><div className="area-chart-wrap" style={{ height: expanded ? 280 : 158 }}><ResponsiveContainer width="100%" height="100%" minWidth={0}><AreaChart data={chartData} margin={{ left: -23, right: 9, top: 8, bottom: 0 }}><defs><linearGradient id="scans-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8e66ed" stopOpacity={.22}/><stop offset="100%" stopColor="#8e66ed" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edecf2"/><XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={range > 7 ? 55 : 20} tick={{ fill: "#a09ca9", fontSize: 10 }} tickFormatter={d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} dy={9}/><YAxis axisLine={false} tickLine={false} tick={{ fill: "#a09ca9", fontSize: 10 }} tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v} tickCount={4}/><Tooltip content={<ChartTooltip/>} cursor={{ stroke: "#b69be9", strokeDasharray: "4 4" }}/><Area type="monotone" dataKey="unique" name="Unique scans" stroke="#c9b5ef" strokeWidth={1.7} strokeDasharray="4 4" fill="none" activeDot={false} animationDuration={650}/><Area type="monotone" dataKey="scans" name="Total scans" stroke="#8455e7" strokeWidth={2.4} fill="url(#scans-fill)" activeDot={{ r: 4, stroke: "white", strokeWidth: 2 }} animationDuration={650}/></AreaChart></ResponsiveContainer></div></section>;
}
export function MediumChart({ data, onMedium }: { data: Workspace; onMedium: (medium: string) => void }) {
  const media = data.media.filter(m => m.value > 0);
  const top = media[0];
  return <section className="card medium-chart"><div className="chart-heading"><div><h2>Scans by medium</h2><p>Different touchpoints. One bigger impact.</p></div><span className="chart-menu"><Shapes size={17}/></span></div><div className="medium-content"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%" minWidth={0}><PieChart><Pie data={media} dataKey="value" innerRadius="71%" outerRadius="94%" paddingAngle={4} stroke="none" cornerRadius={4} startAngle={90} endAngle={-270} animationDuration={700} onClick={entry => { if (entry.name) onMedium(entry.name); }}>{media.map(m => <Cell key={m.name} fill={resolveCategory(m.name, data.categories).color} cursor="pointer"/>)}</Pie><Tooltip formatter={value => number(Number(value))} contentStyle={{ borderRadius: 10, fontSize: 11, borderColor: "#eee" }}/></PieChart></ResponsiveContainer><div className="donut-label"><strong>{data.stats.totalScans >= 1000 ? `${(data.stats.totalScans / 1000).toFixed(1)}k` : number(data.stats.totalScans)}</strong><span>Total scans</span></div></div><div className="medium-legend">{media.slice(0, 6).map(m => <button key={m.name} onClick={() => onMedium(m.name)}><span className="legend-dot" style={{ background: resolveCategory(m.name, data.categories).color }}/><span>{m.name}</span><strong>{data.stats.totalScans ? Math.round(m.value / data.stats.totalScans * 100) : 0}%</strong></button>)}</div></div><div className="medium-insight"><TrendingUp size={16}/><span><strong>{top?.name || "Your next campaign"}{top ? " leads the way" : " starts here"}</strong><small>{top ? `${number(top.value)} scans and counting. Keep the momentum going!` : "Create a QR code to see your impact."}</small></span><ArrowUpRight size={16}/></div></section>;
}
