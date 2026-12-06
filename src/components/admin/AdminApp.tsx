"use client";
import { useCallback, useEffect, useState } from "react";
import type { Application, Collection, Content, VolunteerCard } from "@/lib/types";

type Field = { k: string; label: string; type?: "ta" | "url" | "select"; opts?: [string, string][]; req?: boolean };
const SPECS: Record<Collection, { fields: Field[]; photo: "req" | "opt"; many?: boolean }> = {
  press: {
    fields: [
      { k: "kind", label: "Type", type: "select", opts: [["video", "YouTube / news video link"], ["clip", "Newspaper clipping (photo)"]] },
      { k: "title", label: "Title", req: true },
      { k: "outlet", label: "Newspaper / channel" },
      { k: "date", label: "Date (e.g. 12 Nov 2026)" },
      { k: "url", label: "Link (video or article URL)", type: "url" },
    ],
    photo: "opt",
  },
  slides: { fields: [{ k: "caption", label: "Caption (optional)" }], photo: "req" },
  gallery: { fields: [{ k: "caption", label: "Caption (optional, e.g. programme and place)" }], photo: "req", many: true },
  timeline: {
    fields: [
      { k: "year", label: "Year or date (e.g. 1998 or Aug 2024)", req: true },
      { k: "title", label: "Event title (e.g. Started True Kind Foundation)", req: true },
      { k: "text", label: "Short story", type: "ta" },
    ],
    photo: "opt",
  },
};
const media = (k: string) => `/api/media/${k}`;
const fmt = (ts: number) => new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

async function api<T = Content>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) {
    location.reload();
    throw new Error("Please log in again.");
  }
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j as T;
}

/** Shrinks big photos in the browser (max 2000 px, JPEG) before upload, then stores them. */
async function upload(file: File): Promise<string> {
  let blob: Blob = file;
  if (file.size > 600_000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
    try {
      const bmp = await createImageBitmap(file);
      const sc = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * sc);
      cv.height = Math.round(bmp.height * sc);
      cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
      blob = await new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("Could not read photo."))), "image/jpeg", 0.85));
    } catch {
      blob = file;
    }
  }
  const fd = new FormData();
  fd.append("file", blob, "photo");
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Upload failed.");
  return j.key as string;
}

export default function AdminApp({ initial, texts }: { initial: Content; texts: [string, string, string][] }) {
  const [c, setC] = useState(initial);
  const [tab, setTab] = useState("apps");
  const [toastMsg, setToastMsg] = useState("");
  const [apps, setApps] = useState<{ apps: Application[]; cards: VolunteerCard[] }>({ apps: [], cards: [] });

  const toast = useCallback((t: string) => {
    setToastMsg(t);
    setTimeout(() => setToastMsg(""), 2800);
  }, []);
  const loadApps = useCallback(() => api<typeof apps>("/api/admin/applications").then(setApps).catch((e) => toast(e.message)), [toast]);
  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const newCount = apps.apps.filter((a) => a.status === "new").length;
  const TABS: [string, string][] = [
    ["apps", "Team applications"],
    ["txt", "Website text"],
    ["press", "Press"],
    ["slides", "Home slider"],
    ["gallery", "Gallery"],
    ["timeline", "Journey"],
    ["set", "Site details"],
  ];

  return (
    <div className="adm">
      <div className="adm-top">
        <div className="w">
          <h1><span className="logo" style={{ width: 36, height: 36, fontSize: 13 }}>DP</span> Website admin</h1>
          <div className="acts">
            <a className="btn sm ghost" href="/" target="_blank">View website ↗</a>
            <button className="btn sm" type="button" onClick={() => api("/api/auth/logout", "POST").finally(() => location.reload())}>Log out</button>
          </div>
        </div>
      </div>
      <div className="w" style={{ paddingBottom: 60 }}>
        <div className="tabs" role="tablist">
          {TABS.map(([k, l]) => (
            <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>
              {l}
              {k === "apps" && newCount > 0 && <span className="cnt">{newCount}</span>}
            </button>
          ))}
        </div>
        {tab === "apps" && <Apps data={apps} setData={setApps} reload={loadApps} toast={toast} />}
        {tab === "txt" && <Texts c={c} setC={setC} texts={texts} toast={toast} />}
        {(["press", "slides", "gallery", "timeline"] as Collection[]).includes(tab as Collection) && <Items coll={tab as Collection} c={c} setC={setC} toast={toast} />}
        {tab === "set" && <SiteSettings c={c} setC={setC} toast={toast} />}
      </div>
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  );
}

