"use client";
import { useEffect, useState } from "react";

export interface NavLink {
  href: string;
  label: string;
}

export default function Header({ links, join, logo }: { links: NavLink[]; join: string; logo: string }) {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn("#" + e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((l) => {
      const s = document.querySelector(l.href);
      if (s) io.observe(s);
    });
    return () => io.disconnect();
  }, [links]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  return (
    <header className={`hd${open ? " open" : ""}`}>
      <div className="w">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <span className="logo">{logo ? <img src={`/api/media/${logo}`} alt="" /> : "DP"}</span>
          <span>
            DEBASISH <i>PANIGRAHI</i>
          </span>
        </a>
        <nav className="nav" id="nav" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={on === l.href ? "on" : ""} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a className="btn" href="#join" onClick={() => setOpen(false)}>
            {join}
          </a>
        </nav>
        <button className="mb" type="button" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
