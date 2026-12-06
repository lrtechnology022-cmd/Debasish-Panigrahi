"use client";
import { useEffect } from "react";

export interface Pic {
  src: string;
  caption?: string;
}

/** Full-screen photo viewer with arrow keys, Escape and swipe-free buttons. */
export default function Lightbox({ pics, index, onIndex }: { pics: Pic[]; index: number | null; onIndex: (i: number | null) => void }) {
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onIndex(null);
      if (e.key === "ArrowRight") onIndex((index + 1) % pics.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + pics.length) % pics.length);
    };
    addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [index, pics.length, onIndex]);

  if (index === null || !pics[index]) return null;
  const p = pics[index];
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Photo" onClick={() => onIndex(null)}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={p.src} alt={p.caption || "Photo"} />
        {p.caption && <figcaption>{p.caption}</figcaption>}
      </figure>
      <button className="slb x" type="button" aria-label="Close" onClick={() => onIndex(null)}>
        ×
      </button>
      {pics.length > 1 && (
        <>
          <button className="slb p" type="button" aria-label="Previous" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + pics.length) % pics.length); }}>
            ‹
          </button>
          <button className="slb n" type="button" aria-label="Next" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % pics.length); }}>
            ›
          </button>
        </>
      )}
    </div>
  );
}