type Toast = (t: string) => void;

/* ---------- tap-twice-to-confirm button ---------- */
function Sure({ label, onYes, cls = "btn sm red" }: { label: string; onYes: () => void; cls?: string }) {
  const [arm, setArm] = useState(false);
  useEffect(() => {
    if (!arm) return;
    const t = setTimeout(() => setArm(false), 3500);
    return () => clearTimeout(t);
  }, [arm]);
  return (
    <button className={cls} type="button" onClick={() => (arm ? (setArm(false), onYes()) : setArm(true))}>
      {arm ? "Tap again to confirm" : label}
    </button>
  );
}

/* ---------- applications ---------- */
function Apps({ data, setData, reload, toast }: { data: { apps: Application[]; cards: VolunteerCard[] }; setData: (d: typeof data) => void; reload: () => void; toast: Toast }) {
  const [q, setQ] = useState("");
  const act = (id: string, action: string, ok: string) =>
    api<typeof data>(`/api/admin/applications/${id}`, "PATCH", { action }).then((d) => (setData(d), toast(ok))).catch((e) => toast(e.message));
  const list = data.apps.filter((a) => !q || JSON.stringify(a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="box">
      <h2>Team applications ({data.apps.length})</h2>
      <p className="hint">People who filled in “Join with Me” or asked the chat assistant for a call back. Issue a volunteer card to approved people: they open it at /card with the card number and their phone.</p>
      <div className="filter">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, place…" aria-label="Search applications" />
        <button className="btn sm dark" type="button" onClick={reload}>Refresh</button>
      </div>
      {!list.length && <div className="empty">No applications yet.</div>}
      {list.map((a) => {
        const card = data.cards.find((x) => x.id === a.id);
        return (
          <div className="row" key={a.id}>
            <div className="l">
              <div>
                <b>
                  {a.name} · {a.role}
                  {a.status === "done" && <span className="pill ok">Contacted</span>}
                  {card && <span className="pill card">Card {card.no}</span>}
                </b>
                <small>{[a.phone, a.email, a.place, fmt(a.ts)].filter(Boolean).join(" · ")}</small>
                {a.why && <small>{a.why}</small>}
              </div>
            </div>
            <div className="r">
              <a className="btn sm dark" href={`tel:${a.phone}`}>Call</a>
              <a className="btn sm" style={{ ["--c" as string]: "#25d366", ["--t" as string]: "#fff" }} href={`https://wa.me/${a.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              {card ? (
                <Sure label="Revoke card" cls="btn sm ghost" onYes={() => act(a.id, "revoke", "Card revoked")} />
              ) : (
                <button className="btn sm" type="button" onClick={() => act(a.id, "card", "Volunteer card issued")}>Issue card</button>
              )}
              <button className="btn sm ghost" type="button" onClick={() => act(a.id, a.status === "done" ? "new" : "done", "Updated")}>
                {a.status === "done" ? "Mark new" : "Mark contacted"}
              </button>
              <Sure label="Remove" onYes={() => act(a.id, "hide", "Removed")} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- website text ---------- */
function Texts({ c, setC, texts, toast }: { c: Content; setC: (c: Content) => void; texts: [string, string, string][]; toast: Toast }) {
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      setC(await api("/api/admin/content", "PUT", { texts: Object.fromEntries(new FormData(e.currentTarget)) }));
      toast("Saved. The website is updated.");
    } catch (x) {
      toast((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="box grid" onSubmit={save} key={JSON.stringify(c.texts)}>
      <h2>Website text</h2>
      <p className="hint">Edit any heading or line of text on the website. Leave a box as it is to keep the original wording.</p>
      <div className="g2">
        {texts.map(([k, label, def]) => (
          <label className="f" key={k}>
            {label}
            {def.length > 60 ? <textarea name={k} rows={3} defaultValue={c.texts[k] || def} /> : <input name={k} defaultValue={c.texts[k] || def} />}
          </label>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn dark" type="submit" disabled={busy}>{busy ? "Saving…" : "Save all text"}</button>
        <Sure label="Reset to original" cls="btn ghost" onYes={() => api("/api/admin/content", "PUT", { texts: {} }).then((x) => (setC(x), toast("Reset to original")))} />
      </div>
    </form>
  );
}

/* ---------- press / slider / gallery / journey ---------- */
function ItemForm({ coll, item, onDone, toast, max }: { coll: Collection; item?: Record<string, unknown>; onDone: (c: Content) => void; toast: Toast; max?: number }) {
  const spec = SPECS[coll];
  const [busy, setBusy] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const fd = new FormData(f);
    const files = (fd.getAll("file") as File[]).filter((x) => x.size).slice(0, max ?? 50);
    const data: Record<string, unknown> = {};
    spec.fields.forEach((x) => (data[x.k] = fd.get(x.k)));
    if (!item && spec.photo === "req" && !files.length) return toast("Choose a photo.");
    try {
      let c: Content | null = null;
      if (item) {
        setBusy("Saving…");
        if (files[0]) data.asset = await upload(files[0]);
        c = await api(`/api/admin/items/${coll}/${item.id}`, "PATCH", data);
      } else if (files.length > 1) {
        for (let i = 0; i < files.length; i++) {
          setBusy(`Uploading ${i + 1}/${files.length}…`);
          c = await api(`/api/admin/items/${coll}`, "POST", { ...data, asset: await upload(files[i]) });
        }
      } else {
        setBusy(files.length ? "Uploading…" : "Saving…");
        if (files[0]) data.asset = await upload(files[0]);
        c = await api(`/api/admin/items/${coll}`, "POST", data);
      }
      if (c) onDone(c);
      toast(item ? "Saved" : "Added");
      if (!item) f.reset();
    } catch (x) {
      toast((x as Error).message);
    } finally {
      setBusy("");
    }
  };
  return (
    <form className="grid" onSubmit={submit}>
      <div className="g2">
        {spec.fields.map((x) => (
          <label className="f" key={x.k} style={x.type === "ta" ? { gridColumn: "1/-1" } : undefined}>
            {x.label}
            {x.type === "select" ? (
              <select name={x.k} defaultValue={String(item?.[x.k] ?? x.opts![0][0])}>
                {x.opts!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) : x.type === "ta" ? (
              <textarea name={x.k} rows={4} defaultValue={String(item?.[x.k] ?? "")} />
            ) : (
              <input name={x.k} type={x.type === "url" ? "url" : "text"} required={x.req} defaultValue={String(item?.[x.k] ?? "")} />
            )}
          </label>
        ))}
        <label className="f">
          {item ? "Replace photo (optional)" : spec.many ? "Photos (choose one or many)" : spec.photo === "req" ? "Photo" : "Photo (optional)"}
          <input name="file" type="file" accept="image/*" multiple={!item && spec.many} />
        </label>
      </div>
      <div>
        <button className="btn dark" type="submit" disabled={!!busy}>{busy || (item ? "Save changes" : "Add")}</button>
      </div>
    </form>
  );
}

function Items({ coll, c, setC, toast }: { coll: Collection; c: Content; setC: (c: Content) => void; toast: Toast }) {
  const [edit, setEdit] = useState("");
  const list = c[coll] as unknown as Record<string, string>[];
  const title = { press: "Press", slides: "Home slider", gallery: "Gallery", timeline: "Journey" }[coll];
  const hint = {
    press: "Add YouTube or news video links (the thumbnail is picked up automatically) or photos of newspaper clippings.",
    slides: `Wide photos work best (16:9, 1600×900 or larger). Up to 5 photos slide after the banner. ${list.length}/5 used.`,
    gallery: "Upload photos of daily activities and programmes. Big photos are shrunk automatically.",
    timeline: "Life events with photos: birth, education, a business, a campaign, a big day. They are sorted by year.",
  }[coll];
  const full = coll === "slides" && list.length >= 5;
  return (
    <>
      <div className="box">
        <h2>Add to {title.toLowerCase()}</h2>
        <p className="hint">{hint}</p>
        {coll === "slides" && (
          <label className="check">
            <input
              type="checkbox"
              checked={!c.settings.hideBanner}
              onChange={(e) => api("/api/admin/content", "PUT", { settings: { hideBanner: !e.target.checked } }).then((x) => (setC(x), toast("Saved")))}
            />
            Show my banner as the first slide
          </label>
        )}
        {full ? <div className="empty">Maximum 5 photos reached. Delete one to add a new photo.</div> : <ItemForm coll={coll} onDone={setC} toast={toast} max={coll === "slides" ? 5 - list.length : undefined} />}
      </div>
      {!list.length && <div className="empty">Nothing added yet.</div>}
      {list.map((x) => (
        <div className="row" key={x.id}>
          <div className="l">
            {x.asset ? <img className="th" src={media(x.asset)} alt="" /> : null}
            <div>
              <b>{x.title ? (x.year ? `${x.year} · ${x.title}` : x.title) : x.caption || "(no caption)"}</b>
              <small>{coll === "press" ? `${x.kind === "clip" ? "Clipping" : "Video"} · ${[x.outlet, x.date].filter(Boolean).join(" · ")}` : x.text}</small>
            </div>
          </div>
          <div className="r">
            <button className="btn sm ghost" type="button" onClick={() => setEdit(edit === x.id ? "" : x.id)}>{edit === x.id ? "Close" : "Edit"}</button>
            <Sure label="Delete" onYes={() => api(`/api/admin/items/${coll}/${x.id}`, "DELETE").then((y) => (setC(y), toast("Deleted"))).catch((e) => toast(e.message))} />
          </div>
          {edit === x.id && <ItemForm coll={coll} item={x} onDone={(y) => (setC(y), setEdit(""))} toast={toast} />}
        </div>
      ))}
    </>
  );
}

/* ---------- site details, logo, password ---------- */
function SiteSettings({ c, setC, toast }: { c: Content; setC: (c: Content) => void; toast: Toast }) {
  const s = c.settings;
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      setC(await api("/api/admin/content", "PUT", { settings: Object.fromEntries(new FormData(e.currentTarget)) }));
      toast("Saved");
    } catch (x) {
      toast((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const logo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      toast("Uploading…");
      setC(await api("/api/admin/content", "PUT", { settings: { logo: await upload(f) } }));
      toast("Logo saved");
    } catch (x) {
      toast((x as Error).message);
    }
  };
  const pw = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.password !== f.password2) return toast("New passwords do not match.");
    try {
      await api("/api/admin/content", "PUT", { current: f.current, password: f.password });
      toast("Password changed. Please log in again.");
      setTimeout(() => location.reload(), 1500);
    } catch (x) {
      toast((x as Error).message);
    }
  };
  return (
    <>
      <form className="box grid" onSubmit={save} key={JSON.stringify(s)}>
        <h2>Site details</h2>
        <p className="hint">Contact details and social links appear in “Get in touch”, the footer, the chat assistant and the floating WhatsApp / call button.</p>
        <label className="f">About text<textarea name="about" rows={7} defaultValue={s.about} /></label>
        <div className="g2">
          <label className="f">Phone<input name="phone" defaultValue={s.phone} /></label>
          <label className="f">Email<input name="email" type="email" defaultValue={s.email} /></label>
          <label className="f">WhatsApp Channel link<input name="wa" type="url" defaultValue={s.wa} placeholder="https://whatsapp.com/channel/…" /></label>
          <label className="f">Facebook link<input name="fb" type="url" defaultValue={s.fb} /></label>
          <label className="f">Instagram link<input name="ig" type="url" defaultValue={s.ig} /></label>
          <label className="f">YouTube link<input name="yt" type="url" defaultValue={s.yt} /></label>
        </div>
        <div><button className="btn dark" type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</button></div>
      </form>
      <div className="box grid">
        <h2>Logo</h2>
        <p className="hint">A square image works best. It appears before the name in the top menu and footer.</p>
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <span className="logo" style={{ width: 64, height: 64 }}>{s.logo ? <img src={media(s.logo)} alt="" /> : "DP"}</span>
          <input type="file" accept="image/*" onChange={logo} aria-label="Upload logo" />
          {s.logo && <Sure label="Remove logo" onYes={() => api("/api/admin/content", "PUT", { settings: { logo: "" } }).then((x) => (setC(x), toast("Logo removed")))} />}
        </div>
      </div>
      <form className="box grid" onSubmit={pw}>
        <h2>Change admin password</h2>
        <div className="g2">
          <label className="f">Current password<input name="current" type="password" required autoComplete="current-password" /></label>
          <span />
          <label className="f">New password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
          <label className="f">Confirm new password<input name="password2" type="password" required minLength={8} autoComplete="new-password" /></label>
        </div>
        <div><button className="btn dark" type="submit">Change password</button></div>
      </form>
    </>
  );
}
