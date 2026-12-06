"use client";
import { useState } from "react";
import Lightbox, { type Pic } from "./Lightbox";

export default function Gallery({ pics }: { pics: Pic[] }) {
  const [i, setI] = useState<number | null>(null);
  if (!pics.length) return <div className="empty">Photos of our programmes will be added here soon.</div>;
  return (
    <>
      <div className="gal">
        {pics.map((p, k) => (
          <figure key={p.src} className="rv" onClick={() => setI(k)}>
            <button type="button" className="hp" onClick={() => setI(k)}>
              Open photo {k + 1}
            </button>
            <img src={p.src} alt={p.caption || "Gallery photo"} loading="lazy" />
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <Lightbox pics={pics} index={i} onIndex={setI} />
    </>
  );
}
