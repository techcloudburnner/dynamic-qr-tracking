"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { X, QrCode, ArrowRight, Link2, Check, ShieldCheck, Plus, Download, Copy, ExternalLink, Pencil, LoaderCircle, AlertTriangle, Users, CalendarDays, Barcode, Info, ClipboardPaste, Globe2, Shapes, Trash2 } from "lucide-react";
import { CATEGORY_COLORS, CATEGORY_ICONS, MEDIUMS, number, type Campaign, type Category, type Client, type Workspace } from "@/lib/types";
import { normalizeDestination, validDestination, destinationHostname } from "@/lib/validation";
import { CategoryIconByKey, resolveCategory } from "./dashboard-widgets";

export function Modal({ children, onClose, wide = false }: { children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => ref.current?.querySelector<HTMLElement>("input, button, select")?.focus(), 60);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select, textarea, a[href]');
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { clearTimeout(timer); document.body.style.overflow = ""; document.removeEventListener("keydown", key); previous?.focus(); };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`modal ${wide ? "wide-modal" : ""}`}>
        <button className="modal-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        {children}
      </div>
    </div>
  );
}

async function submit(url: string, method: string, values?: unknown) {
  const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: values ? JSON.stringify(values) : undefined });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
  return result;
}

async function readClipboard(): Promise<string> {
  try {
    if (navigator.clipboard?.readText) return (await navigator.clipboard.readText()).trim();
  } catch { /* clipboard blocked — user can paste manually */ }
  return "";
}

