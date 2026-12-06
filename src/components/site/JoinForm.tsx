"use client";
import { useState } from "react";
import { ROLES } from "@/lib/texts";

export default function JoinForm() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(f))),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not send right now.");
      setMsg({ ok: true, t: "Thank you! Our team will contact you soon. 🙏" });
      f.reset();
    } catch (err) {
      setMsg({ ok: false, t: (err as Error).message + " You can also call or WhatsApp us." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form rv d1" onSubmit={submit}>
      <h3>Join the team</h3>
      <div className="two">
        <label className="f">
          Full name
          <input name="name" required maxLength={80} autoComplete="name" />
        </label>
        <label className="f">
          Phone / WhatsApp
          <input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel" />
        </label>
      </div>
      <div className="two">
        <label className="f">
          Email (optional)
          <input name="email" type="email" maxLength={80} autoComplete="email" />
        </label>
        <label className="f">
          Village / Town
          <input name="place" required maxLength={80} />
        </label>
      </div>
      <label className="f">
        How would you like to help?
        <select name="role">
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <label className="f">
        Tell us about yourself
        <textarea name="why" rows={4} maxLength={600} />
      </label>
      <label className="hp" aria-hidden="true">
        Leave empty
        <input name="hp" tabIndex={-1} autoComplete="off" />
      </label>
      <div>
        <button className="btn dark" type="submit" disabled={busy}>
          {busy ? "Sending…" : "Join the team"}
        </button>
      </div>
      <p className={`msg ${msg ? (msg.ok ? "ok" : "err") : ""}`} role="status">
        {msg?.t}
      </p>
    </form>
  );
}
