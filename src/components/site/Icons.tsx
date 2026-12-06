/** Line icons (stroke = currentColor). */
const P: Record<string, React.ReactNode> = {
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  cap: (
    <>
      <path d="M22 10 12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c3 2 9 2 12 0v-5" />
    </>
  ),
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />,
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
    </>
  ),
  laptop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 20h20" />
    </>
  ),
  food: (
    <>
      <path d="M4 3v7a2 2 0 0 0 2 2v9M8 3v7M12 3v7a2 2 0 0 1-2 2" />
      <path d="M18 21V3c-2 1-3 4-3 8h3" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  ),
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z" />,
  fb: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  ig: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </>
  ),
  yt: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3z" fill="currentColor" />
    </>
  ),
  news: (
    <>
      <path d="M4 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z" />
      <path d="M8 8h7M8 12h7M8 16h4" />
    </>
  ),
  play: <path d="M7 4v16l13-8z" fill="currentColor" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  bot: (
    <>
      <rect x="4" y="7" width="16" height="12" rx="4" />
      <path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5M2 12v3M22 12v3" />
      <circle cx="12" cy="3.5" r=".8" />
    </>
  ),
  send: <path d="M4 12 20 4l-6 16-3-7z" />,
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M14 10h4M14 13h3" />
    </>
  ),
  wa: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.2-.2-.2-.4-.3z"
    />
  ),
};

export default function Icon({ n, className }: { n: keyof typeof P | string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[n]}
    </svg>
  );
}

/** Konark sun-temple wheel used as a slowly turning watermark. */
export function Wheel({ className }: { className?: string }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const beads = Array.from({ length: 48 }, (_, i) => (i * Math.PI) / 24);
  return (
    <svg className={`wheel ${className ?? ""}`} viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <circle cx="100" cy="100" r="96" strokeWidth="5" />
      <circle cx="100" cy="100" r="87" strokeWidth="2" />
      {beads.map((a, i) => (
        <circle key={i} cx={100 + 91.5 * Math.cos(a)} cy={100 + 91.5 * Math.sin(a)} r="1.8" fill="currentColor" stroke="none" />
      ))}
      {spokes.map((a, i) => {
        const c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(a + Math.PI / 8), s2 = Math.sin(a + Math.PI / 8);
        return (
          <g key={i}>
            <line x1={100 + 24 * c} y1={100 + 24 * s} x2={100 + 86 * c} y2={100 + 86 * s} strokeWidth="5" />
            <circle cx={100 + 58 * c} cy={100 + 58 * s} r="8" strokeWidth="2.5" />
            <line x1={100 + 30 * c2} y1={100 + 30 * s2} x2={100 + 84 * c2} y2={100 + 84 * s2} strokeWidth="2" />
          </g>
        );
      })}
      <circle cx="100" cy="100" r="22" strokeWidth="4" />
      <circle cx="100" cy="100" r="12" strokeWidth="2" />
      <circle cx="100" cy="100" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}
