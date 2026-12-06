"use client";
import { useState } from "react";

export default function Login({ setup, needCode }: { setup: boolean; needCode: boolean }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (setup && f.password !== f.password2) return setMsg("Passwords do not match.");
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(setup ? "/api/auth/setup" : "/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(f),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not log in.");
      location.reload();
    } catch (x) {
      setMsg((x as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="form" onSubmit={submit}>
        <div className="lock" aria-hidden="true">{setup ? "🛡️" : "🔒"}</div>
        <h3>{setup ? "Create the admin login" : "Admin login"}</h3>
        <p style={{ margin: 0, color: "var(--mu)", fontSize: 15 }}>
          {setup ? "This is the first visit. Choose the admin ID and password that will manage the website." : "Enter your admin ID and password."}
        </p>
        <label className="f">
          Admin ID
          <input name="id" required minLength={4} maxLength={40} autoComplete="username" />
        </label>
        <label className="f">
          Password
          <input name="password" type="password" required minLength={setup ? 8 : 1} maxLength={100} autoComplete={setup ? "new-password" : "current-password"} />
        </label>
        {setup && (
          <label className="f">
            Confirm password
            <input name="password2" type="password" required minLength={8} maxLength={100} autoComplete="new-password" />
          </label>
        )}
        {needCode && (
          <label className="f">
            Setup code
            <input name="code" required maxLength={100} />
          </label>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn dark" type="submit" disabled={busy}>{busy ? "Please wait…" : setup ? "Create login" : "Log in"}</button>
          <a className="btn ghost" href="/">← Website</a>
        </div>
        <p className="msg err" role="status">{msg}</p>
      </form>
    </div>
  );
}
