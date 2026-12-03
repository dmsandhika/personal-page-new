"use client";

import { useEffect, useRef } from "react";

// Pac-Man + 4 hantu berwarna Google yang berkeliaran acak di latar belakang.
// Bergerak di jalur grid: tiap sampai di persimpangan, memilih arah baru
// secara acak (lebih sering lurus, jarang putar balik). Samar & tidak
// menangkap klik. Dilewati total bila pengguna memilih reduced-motion.
const CELL = 56;
const DIRS = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

type Actor = {
  x: number; // px, titik tengah
  y: number;
  col: number;
  row: number;
  dir: number; // indeks DIRS
  tcol: number;
  trow: number;
  speed: number;
  color?: string;
};

const GHOST_COLORS = ["#4285f4", "#ea4335", "#fbbc05", "#34a853"];

export function PacmanWanderer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let last = performance.now();
    let actors: Actor[] = [];

    function center(c: number, r: number) {
      return { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 };
    }

    function pickTarget(a: Actor) {
      // bobot: lurus 4, belok 2 tiap sisi, putar balik 0.2 (hanya jika buntu)
      const opts: { i: number; wgt: number }[] = [];
      DIRS.forEach((d, i) => {
        const nc = a.col + d.dx;
        const nr = a.row + d.dy;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) return;
        const rev = DIRS[a.dir].dx === -d.dx && DIRS[a.dir].dy === -d.dy;
        opts.push({ i, wgt: i === a.dir ? 4 : rev ? 0.2 : 2 });
      });
      const total = opts.reduce((n, o) => n + o.wgt, 0);
      let t = Math.random() * total;
      let chosen = opts[0];
      for (const o of opts) {
        t -= o.wgt;
        if (t <= 0) {
          chosen = o;
          break;
        }
      }
      a.dir = chosen.i;
      a.tcol = a.col + DIRS[a.dir].dx;
      a.trow = a.row + DIRS[a.dir].dy;
    }

    function spawn(speed: number, color?: string): Actor {
      const col = Math.floor(Math.random() * cols);
      const row = Math.floor(Math.random() * rows);
      const { x, y } = center(col, row);
      const a: Actor = { x, y, col, row, dir: 0, tcol: col, trow: row, speed, color };
      pickTarget(a);
      return a;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(2, Math.floor(w / CELL));
      rows = Math.max(2, Math.floor(h / CELL));
      actors = [spawn(95), ...GHOST_COLORS.map((c, i) => spawn(70 + i * 6, c))];
    }

    function step(a: Actor, dt: number) {
      const t = center(a.tcol, a.trow);
      const dx = t.x - a.x;
      const dy = t.y - a.y;
      const dist = Math.hypot(dx, dy);
      const move = a.speed * dt;
      if (dist <= move) {
        a.x = t.x;
        a.y = t.y;
        a.col = a.tcol;
        a.row = a.trow;
        pickTarget(a);
      } else {
        a.x += (dx / dist) * move;
        a.y += (dy / dist) * move;
      }
    }

    function drawPac(a: Actor, time: number) {
      const r = 16;
      const mouth = (Math.sin(time / 110) * 0.5 + 0.5) * 0.65 + 0.05;
      const ang = Math.atan2(DIRS[a.dir].dy, DIRS[a.dir].dx);
      ctx!.fillStyle = "#fbbc05";
      ctx!.beginPath();
      ctx!.moveTo(a.x, a.y);
      ctx!.arc(a.x, a.y, r, ang + mouth, ang + Math.PI * 2 - mouth);
      ctx!.closePath();
      ctx!.fill();
    }

    function drawGhost(a: Actor, time: number) {
      const r = 15;
      const x = a.x;
      const y = a.y;
      ctx!.fillStyle = a.color!;
      ctx!.beginPath();
      ctx!.arc(x, y - 2, r, Math.PI, 0);
      ctx!.lineTo(x + r, y + r);
      const feet = 3;
      const fw = (r * 2) / feet;
      const wob = Math.sin(time / 120) * 1.5;
      for (let i = 0; i < feet; i++) {
        const fx = x + r - fw * i;
        ctx!.lineTo(fx - fw / 2, y + r - 5 + (i % 2 ? -wob : wob));
        ctx!.lineTo(fx - fw, y + r);
      }
      ctx!.closePath();
      ctx!.fill();
      // mata menghadap arah jalan
      const d = DIRS[a.dir];
      ctx!.fillStyle = "#fff";
      for (const ex of [-5.5, 5.5]) {
        ctx!.beginPath();
        ctx!.arc(x + ex, y - 4, 4.2, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.fillStyle = "#202124";
      for (const ex of [-5.5, 5.5]) {
        ctx!.beginPath();
        ctx!.arc(x + ex + d.dx * 1.8, y - 4 + d.dy * 1.8, 2, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx!.clearRect(0, 0, w, h);
      for (const a of actors) step(a, dt);
      // hantu di belakang, Pac-Man di depan
      for (const a of actors.slice(1)) drawGhost(a, now);
      drawPac(actors[0], now);
      raf = requestAnimationFrame(frame);
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-35"
    />
  );
}
