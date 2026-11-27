// The site's shape cloud (theme/main.js makeCloud) as a React component: small
// shapes in four overprinting inks plus navy chart parts, kept clear of every
// heading, paragraph, link and button in the parent. They bob a few pixels in
// place; no pointer push, no scroll link, still for reduced motion.
// Same file in _imtis-src and _analize-src: keep them identical.

import { useEffect, useRef } from "react";

const COLORS = ["#2747D9", "#F2553D", "#FFC62E", "#2BB59A"];
const INK = "#0E2235";

type Item = { k: number; c: number; x: number; y: number; s: number; r: number; ph: number; sp: number };

function shape(ctx: CanvasRenderingContext2D, k: number, s: number) {
  const h = s / 2;
  ctx.beginPath();
  if (k === 0) ctx.arc(0, 0, h, 0, Math.PI * 2);
  else if (k === 1) ctx.rect(-h, -h, s, s);
  else if (k === 2) { ctx.moveTo(0, -h); ctx.lineTo(h, h * 0.8); ctx.lineTo(-h, h * 0.8); ctx.closePath(); }
  else if (k === 3) { ctx.arc(0, h * 0.4, h, Math.PI, 0); ctx.closePath(); }
  else if (k === 4) { ctx.moveTo(-h, h); ctx.arc(-h, h, s, -Math.PI / 2, 0); ctx.closePath(); }
  else {
    const r = s * 0.2;
    ctx.moveTo(-h + r, -r); ctx.arc(-h + r, 0, r, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(h - r, r); ctx.arc(h - r, 0, r, Math.PI / 2, -Math.PI / 2, true); ctx.closePath();
  }
  ctx.fill();
}

// Chart parts as navy line art: 6 axes, 7 table grid, 9 line series, 10 legend
function part(ctx: CanvasRenderingContext2D, k: number, s: number, col: string) {
  const h = s / 2;
  ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.fillStyle = col;
  ctx.beginPath();
  if (k === 6) {
    ctx.moveTo(-h, -h); ctx.lineTo(-h, h); ctx.lineTo(h, h);
    for (let i = 1; i <= 3; i++) { const t = -h + (i * s) / 4; ctx.moveTo(t, h); ctx.lineTo(t, h + 5); ctx.moveTo(-h, t); ctx.lineTo(-h - 5, t); }
    ctx.stroke();
  } else if (k === 7) {
    const w = s, ht = s * 0.72, x0 = -w / 2, y0 = -ht / 2, row = ht / 4;
    ctx.rect(x0, y0, w, ht);
    for (let i = 1; i < 4; i++) { ctx.moveTo(x0, y0 + i * row); ctx.lineTo(x0 + w, y0 + i * row); }
    ctx.moveTo(x0 + w * 0.38, y0); ctx.lineTo(x0 + w * 0.38, y0 + ht);
    ctx.stroke();
  } else if (k === 9) {
    const pts = [[-h, h * 0.5], [-h * 0.35, -h * 0.1], [h * 0.25, h * 0.25], [h, -h * 0.6]];
    ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke();
    pts.forEach((q) => { ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, Math.PI * 2); ctx.fill(); });
  } else {
    for (let i = 0; i < 2; i++) {
      const y = -s * 0.18 + i * s * 0.36;
      ctx.fillStyle = i ? COLORS[(COLORS.indexOf(col) + 2) % 4] : col;
      ctx.fillRect(-h, y - 6, 12, 12); ctx.moveTo(-h + 20, y); ctx.lineTo(h, y);
    }
    ctx.stroke();
  }
}

const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

/** Absolutely positioned canvas filling the nearest positioned parent. */
export function Cloud({ density = 0.55, seed = 7 }: { density?: number; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let P: Item[] = [], W = 0, H = 0, raf = 0, visible = true;

    function layout() {
      const dpr = Math.min(2, window.devicePixelRatio || 1), r = host!.getBoundingClientRect();
      W = r.width; H = r.height;
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 16;
      const boxes = Array.from(host!.querySelectorAll("h1, h2, p, ul, ol, nav, a, button, label, img, video, .eyebrow"))
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.width && b.height)
        .map((b) => ({ l: b.left - r.left - pad, r: b.right - r.left + pad, t: b.top - r.top - pad, b: b.bottom - r.top + pad }));
      const R = rng(seed), big = W < 700 ? 0.7 : 1;
      const N = Math.round(Math.max(30, Math.min(160, (W * H) / 6200)) * density);
      P = [];
      for (let i = 0; i < N; i++) {
        const isPart = R() < 0.2, s = (isPart ? 38 + R() * 26 : 14 + R() * 30) * big;
        let x = 0, y = 0, tries = 0, hit = true;
        do {
          x = W * (0.02 + 0.96 * R()); y = H * (0.03 + 0.94 * R()); tries++;
          hit = boxes.some((b) => x > b.l - s / 2 && x < b.r + s / 2 && y > b.t - s / 2 && y < b.b + s / 2);
        } while (hit && tries < 60);
        const k = isPart ? [6, 7, 9, 10][Math.floor(R() * 4)] : Math.floor(R() * 6);
        const rot = isPart ? (R() - 0.5) * 0.7 : R() * 6.28, ph = R() * 6.28, sp = 0.75 + R() * 0.5;
        if (!hit) P.push({ k, c: i % 4, x, y, s, r: rot, ph, sp });
      }
    }

    function draw(t: number) {
      const time = t / 1000, wob = still ? 0 : 6;
      ctx!.clearRect(0, 0, W, H);
      ctx!.globalCompositeOperation = "multiply";
      for (const p of P) {
        const x = p.x + Math.sin(time * 0.7 * p.sp + p.ph) * wob;
        const y = p.y + Math.cos(time * 0.6 * p.sp + p.ph) * wob;
        const r = p.r + (still ? 0 : Math.sin(time * 0.25 * p.sp + p.ph) * 0.18);
        ctx!.save(); ctx!.translate(x, y); ctx!.rotate(r);
        if (p.k >= 6) part(ctx!, p.k, p.s, COLORS[p.c]); else { ctx!.fillStyle = COLORS[p.c]; shape(ctx!, p.k, p.s); }
        ctx!.restore();
      }
      ctx!.globalCompositeOperation = "source-over";
    }

    function frame(t: number) { draw(t); if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    function start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }

    layout(); start();
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { layout(); start(); }, 150); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => { layout(); start(); });
    document.addEventListener("visibilitychange", start);
    // The host can change height (e.g. a tab's text wraps differently): lay out again.
    const ro = "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    ro?.observe(host);
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else cancelAnimationFrame(raf); })
      : null;
    io?.observe(host);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(rt);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      ro?.disconnect(); io?.disconnect();
    };
  }, [density, seed]);

  return <canvas ref={ref} className="shape-cloud" aria-hidden="true" />;
}
