"use client";
import { useState } from "react";

interface Card {
  no: string;
  name: string;
  role: string;
  area: string;
  issued: string;
}

export default function CardLookup() {
  const [card, setCard] = useState<Card | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function find(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    try {
      const r = await fetch(`/api/card?no=${encodeURIComponent(String(f.get("no")))}&phone=${encodeURIComponent(String(f.get("phone")))}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not find the card.");
      setCard(j);
    } catch (x) {
      setCard(null);
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cardgrid">
      <form className="form" onSubmit={find}>
        <label className="f">
          Card number
          <input name="no" required placeholder="TKF-123456" maxLength={20} autoCapitalize="characters" />
        </label>
        <label className="f">
          Registered phone number
          <input name="phone" type="tel" required maxLength={15} inputMode="tel" />
        </label>
        <div>
          <button className="btn dark" type="submit" disabled={busy}>{busy ? "Checking…" : "Show my card"}</button>
        </div>
        <p className="msg err" role="status">{err}</p>
        <p style={{ margin: 0, color: "var(--mu)", fontSize: 14 }}>
          No card yet? <a href="/#join">Apply to join the team</a>. The team issues a card after approving your application.
        </p>
      </form>
      {card && (
        <div>
          <div className="vc">
            <div className="vh">TRUE KIND FOUNDATION · VOLUNTEER</div>
            <div className="vn">{card.name}</div>
            <div className="vr">{card.role}</div>
            <dl>
              <dt>Card no.</dt><dd>{card.no}</dd>
              <dt>Area</dt><dd>{card.area || "-"}</dd>
              <dt>Issued</dt><dd>{card.issued}</dd>
              <dt>Status</dt><dd>Active ✓</dd>
            </dl>
          </div>
          <button className="btn" type="button" style={{ marginTop: 20 }} onClick={() => print()}>Print card</button>
        </div>
      )}
    </div>
  );
}
