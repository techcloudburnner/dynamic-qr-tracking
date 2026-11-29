"use client";
import { useMemo, useState } from "react";
import { Search, Plus, ArrowUpRight, ArrowRight, QrCode, MapPin, Phone, Pencil, Share2, Link2, Smartphone, Monitor, ScanLine, Radio, ChevronDown, ShieldCheck, Bell, Check, LoaderCircle, BookOpen, Sparkles, Users } from "lucide-react";
import { type Workspace, type Campaign, type Client, type Category, number, initials } from "@/lib/types";
import { MediumIcon, CategoryIconByKey, resolveCategory } from "./dashboard-widgets";

export function ClientsView({ data, origin, onCreate, onEdit, onView, onCopy }: { data: Workspace; origin: string; onCreate: () => void; onEdit: (c: Client) => void; onView: (id: number) => void; onCopy: (v: string) => void }) {
  const [query, setQuery] = useState(""); const [city, setCity] = useState("All cities");
  const rows = data.clients.filter(c => `${c.name} ${c.contactName} ${c.city}`.toLowerCase().includes(query.toLowerCase()) && (city === "All cities" || c.city === city));
  return <div className="view-stack"><div className="directory-summary"><span className="directory-icon"><Users size={21}/></span><div><strong>{data.clients.length} businesses. Countless possibilities.</strong><p>Your clients’ offline connections, all under one roof.</p></div><button className="button button-secondary" onClick={onCreate}><Plus size={15}/>Add a client</button></div><div className="view-toolbar"><div className="view-tabs"><button className="active">All clients <span>{data.clients.length}</span></button></div><div className="toolbar-right"><label className="search-field"><Search size={15}/><input placeholder="Find a client…" aria-label="Find a client" value={query} onChange={e => setQuery(e.target.value)}/></label><select className="standalone-select" value={city} onChange={e => setCity(e.target.value)} aria-label="Filter clients by city"><option>All cities</option>{Array.from(new Set(data.clients.map(c => c.city))).map(c => <option key={c}>{c}</option>)}</select></div></div><div className="client-grid">{rows.map(c => <article className="card client-card" key={c.id}><div className="client-card-top"><span className="client-large-avatar" style={{ background: `${c.color}17`, color: c.color }}>{initials(c.name)}</span><button className="icon-button" title={`Edit ${c.name}`} onClick={() => onEdit(c)}><Pencil size={15}/></button></div><h2>{c.name}</h2><p className="client-person">{c.contactName || "Your next connection"}</p><div className="client-contact"><span><MapPin size={13}/>{c.city || "Not specified"}</span>{c.phone && <a href={`tel:${c.phone.replace(/[^+0-9]/g, "")}`}><Phone size={13}/>{c.phone}</a>}</div><div className="client-card-stats"><div><strong>{number(c.qrCount)}</strong><span>QR codes</span></div><div><strong>{number(c.totalScans)}</strong><span>Total scans</span></div><button title="View client campaigns" onClick={() => onView(c.id)}><ArrowUpRight size={21}/></button></div><div className="client-card-footer"><button className="text-button" onClick={() => onView(c.id)}>View campaigns <ArrowRight size={13}/></button><button className="share-report-button" onClick={() => onCopy(`${origin}/share/${c.shareToken}`)} title="Copy read-only live report link"><Share2 size={13}/>Share report</button></div></article>)}</div>{!rows.length && <div className="card empty-state"><Users size={30}/><h3>No clients found</h3><p>Try a different name or city.</p><button className="button button-secondary" onClick={() => { setQuery(""); setCity("All cities"); }}>Clear filters</button></div>}</div>;
}

