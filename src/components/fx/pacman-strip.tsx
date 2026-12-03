// Strip animasi Pac-Man: makan titik-titik sambil mengejar 4 hantu berwarna
// Google. Murni CSS + SVG (ringan), berhenti statis bila reduced-motion.
const GHOSTS = [
  { color: "text-g-blue", gap: 70 },
  { color: "text-g-red", gap: 120 },
  { color: "text-g-yellow", gap: 170 },
  { color: "text-g-green", gap: 220 },
];

function Ghost({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M2 22V11a10 10 0 0 1 20 0v11l-3.4-3-3.3 3-3.3-3-3.3 3-3.4-3z"
      />
      <circle cx="8.5" cy="11" r="3" fill="#fff" />
      <circle cx="15.5" cy="11" r="3" fill="#fff" />
      <circle cx="9.5" cy="11.5" r="1.4" fill="#202124" />
      <circle cx="16.5" cy="11.5" r="1.4" fill="#202124" />
    </svg>
  );
}

function Pac() {
  return (
    <svg viewBox="0 0 24 24" className="size-9 text-g-yellow" aria-hidden>
      <g className="pac-jaw-top">
        <path fill="currentColor" d="M12 12V2a10 10 0 0 1 10 10z M12 12H2a10 10 0 0 1 10-10z" />
      </g>
      <g className="pac-jaw-bottom">
        <path fill="currentColor" d="M12 12v10a10 10 0 0 1-10-10z M12 12h10a10 10 0 0 1-10 10z" />
      </g>
      <circle cx="13" cy="6.5" r="1.4" fill="#202124" />
    </svg>
  );
}

export function PacmanStrip({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pac-track relative mx-auto h-12 w-full max-w-6xl overflow-hidden px-6 sm:px-10 ${className}`}
    >
      <div className="relative h-full w-full">
        {/* titik-titik: disembunyikan dari kiri mengikuti posisi Pac-Man */}
        <div className="pac-dots absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2" />
        {GHOSTS.map((g, i) => (
          <div key={i} className="pac-runner absolute top-1/2 -translate-y-1/2" style={{ marginLeft: g.gap }}>
            <Ghost className={`pac-ghost size-8 ${g.color}`} />
          </div>
        ))}
        <div className="pac-runner absolute top-1/2 -translate-y-1/2">
          <Pac />
        </div>
      </div>
    </div>
  );
}