export function CampaignForm({ data, campaign, defaultMedium, origin, onClose, onSaved, onAddClient, onAddCategory }: { data: Workspace; campaign?: Campaign; defaultMedium?: string; origin: string; onClose: () => void; onSaved: (id: number) => Promise<void>; onAddClient: () => void; onAddCategory: () => void }) {
  const categoryOptions = data.categories.length ? data.categories.map(c => c.name) : [...MEDIUMS];
  const initialMedium = defaultMedium || campaign?.medium || categoryOptions[0] || "Water bottle";
  if (initialMedium && !categoryOptions.includes(initialMedium)) categoryOptions.push(initialMedium);

  const [form, setForm] = useState({
    name: campaign?.name || "",
    clientId: campaign?.clientId || data.clients[0]?.id || "",
    medium: initialMedium,
    destination: campaign?.destination || "",
    shortCode: campaign?.shortCode || `LR-${Math.floor(10000 + Math.random() * 90000)}`,
    status: campaign?.status || "Active",
    color: campaign?.color || "#30243e",
    startsAt: campaign?.startsAt ? new Date(new Date(campaign.startsAt).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "",
  });
  const [pending, setPending] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState(false);
  const [error, setError] = useState("");
  const update = (key: string, value: string | number) => setForm(f => ({ ...f, [key]: value }));

  useEffect(() => {
    if (defaultMedium) setForm(f => ({ ...f, medium: defaultMedium }));
  }, [defaultMedium]);

  const normalized = normalizeDestination(form.destination);
  const isValid = validDestination(normalized);
  const needsHttpsFix = form.destination.trim() !== "" && !/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(form.destination.trim()) && isValid;
  const host = isValid ? destinationHostname(normalized) : "";
  const selectedCategory = resolveCategory(form.medium, data.categories);

  async function pasteLink() {
    setPasting(true);
    const text = await readClipboard();
    setPasting(false);
    if (text) {
      update("destination", text);
      setPasted(true);
      setTimeout(() => setPasted(false), 2500);
    } else {
      document.getElementById("campaign-destination")?.focus();
    }
  }

  function blurFix() {
    if (form.destination && normalized !== form.destination && validDestination(normalized)) {
      update("destination", normalized);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setPending(true); setError("");
    try {
      const result = await submit(
        campaign ? `/api/campaigns/${campaign.id}` : "/api/campaigns",
        campaign ? "PATCH" : "POST",
        { ...form, destination: normalizeDestination(form.destination), startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null }
      );
      await onSaved(result.id);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save QR code."); }
    finally { setPending(false); }
  }

  return (
    <>
      <div className="modal-heading">
        <span className="modal-heading-icon"><QrCode size={22} /></span>
        <h2 id="modal-title">{campaign ? "Edit your QR code" : "Create a dynamic QR code"}</h2>
        <p>{campaign ? "Naya link paste karo — wahi printed QR kaam karega." : "Koi bhi link paste karo — QR turant taiyaar."}</p>
      </div>
      <form onSubmit={save}>
        <div className="generator-layout">
          <div className="generator-fields">
            <div className="form-field">
              <label htmlFor="campaign-name">Campaign name <span>*</span></label>
              <input id="campaign-name" placeholder="e.g. Summer refresh" maxLength={160} required value={form.name} onChange={e => update("name", e.target.value)} />
            </div>
            <div className="form-field">
              <div className="field-label-row">
                <label htmlFor="campaign-client">Client <span>*</span></label>
                <button type="button" className="text-button" onClick={onAddClient}><Plus size={12} />Add client</button>
              </div>
              <select id="campaign-client" required value={form.clientId} onChange={e => update("clientId", Number(e.target.value))}>
                <option value="" disabled>Select a client</option>
                {data.clients.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="two-fields">
              <div className="form-field">
                <div className="field-label-row">
                  <label htmlFor="campaign-medium">Sticker category <span>*</span></label>
                  <button type="button" className="text-button" onClick={onAddCategory}><Plus size={12} />Add category</button>
                </div>
                <div className="category-select-wrap">
                  <span className="category-select-icon" style={{ color: selectedCategory.color, background: `${selectedCategory.color}16` }}>
                    <CategoryIconByKey iconKey={selectedCategory.icon} size={15} />
                  </span>
                  <select id="campaign-medium" value={form.medium} onChange={e => update("medium", e.target.value)}>
                    {categoryOptions.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="campaign-code">Item / QR ID <span>*</span></label>
                <input id="campaign-code" required pattern="[a-zA-Z0-9_-]{3,40}" maxLength={40} value={form.shortCode} disabled={!!campaign} onChange={e => update("shortCode", e.target.value)} />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="campaign-destination">Customer link — copy-paste karo <span>*</span></label>
              <div className="link-paste-row">
                <div className="input-with-icon link-input">
                  <Link2 size={15} />
                  <input
                    id="campaign-destination"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    required
                    maxLength={2048}
                    placeholder="Link yahan paste karo — https://instagram.com/..."
                    value={form.destination}
                    onChange={e => update("destination", e.target.value)}
                    onBlur={blurFix}
                    onPaste={e => {
                      const pastedText = e.clipboardData.getData("text");
                      if (pastedText) {
                        e.preventDefault();
                        update("destination", pastedText.trim());
                      }
                    }}
                  />
                  {form.destination && (
                    <button type="button" className="link-clear" onClick={() => update("destination", "")} title="Clear link" aria-label="Clear link">
                      <X size={13} />
                    </button>
                  )}
                </div>
                <button type="button" className={`paste-button ${pasted ? "pasted" : ""}`} onClick={pasteLink} disabled={pasting} title="Clipboard se link paste karo">
                  {pasting ? <LoaderCircle className="spin" size={14} /> : pasted ? <Check size={14} /> : <ClipboardPaste size={14} />}
                  {pasted ? "Pasted!" : "Paste"}
                </button>
              </div>
              {form.destination === "" && (
                <small>Instagram, website, WhatsApp, Google review, YOS store — <b>koi bhi link</b> chalega. Copy karo, Paste dabao, ho gaya.</small>
              )}
              {form.destination !== "" && isValid && (
                <div className="link-preview ok">
                  <span className="link-domain"><Globe2 size={13} />{host}</span>
                  {needsHttpsFix && <span className="link-fix">https:// auto-added ✓</span>}
                  <a href={normalized} target="_blank" rel="noreferrer" className="link-test">Test link <ExternalLink size={12} /></a>
                </div>
              )}
              {form.destination !== "" && !isValid && (
                <div className="link-preview bad">
                  <AlertTriangle size={13} />
                  <span>Sahi link paste karo — jaise <b>instagram.com/your-shop</b> ya <b>https://...</b></span>
                </div>
              )}
            </div>

            <div className="form-field">
              <label>Campaign status</label>
              <div className="status-picker">
                {["Active", "Paused", "Scheduled"].map(s => (
                  <button key={s} type="button" className={form.status === s ? "picked" : ""} onClick={() => update("status", s)}>
                    <span className={`status-dot ${s.toLowerCase()}`} />{s}{form.status === s && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>
            {form.status === "Scheduled" && (
              <div className="form-field">
                <label htmlFor="campaign-start"><CalendarDays size={13} />Launch date &amp; time</label>
                <input id="campaign-start" required type="datetime-local" min={new Date(Date.now() + 60000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} value={form.startsAt} onChange={e => update("startsAt", e.target.value)} />
              </div>
            )}
            <div className="form-field color-field">
              <label>QR color</label>
              <div className="color-options">
                {["#30243e", "#7247dd", "#235c4c", "#254a77", "#943e54"].map(c => (
                  <button type="button" aria-label={`Use QR color ${c}`} style={{ background: c }} key={c} className={form.color === c ? "selected-color" : ""} onClick={() => update("color", c)}>
                    {form.color === c && <Check size={14} />}
                  </button>
                ))}
                <label className="custom-color" title="Choose a custom QR color">
                  <Plus size={15} />
                  <input type="color" aria-label="Custom QR color" value={form.color} onChange={e => update("color", e.target.value)} />
                </label>
              </div>
              <small>For reliable scans, choose a dark color on white.</small>
            </div>
          </div>
          <aside className="generator-preview">
            <span className="preview-label"><span />LIVE PREVIEW</span>
            <div className="preview-sticker">
              <QRCodeSVG  value={`${process.env.NEXT_PUBLIC_APP_URL || origin}/r/${form.shortCode || "LR-NEW"}`}size={164} level="H" fgColor={form.color} marginSize={2} />
              <strong>{form.shortCode || "YOUR QR ID"}</strong>
              <small>SCAN TO DISCOVER</small>
            </div>
            <span className="preview-medium preview-medium-badge" style={{ color: selectedCategory.color }}>
              <CategoryIconByKey iconKey={selectedCategory.icon} size={13} />
              {form.medium} · Dynamic QR
            </span>
            <div className="preview-perks">
              <span><Check size={13} />Copy-paste link — QR ready</span>
              <span><Check size={13} />Link kabhi bhi badlo, QR wahi</span>
              <span><Check size={13} />Scan seedha customer page par</span>
            </div>
            <div className="preview-note"><ShieldCheck size={16} /><span>Print once. Connect endlessly.<br />Your QR code never changes.</span></div>
          </aside>
        </div>
        {error && <div className="form-error" role="alert"><AlertTriangle size={15} />{error}</div>}
        <div className="modal-footer">
          <span><ShieldCheck size={14} />Scan seedha aapke link par pahunchega</span>
          <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={pending || (!!form.destination && !isValid)}>
            {pending ? <LoaderCircle className="spin" size={16} /> : <QrCode size={16} />}
            {pending ? "Saving…" : campaign ? "Save changes" : "Create QR code"}
            {!pending && <ArrowRight size={14} />}
          </button>
        </div>
      </form>
    </>
  );
}

export function CategoryForm({ category, onClose, onSaved }: { category?: Category; onClose: () => void; onSaved: (name?: string) => Promise<void> }) {
  const [name, setName] = useState(category?.name || "");
  const [icon, setIcon] = useState(category?.icon || "package");
  const [color, setColor] = useState(category?.color || "#7c53e8");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault(); setPending(true); setError("");
    try {
      const result = await submit(
        category ? `/api/categories/${category.id}` : "/api/categories",
        category ? "PATCH" : "POST",
        { name: name.trim(), icon, color }
      );
      await onSaved(result.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save category.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!category) return;
    setPending(true); setError("");
    try {
      await submit(`/api/categories/${category.id}`, "DELETE");
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete category.");
      setPending(false);
    }
  }

  return (
    <>
      <div className="modal-heading">
        <span className="modal-heading-icon" style={{ color, background: `${color}15`, borderColor: `${color}30` }}>
          <CategoryIconByKey iconKey={icon} size={22} />
        </span>
        <h2 id="modal-title">{category ? "Edit sticker category" : "Define a new category"}</h2>
        <p>Apne customer ke liye koi bhi sticker ya product category aur uska icon set karein.</p>
      </div>
      <form onSubmit={save}>
        <div className="client-form-fields">
          <div className="form-field">
            <label htmlFor="category-name">Category name <span>*</span></label>
            <input
              id="category-name"
              required
              minLength={2}
              maxLength={50}
              placeholder="e.g. Pizza box, Carry bag, Table tent, Shoe box…"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Choose icon <span>*</span></label>
            <div className="icon-picker-grid">
              {CATEGORY_ICONS.map(item => (
                <button
                  key={item.key}
                  type="button"
                  className={`icon-choice ${icon === item.key ? "chosen-icon" : ""}`}
                  style={icon === item.key ? { borderColor: color, color, background: `${color}14` } : undefined}
                  onClick={() => setIcon(item.key)}
                >
                  <CategoryIconByKey iconKey={item.key} size={18} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-field color-field">
            <label>Category color</label>
            <div className="color-options">
              {CATEGORY_COLORS.map(c => (
                <button type="button" aria-label={`Category color ${c}`} style={{ background: c }} key={c} className={color === c ? "selected-color" : ""} onClick={() => setColor(c)}>
                  {color === c && <Check size={14} />}
                </button>
              ))}
              <label className="custom-color" title="Choose custom color">
                <Plus size={15} />
                <input type="color" aria-label="Custom category color" value={color} onChange={e => setColor(e.target.value)} />
              </label>
            </div>
          </div>

          <div className="category-live-preview">
            <span className="preview-label"><span />CARD PREVIEW</span>
            <div className="card medium-category preview-category-card">
              <span style={{ color, background: `${color}18` }}>
                <CategoryIconByKey iconKey={icon} size={23} />
              </span>
              <div>
                <strong>{name.trim() || "New category"}</strong>
                <small>{category ? `${category.campaignCount} campaigns` : "0 campaigns"}</small>
              </div>
              <Shapes size={15} />
            </div>
          </div>

          {error && <div className="form-error inline-error" role="alert"><AlertTriangle size={15} />{error}</div>}
        </div>
        <div className="modal-footer">
          {category && !category.isDefault && (
            <button type="button" className="button button-secondary danger-text" onClick={remove} disabled={pending} style={{ marginRight: "auto" }}>
              <Trash2 size={14} />Delete
            </button>
          )}
          <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={pending || name.trim().length < 2}>
            {pending ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
            {pending ? "Saving…" : category ? "Save category" : "Create category"}
          </button>
        </div>
      </form>
    </>
  );
}

export function QRDetails({ campaign: c, categories, origin, onCopy, onEdit, onLinkSaved }: { campaign: Campaign; categories?: Category[]; origin: string; onCopy: (value: string) => void; onEdit: () => void; onLinkSaved?: () => Promise<void> }) {
  const [type, setType] = useState("qr");
  const [format, setFormat] = useState("png");
  const [label, setLabel] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(c.destination);
  const [saving, setSaving] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [editError, setEditError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || origin;
const shortLink = `${baseUrl}/r/${c.shortCode}`;
  const draftNormalized = normalizeDestination(draft);
  const draftValid = validDestination(draftNormalized);
  const draftHost = draftValid ? destinationHostname(draftNormalized) : "";
  const changed = draftNormalized !== c.destination;
  const cat = resolveCategory(c.medium, categories);

  useEffect(() => { if (!editing) { setDraft(c.destination); setEditError(""); } }, [c.destination, editing]);

  async function pasteIntoDraft() {
    setPasting(true);
    const text = await readClipboard();
    setPasting(false);
    if (text) setDraft(text);
    else document.getElementById("quick-link-input")?.focus();
  }

  async function saveDraft() {
    setSaving(true); setEditError(""); setSavedMsg("");
    try {
      await submit(`/api/campaigns/${c.id}`, "PATCH", { destination: draftNormalized });
      setSavedMsg("Link update ho gaya ✓ — wahi QR, naya page.");
      setEditing(false);
      if (onLinkSaved) await onLinkSaved();
    } catch (e) { setEditError(e instanceof Error ? e.message : "Link update nahi ho paya."); }
    finally { setSaving(false); }
  }

  return (
    <>
      <div className="modal-heading">
        <span className="modal-heading-icon"><QrCode size={22} /></span>
        <h2 id="modal-title">Your next connection is ready.</h2>
        <p>{c.name} <span className="inline-divider">·</span> {c.clientName}</p>
      </div>
      <div className="qr-details-body">
        <div className="details-preview">
          <div className="segmented preview-type">
            <button className={type === "qr" ? "selected" : ""} onClick={() => setType("qr")}><QrCode size={14} />QR code</button>
            <button className={type === "barcode" ? "selected" : ""} onClick={() => setType("barcode")}><Barcode size={15} />Code-128</button>
          </div>
          <div className={`details-code ${type === "barcode" ? "barcode-preview" : ""}`}>
            {type === "qr"
              ? <QRCodeSVG value={shortLink} size={176} level="H" fgColor={c.color} marginSize={2} />
              : <img src={`/api/campaigns/${c.id}/download?format=svg&type=barcode&preview=1&label=0`} width={350} height={110} alt={`Code-128 barcode for ${c.shortCode}`} />}
            {label && <strong>{c.shortCode}</strong>}
          </div>
          <span className={`status ${c.status.toLowerCase()}`}><i />{c.status} campaign</span>
        </div>

        <div className="detail-metrics">
          <div><strong>{number(c.totalScans)}</strong><span>Total scans</span></div>
          <div><strong>{number(c.uniqueScans)}</strong><span>Unique scans</span></div>
          <div>
            <strong className="inline-icon" style={{ justifyContent: "center", color: cat.color }}>
              <CategoryIconByKey iconKey={cat.icon} size={14} />{c.medium}
            </strong>
            <span>Sticker category</span>
          </div>
        </div>

        <label className="detail-label">Permanent tracking link (QR ke andar yahi hai)</label>
        <div className="copy-input">
          <Link2 size={15} />
          <input readOnly value={shortLink} aria-label="Permanent tracking link" />
          <button onClick={() => onCopy(shortLink)} title="Copy tracking link"><Copy size={15} /></button>
          <a href={shortLink} target="_blank" rel="noreferrer" title="Test tracking link (counts as a scan)"><ExternalLink size={15} /></a>
        </div>
        <small className="detail-hint">QR scan → turant customer link par (direct redirect, koi beech wala page nahi).</small>

        <div className="detail-destination quick-link-box">
          <div className="quick-link-head">
            <label className="detail-label" htmlFor={editing ? "quick-link-input" : undefined}>Customer link — paste &amp; update</label>
            {!editing && <button onClick={() => setEditing(true)} className="text-button"><Pencil size={13} />Update link</button>}
          </div>
          {!editing && (
            <div className="quick-link-current">
              <a href={c.destination} target="_blank" rel="noreferrer">{c.destination}</a>
              {savedMsg && <div className="quick-saved" role="status"><Check size={13} />{savedMsg}</div>}
            </div>
          )}
          {editing && (
            <div className="quick-link-editor">
              <div className="link-paste-row">
                <div className="input-with-icon link-input">
                  <Link2 size={15} />
                  <input
                    id="quick-link-input"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Naya link yahan paste karo…"
                    value={draft}
                    onChange={e => { setDraft(e.target.value); setSavedMsg(""); }}
                    onPaste={e => {
                      const t = e.clipboardData.getData("text");
                      if (t) { e.preventDefault(); setDraft(t.trim()); }
                    }}
                  />
                </div>
                <button type="button" className="paste-button paste-sm" onClick={pasteIntoDraft} disabled={pasting} title="Clipboard se paste karo">
                  {pasting ? <LoaderCircle className="spin" size={13} /> : <ClipboardPaste size={13} />}
                  Paste
                </button>
              </div>
              {draft !== "" && draftValid && (
                <div className="link-preview ok">
                  <span className="link-domain"><Globe2 size={13} />{draftHost}</span>
                  <span className="link-fix">Save karte hi QR wahi, page naya ✓</span>
                </div>
              )}
              {draft !== "" && !draftValid && (
                <div className="link-preview bad"><AlertTriangle size={13} /><span>Sahi link paste karo — https:// apne aap jud jayega.</span></div>
              )}
              {editError && <div className="form-error inline-error" role="alert">{editError}</div>}
              <div className="quick-link-actions">
                <button className="button button-secondary button-sm" onClick={() => { setEditing(false); setDraft(c.destination); setEditError(""); }} disabled={saving}>Cancel</button>
                <button className="button button-primary button-sm" onClick={saveDraft} disabled={saving || !draftValid || !changed}>
                  {saving ? <LoaderCircle className="spin" size={14} /> : <Check size={14} />}
                  {saving ? "Updating…" : "Save new link"}
                </button>
              </div>
              <button onClick={onEdit} className="text-button quick-full-edit"><Pencil size={12} />Poora form kholo (name, client, status…)</button>
            </div>
          )}
        </div>

        <div className="details-download">
          <div>
            <label className="checkbox-label"><input type="checkbox" checked={label} onChange={e => setLabel(e.target.checked)} />Include item ID label</label>
            <small>PNG: 1200 px, 300 DPI · SVG: infinitely scalable</small>
          </div>
          <div>
            <select value={format} onChange={e => setFormat(e.target.value)} aria-label="Download format">
              <option value="png">PNG</option>
              <option value="svg">SVG</option>
            </select>
            <a className="button button-primary" href={`/api/campaigns/${c.id}/download?format=${format}&type=${type}&label=${label ? "1" : "0"}`} download>
              <Download size={15} />Download {type === "qr" ? "QR" : "barcode"}
            </a>
          </div>
        </div>
        <div className="details-footnote"><Info size={14} />Naya link paste + Save — printed sticker dobara print karne ki zaroorat nahi.</div>
      </div>
    </>
  );
}

export function ClientForm({ client, onClose, onSaved }: { client?: Client; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ name: client?.name || "", contactName: client?.contactName || "", email: client?.email || "", phone: client?.phone || "", city: client?.city || "Indore" });
  const [error, setError] = useState(""); const [pending, setPending] = useState(false);
  const change = (key: string, value: string) => setForm(v => ({ ...v, [key]: value }));
  async function save(e: React.FormEvent) { e.preventDefault(); setPending(true); setError(""); try { await submit(client ? `/api/clients/${client.id}` : "/api/clients", client ? "PATCH" : "POST", form); await onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Unable to save client."); } finally { setPending(false); } }
  return (
    <>
      <div className="modal-heading">
        <span className="modal-heading-icon"><Users size={22} /></span>
        <h2 id="modal-title">{client ? "Edit client details" : "A new client. A new connection."}</h2>
        <p>Keep every business and their campaigns in one place.</p>
      </div>
      <form onSubmit={save}>
        <div className="client-form-fields">
          <div className="form-field"><label htmlFor="client-name">Business name <span>*</span></label><input id="client-name" required value={form.name} maxLength={160} placeholder="e.g. Dewas Boutique" onChange={e => change("name", e.target.value)} /></div>
          <div className="form-field"><label htmlFor="client-owner">Contact person</label><input id="client-owner" value={form.contactName} maxLength={120} placeholder="e.g. Priya Verma" onChange={e => change("contactName", e.target.value)} /></div>
          <div className="two-fields">
            <div className="form-field"><label htmlFor="client-phone">Phone number</label><input type="tel" id="client-phone" value={form.phone} maxLength={30} placeholder="+91 98765 43210" onChange={e => change("phone", e.target.value)} /></div>
            <div className="form-field"><label htmlFor="client-city">City</label><input id="client-city" value={form.city} maxLength={80} placeholder="Indore" onChange={e => change("city", e.target.value)} /></div>
          </div>
          <div className="form-field"><label htmlFor="client-email">Email address</label><input type="email" id="client-email" value={form.email} maxLength={180} placeholder="hello@business.com" onChange={e => change("email", e.target.value)} /></div>
          <div className="info-panel"><ShieldCheck size={18} /><p>Every client gets a private, read-only live report. Share it so they can see their impact, too.</p></div>
          {error && <div className="form-error" role="alert">{error}</div>}
        </div>
        <div className="modal-footer">
          <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
          <button className="button button-primary" disabled={pending}>{pending ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{pending ? "Saving…" : client ? "Save client" : "Add client"}</button>
        </div>
      </form>
    </>
  );
}

export function DeleteDialog({ campaign, onClose, onDeleted }: { campaign: Campaign; onClose: () => void; onDeleted: () => Promise<void> }) {
  const [pending, setPending] = useState(false); const [error, setError] = useState("");
  return (
    <>
      <div className="modal-heading">
        <span className="modal-heading-icon danger-icon"><AlertTriangle size={23} /></span>
        <h2 id="modal-title">Delete this QR code?</h2>
        <p><strong>{campaign.name}</strong> and its scan history will be permanently deleted. Printed stickers with this code will no longer redirect.</p>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-footer">
        <button className="button button-secondary" onClick={onClose}>Keep QR code</button>
        <button
          className="button button-danger"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            try { await submit(`/api/campaigns/${campaign.id}`, "DELETE"); await onDeleted(); }
            catch (e) { setError(e instanceof Error ? e.message : "Could not delete code."); setPending(false); }
          }}
        >
          {pending ? <LoaderCircle className="spin" size={15} /> : <AlertTriangle size={15} />}Delete permanently
        </button>
      </div>
    </>
  );
}
