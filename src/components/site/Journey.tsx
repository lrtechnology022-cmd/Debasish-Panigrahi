"use client";
import { useRef, useState } from "react";
import Lightbox from "./Lightbox";

export interface Event {
  id: string;
  year: string;
  title: string;
  text: string;
  img: string;
  ex?: boolean;
}

export default function Journey({ items, head }: { items: Event[]; head: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState<number | null>(null);
  const pics = items.filter((x) => x.img).map((x) => ({ src: x.img, caption: `${x.year} · ${x.title}` }));
  const by = (d: number) => ref.current?.scrollBy({ left: d * 320, behavior: "smooth" });
  return (
    <>
      <div className="tl-head">
        {head}
        <div className="tl-nav">
          <button className="circ" type="button" aria-label="Scroll left" onClick={() => by(-1)}>
            ‹
          </button>
          <button className="circ" type="button" aria-label="Scroll right" onClick={() => by(1)}>
            ›
          </button>
        </div>
      </div>
      <div className="tl" ref={ref} tabIndex={0} aria-label="Life events">
        {items.map((x) => (
          <article key={x.id} className={`ev rv${x.ex ? " ex" : ""}`}>
            <span className="dot" />
            <div className="yr">{x.year}</div>
            {x.img && (
              <button className="ph" type="button" aria-label={`View photo: ${x.title}`} onClick={() => setI(pics.findIndex((p) => p.src === x.img))}>
                <img src={x.img} alt={x.title} loading="lazy" />
              </button>
            )}
            <h3>{x.title}</h3>
            {x.text && <p>{x.text}</p>}
          </article>
        ))}
      </div>
      <Lightbox pics={pics} index={i} onIndex={setI} />
    </>
  );
}