export function CampaignsView({ data, onDetails, onEdit, onCreate, onAddCategory, onEditCategory }: { data: Workspace; onDetails: (c: Campaign) => void; onEdit: (c: Campaign) => void; onCreate: () => void; onAddCategory: () => void; onEditCategory: (cat: Category) => void }) {
  const [query, setQuery] = useState(""); const [medium, setMedium] = useState("All media"); const [status, setStatus] = useState("All statuses");
  const rows = data.campaigns.filter(c => `${c.name} ${c.clientName} ${c.medium}`.toLowerCase().includes(query.toLowerCase()) && (medium === "All media" || c.medium === medium) && (status === "All statuses" || c.status === status));

  return (
    <div className="view-stack">
      <div className="categories-section-head">
        <div>
          <h2>Sticker &amp; customer categories <span className="count-pill">{data.categories.length}</span></h2>
          <p>Apne customer ke hisaab se jitni chahein categories aur icons define karein.</p>
        </div>
      </div>
      <div className="medium-category-grid">
        {data.categories.map(cat => (
          <div key={cat.id} className={`card medium-category ${medium === cat.name ? "selected-category" : ""}`}>
            <button
              className="medium-category-main"
              onClick={() => setMedium(medium === cat.name ? "All media" : cat.name)}
              title={`Filter by ${cat.name}`}
            >
              <span className="medium-cat-icon" style={{ color: cat.color, background: `${cat.color}16` }}>
                <CategoryIconByKey iconKey={cat.icon} size={22} />
              </span>
              <div>
                <strong>{cat.name}</strong>
                <small>{cat.campaignCount} {cat.campaignCount === 1 ? "campaign" : "campaigns"}</small>
              </div>
              <ArrowUpRight size={16} className="medium-cat-arrow" />
            </button>
            <button
              className="medium-cat-edit"
              onClick={e => { e.stopPropagation(); onEditCategory(cat); }}
              title={`Edit ${cat.name} icon & color`}
              aria-label={`Edit category ${cat.name}`}
            >
              <Pencil size={12} />
            </button>
          </div>
        ))}
        <button className="medium-category add-category-tile" onClick={onAddCategory}>
          <span className="add-cat-plus"><Plus size={19} /></span>
          <div>
            <strong>Add category</strong>
            <small>Custom icon &amp; color</small>
          </div>
        </button>
      </div>

      <div className="view-toolbar">
        <h2>{medium === "All media" ? "All campaigns" : `${medium} campaigns`} <span className="count-pill">{rows.length}</span></h2>
        <div className="toolbar-right">
          {medium !== "All media" && (
            <button className="text-button" onClick={() => setMedium("All media")}>Show all</button>
          )}
          <label className="search-field"><Search size={15}/><input placeholder="Search campaigns…" aria-label="Search campaigns" value={query} onChange={e => setQuery(e.target.value)}/></label>
          <select className="standalone-select" value={status} onChange={e => setStatus(e.target.value)} aria-label="Campaign status"><option>All statuses</option><option>Active</option><option>Paused</option><option>Scheduled</option></select>
        </div>
      </div>

      <div className="campaign-grid">
        {rows.map(c => {
          const cat = resolveCategory(c.medium, data.categories);
          return (
            <article className="card campaign-card" key={c.id}>
              <div className="campaign-card-top">
                <span className="campaign-medium-icon" style={{ color: cat.color, background: `${cat.color}14` }}>
                  <MediumIcon medium={c.medium} categories={data.categories} size={23} />
                </span>
                <span className={`status ${c.status.toLowerCase()}`}><i />{c.status}</span>
                <button className="icon-button" title="Edit campaign" onClick={() => onEdit(c)}><Pencil size={14} /></button>
              </div>
              <button className="campaign-title-button" onClick={() => onDetails(c)}>
                <h2>{c.name}</h2>
                <p>{c.clientName} · {c.medium}</p>
              </button>
              <div className="campaign-url"><Link2 size={13} /><span>{c.destination.replace(/^https?:\/\//, "")}</span></div>
              <div className="campaign-card-metrics">
                <div><strong>{number(c.totalScans)}</strong><span>Total scans</span></div>
                <div><strong>{number(c.uniqueScans)}</strong><span>Unique scans</span></div>
                <svg width="72" height="35" viewBox="0 0 72 35"><path d="M1 31L10 26L19 28L28 19L37 22L46 13L55 17L64 7L71 3" fill="none" stroke={cat.color} strokeWidth="2" /></svg>
              </div>
              <div className="campaign-card-footer">
                <span><QrCode size={14} />{c.shortCode}</span>
                <button className="text-button" onClick={() => onDetails(c)}>Manage campaign <ArrowRight size={13} /></button>
              </div>
            </article>
          );
        })}
        <button className="new-campaign-card" onClick={onCreate}><span><Plus size={25} /></span><strong>Make your next connection</strong><small>Create a dynamic QR campaign</small></button>
      </div>
      {!rows.length && <div className="empty-state"><Search size={25} /><h3>No matching campaigns</h3><button className="text-button" onClick={() => { setQuery(""); setMedium("All media"); setStatus("All statuses"); }}>Clear filters</button></div>}
    </div>
  );
}

export function AnalyticsDetails({ data, onDetails }: { data: Workspace; onDetails: (c: Campaign) => void }) {
  const top = useMemo(() => [...data.campaigns].sort((a, b) => b.totalScans - a.totalScans).slice(0, 5), [data.campaigns]);
  return <><div className="analytics-breakdown"><section className="card breakdown-card"><div className="section-title"><h2>Connections by device</h2><Smartphone size={17}/></div><p className="section-subtitle">Meet your audience where they are.</p>{data.devices.map((d, i) => <div className="breakdown-row" key={d.name}><div><span>{d.name === "Desktop" ? <Monitor size={15}/> : <Smartphone size={15}/>}{d.name}</span><strong>{number(d.value)} <small>{data.stats.totalScans ? Math.round(d.value / data.stats.totalScans * 100) : 0}%</small></strong></div><div className="progress-track"><span style={{ width: `${data.stats.totalScans ? d.value / data.stats.totalScans * 100 : 0}%`, background: ["#8e66df", "#baa0ec", "#dfd1f4"][i % 3] }}/></div></div>)}</section><section className="card breakdown-card"><div className="section-title"><h2>Where you’re connecting</h2><MapPin size={17}/></div><p className="section-subtitle">Local campaigns. A growing footprint.</p>{data.cities.map((c, i) => <div className="breakdown-row" key={c.name}><div><span><i className="city-rank">{i + 1}</i>{c.name}</span><strong>{number(c.value)} <small>{data.stats.totalScans ? Math.round(c.value / data.stats.totalScans * 100) : 0}%</small></strong></div><div className="progress-track"><span style={{ width: `${data.stats.totalScans ? c.value / data.stats.totalScans * 100 : 0}%`, background: ["#55b5a2", "#8bd0c2", "#bce7dc"][i % 3] }}/></div></div>)}</section></div><section className="card top-campaigns"><div className="table-section-title"><div><h2>Your standout campaigns <Sparkles size={16}/></h2><p>Little touchpoints making the biggest difference.</p></div></div><div className="table-scroll"><table><thead><tr><th>Rank</th><th>Campaign</th><th>Client</th><th>Category</th><th>Total scans</th><th>Unique scans</th><th/></tr></thead><tbody>{top.map((c, i) => { const cat = resolveCategory(c.medium, data.categories); return <tr key={c.id}><td><span className={`rank-badge rank-${i}`}>{String(i + 1).padStart(2, "0")}</span></td><td><button className="plain-link" onClick={() => onDetails(c)}><strong>{c.name}</strong><small>{c.shortCode}</small></button></td><td>{c.clientName}</td><td><span className="medium-badge" style={{ color: cat.color }}><MediumIcon medium={c.medium} categories={data.categories}/>{c.medium}</span></td><td><strong>{number(c.totalScans)}</strong></td><td>{number(c.uniqueScans)}</td><td><button className="icon-button" title="View campaign" onClick={() => onDetails(c)}><ArrowUpRight size={17}/></button></td></tr>; })}</tbody></table></div></section></>;
}
export function ActivityView({ data }: { data: Workspace }) {
  const [query, setQuery] = useState(""); const [device, setDevice] = useState("All devices");
  const rows = data.activity.filter(a => `${a.name} ${a.clientName} ${a.city}`.toLowerCase().includes(query.toLowerCase()) && (device === "All devices" || a.device === device));
  return <div className="view-stack"><div className="activity-banner"><span className="activity-radio"><Radio size={25}/></span><div><h2>Every connection, as it happens.</h2><p><strong>{number(data.stats.todayScans)} scans today.</strong> New scans appear here automatically.</p></div><span className="live-pill"><i/>Live feed</span></div><section className="card"><div className="table-section-title"><div><h2>Recent scan activity</h2><p>The latest 40 scans across your workspace.</p></div><div className="toolbar-right"><label className="search-field"><Search size={15}/><input aria-label="Search scan activity" placeholder="Search activity…" value={query} onChange={e => setQuery(e.target.value)}/></label><select className="standalone-select" value={device} onChange={e => setDevice(e.target.value)} aria-label="Filter by device"><option>All devices</option><option>Android</option><option>iOS</option><option>Desktop</option></select></div></div><div className="table-scroll"><table className="activity-table"><thead><tr><th>Campaign</th><th>Client</th><th>Device</th><th>Location</th><th>Scanned at</th><th>Event</th></tr></thead><tbody>{rows.map(a => <tr key={a.id}><td><span className="activity-campaign"><span><ScanLine size={17}/></span><span><strong>{a.name}</strong><small>{a.shortCode}</small></span></span></td><td>{a.clientName}</td><td><span className="inline-icon">{a.device === "Desktop" ? <Monitor size={14}/> : <Smartphone size={14}/>}{a.device}</span></td><td><span className="inline-icon"><MapPin size={13}/>{a.city}</span></td><td>{new Date(a.scannedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true })}</td><td><span className="event-label"><i/>QR scan</span></td></tr>)}</tbody></table>{!rows.length && <div className="empty-state"><Radio size={28}/><h3>Waiting for a connection</h3><p>Scan one of your QR codes to see it here.</p></div>}</div><div className="activity-table-note"><ShieldCheck size={14}/>Privacy-first tracking. IP addresses are hashed, never stored.</div></section></div>;
}
export function SettingsView({ data, origin, onSaved }: { data: Workspace; origin: string; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState(data.settings); const [pending, setPending] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function save(e: React.FormEvent) { e.preventDefault(); setPending(true); setError(""); setMessage(""); try { const response = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); await onSaved(); setMessage("Workspace settings saved. You're all set."); } catch (e) { setError(e instanceof Error ? e.message : "Unable to save changes."); } finally { setPending(false); } }
  return <form className="settings-layout" onSubmit={save}><section className="card settings-card"><div className="settings-section-heading"><span><Users size={21}/></span><div><h2>Your workspace</h2><p>A few details to make this space yours.</p></div></div><div className="form-field"><label htmlFor="workspace-name">Workspace name</label><input id="workspace-name" required maxLength={120} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></div><div className="two-fields"><div className="form-field"><label htmlFor="workspace-owner">Your name</label><input id="workspace-owner" required maxLength={120} value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })}/></div><div className="form-field"><label htmlFor="workspace-email">Email address</label><input id="workspace-email" required type="email" maxLength={180} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div></div><div className="form-field"><label>Tracking domain</label><div className="input-with-icon read-only"><Link2 size={15}/><input aria-label="Tracking domain" readOnly value={`${origin}/r/`}/><ShieldCheck size={16}/></div><small>All permanent QR tracking links use your application’s domain.</small></div><hr/><div className="notification-setting"><span className="settings-bell"><Bell size={19}/></span><div><strong>In-app scan notifications</strong><p>Show recent connections in your notification feed.</p></div><button type="button" className={`toggle ${form.notifications ? "on" : ""}`} role="switch" aria-checked={form.notifications} aria-label="Enable scan notifications" onClick={() => setForm({ ...form, notifications: !form.notifications })}><span/></button></div>{error && <div className="form-error" role="alert">{error}</div>}{message && <div className="success-message" role="status"><Check size={15}/>{message}</div>}<div className="settings-save"><button type="submit" className="button button-primary" disabled={pending}>{pending ? <LoaderCircle className="spin" size={15}/> : <Check size={15}/ >}{pending ? "Saving…" : "Save changes"}</button></div></section><aside className="card settings-aside"><span className="settings-aside-icon"><ShieldCheck size={26}/></span><h2>Built for real connections.<br/>Designed with care.</h2><p>Your campaigns and scan history are saved securely in your workspace database.</p><ul><li><Check size={14}/>Permanent, editable tracking links</li><li><Check size={14}/>Privacy-first visitor identification</li><li><Check size={14}/>Read-only reports for clients</li><li><Check size={14}/>Print-ready, high-resolution exports</li></ul><div className="settings-brand">LocalReach <span>by Custom Logic Innovation</span></div></aside></form>;
}
const faqs = [
  ["How does a dynamic QR code work?", "Your QR code contains a permanent LocalReach tracking link, not the destination itself. When someone scans it, we record the visit and redirect them to your current destination. You can change that destination at any time without reprinting your stickers."],
  ["Can I change a link after my stickers are printed?", "Absolutely. Open any QR code, click Edit next to Current destination, paste the new URL, and save. The same printed code will immediately point to the new destination. Keep your application and tracking domain available for printed codes to work."],
  ["What counts as a scan and a unique scan?", "A total scan is a visit to an active tracking link. Unique scans estimate distinct visitors using a one-way hash of IP and device information. Shared networks, changing IPs and devices can affect this estimate. Known bots and HEAD requests aren't counted; testing a tracking link in a browser does count."],
  ["How do I download QR codes for sticker printing?", "Open a QR code and select PNG for a 1200-pixel, 300-DPI image, or SVG for a resolution-independent vector file. You can also export a Code-128 barcode containing the same tracking link. Choose whether to include the item ID label, and always test a sample before a large print run."],
  ["Can my clients see their campaign performance?", "Yes. Go to Clients and click Share report on a client card. This copies their private, read-only live report link. Send it on WhatsApp or email—your client can watch campaign scan counts update every five seconds without being able to edit anything. Anyone with this link can view the report, so share it thoughtfully."],
  ["What happens when a QR code is paused or scheduled?", "Paused campaigns show a friendly pause message and do not record scans or redirect. A scheduled campaign becomes available at its chosen launch date and time. Reactivate a paused QR code anytime from its row actions. Deleting a code permanently removes its scan history and stops its link."],
  ["How accurate are location and device details?", "Device type is inferred from browser information. Approximate city information is recorded only when your hosting provider supplies trusted geolocation headers; otherwise, the city is marked Unknown. Raw IP addresses are never saved."],
];
export function HelpView({ onCreate }: { onCreate: () => void }) {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="help-layout"><section className="help-hero"><span><BookOpen size={27}/></span><div className="banner-eyebrow">A LITTLE GUIDANCE GOES A LONG WAY</div><h2>Let’s make your next connection.</h2><p>From your first QR code to your thousandth scan, you’re in the right place.</p><button className="button button-primary" onClick={onCreate}><Plus size={15}/>Create a QR code<ArrowRight size={14}/></button></section><div className="help-steps">{[{ icon: Users, title: "01. Bring your clients", text: "Add each business and keep their campaigns organized." }, { icon: QrCode, title: "02. Create a connection", text: "Choose a medium, add a destination, and print your code." }, { icon: ScanLine, title: "03. Watch your reach grow", text: "Track scans, discover insights, and share live reports." }].map(s => <article className="card" key={s.title}><s.icon size={24}/><h3>{s.title}</h3><p>{s.text}</p></article>)}</div><section className="card faq-card"><div className="section-title"><h2>A few things you might be wondering</h2><Sparkles size={18}/></div>{faqs.map(([q, a], i) => <div className={`faq-item ${open === i ? "faq-open" : ""}`} key={q}><button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{q}<ChevronDown size={17}/></button>{open === i && <p>{a}</p>}</div>)}</section></div>;
}
