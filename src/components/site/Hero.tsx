"use client";
import { useCallback, useEffect, useRef, useState } from "react";

interface Slide {
  src: string;
  alt: string;
  caption?: string;
}

/** Banner + uploaded photos, sliding right-to-left every 5.5 s. Swipe, arrows and dots supported. */
export default function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const n = slides.length;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const x0 = useRef<number | null>(null);

  const play = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      timer.current = setInterval(() => setI((v) => (v + 1) % n), 5500);
  }, [n]);
  useEffect(() => {
    play();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [play]);

  const go = (k: number) => {
    setI(((k % n) + n) % n);
    play();
  };

  return (
    <div
      className="sl"
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (x0.current === null) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((s, k) => (
        <div key={s.src} aria-hidden={k !== i}>
          <img
            src={s.src}
            alt={s.alt}
            style={{ transform: `translateX(${(k - i) * 100}%)` }}
            fetchPriority={k === 0 ? "high" : "auto"}
            loading={k === 0 ? "eager" : "lazy"}
          />
          {s.caption && (
            <div className="cap" style={{ transform: `translateX(${(k - i) * 100}%)` }}>
              {s.caption}
            </div>
          )}
        </div>
      ))}
      {n > 1 && (
        <>
          <button className="slb p" type="button" aria-label="Previous photo" onClick={() => go(i - 1)}>
            ‹
          </button>
          <button className="slb n" type="button" aria-label="Next photo" onClick={() => go(i + 1)}>
            ›
          </button>
          <div className="dots">
            {slides.map((s, k) => (
              <button key={s.src} type="button" aria-label={`Show photo ${k + 1}`} aria-current={k === i} onClick={() => go(k)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
