import { MutableRefObject, useEffect, useRef } from "react";
import type { Place } from "../../data/experience";
import { J_COLS, J_MASK, J_NORTH, J_ROWS, J_STEP, J_WEST } from "./journeyMask";
import { prefersReducedMotion, useFrameWhileVisible } from "./useFrameWhileVisible";

/**
 * Korea down to East Java as a stipple plane tilted away from you, in the
 * footer globe's dot language. The land is drawn once per size; on top, each
 * frame, the place being read is lit (a pool of light in the dots, or the
 * whole country when no city is known) and an arc lifts off the plane from the
 * previous place, the light riding it. `pos` is written by the timeline's
 * scroll listener: n.0 is stop n at rest, n.5 halfway to stop n + 1.
 */

export type Stop = { place?: Place; tone: "accent" | "blush" };

const INK = "25, 25, 24";
const TONE = { accent: [53, 56, 205], blush: [214, 51, 108] } as const;

// ── The plane: degrees around its centre, tilted by PITCH, seen from DIST ──
const LAT_C = 15, LON_C = 118, COS_C = Math.cos((LAT_C * Math.PI) / 180);
const PITCH = 0.72, CP = Math.cos(PITCH), SP = Math.sin(PITCH), DIST = 150;
/** [x, y] before fitting, and the perspective scale; h lifts off the plane. */
const project = (lat: number, lon: number, h = 0) => {
  const x = (lon - LON_C) * COS_C, y = lat - LAT_C;
  const s = DIST / (DIST + y * SP - h * CP);
  return [x * s, -(y * CP + h * SP) * s, s] as const;
};

// South Korea, for the one country-level place: land south of a line along
// the DMZ, without Japan's Tsushima and Kyushu.
// ponytail: a box and a line at 0.5° cells; add a real border if a second country is ever needed.
const inSouthKorea = (lat: number, lon: number) =>
  lat > 33 && lon > 124.5 && lon < 130 && lat < 37.7 + ((lon - 126) * 0.9) / 2.4 && !(lat < 34.8 && lon > 129.1);

// ── Dots: one per 0.5° land cell, from the generated mask ──
const MASK = Uint8Array.from(atob(J_MASK), (c) => c.charCodeAt(0));
type Dot = { lat: number; lon: number; kr: boolean; edge: number; x: number; y: number; s: number };
const LAND: Dot[] = [];
const SEA: Dot[] = [];
for (let r = 0; r < J_ROWS; r++)
  for (let c = 0; c < J_COLS; c++) {
    const k = r * J_COLS + c;
    const lat = J_NORTH - (r + 0.5) * J_STEP, lon = J_WEST + (c + 0.5) * J_STEP;
    // fade toward the plane's edges, so it has no hard border
    const edge = Math.min(1, Math.min(r, c, J_ROWS - 1 - r, J_COLS - 1 - c) / 5);
    const d = { lat, lon, kr: false, edge, x: 0, y: 0, s: 0 };
    if ((MASK[k >> 3] >> (k & 7)) & 1) LAND.push({ ...d, kr: inSouthKorea(lat, lon) });
    else if (r % 2 === 0 && c % 2 === 0) SEA.push(d);
  }

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(", ");

const JourneyMap = ({ stops, pos }: { stops: Stop[]; pos: MutableRefObject<number> }) => {
  const wrap = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  // fit: canvas pixels per projected unit and the offset; shown: the eased pos
  const view = useRef({ k: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0, shown: -1, dirty: true, reduced: false });

  // The previous place with a point, in reading order, for each stop's arc.
  const from = stops.map((_, n) => {
    for (let j = n - 1; j >= 0; j--) if (stops[j].place?.at) return stops[j].place!.at!;
    return undefined;
  });

  // Size, fit and the land: on mount and whenever the box changes.
  useEffect(() => {
    const el = wrap.current!;
    const v = view.current;
    v.reduced = prefersReducedMotion();
    const layout = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [base.current!, over.current!]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      // fit the plane's corners into the box, flush left under the panel's text
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const lat of [J_NORTH, J_NORTH - J_ROWS * J_STEP])
        for (const lon of [J_WEST, J_WEST + J_COLS * J_STEP]) {
          const [x, y] = project(lat, lon);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      const k = Math.min((w * dpr) / (x1 - x0), (h * dpr) / (y1 - y0));
      Object.assign(v, { k, ox: -x0 * k, oy: (h * dpr - (y1 - y0) * k) / 2 - y0 * k, dpr, w, h, dirty: true });
      for (const d of [...LAND, ...SEA]) {
        const [x, y, s] = project(d.lat, d.lon);
        d.x = v.ox + x * k; d.y = v.oy + y * k; d.s = s;
      }
      drawBase(base.current!.getContext("2d")!, k);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useFrameWhileVisible(wrap, (dt) => {
    const v = view.current;
    const target = pos.current;
    let next = v.reduced || v.shown < 0 ? target : v.shown + (target - v.shown) * (1 - Math.exp(-dt * 6));
    if (Math.abs(next - target) < 0.002) next = target;
    if (next === v.shown && !v.dirty) return;
    v.shown = next;
    v.dirty = false;
    drawOverlay(over.current!.getContext("2d")!, next);
  });

  /** The land, faint and smaller toward the back; the sea a sparse grid. */
  function drawBase(ctx: CanvasRenderingContext2D, k: number) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = `rgb(${INK})`;
    for (const d of SEA) {
      ctx.globalAlpha = 0.08 * d.edge;
      const s = 0.12 * k * d.s;
      ctx.fillRect(d.x - s / 2, d.y - (s * CP) / 2, s, s * CP);
    }
    for (const d of LAND) {
      ctx.globalAlpha = (0.2 + 0.22 * Math.min(1, Math.max(0, (d.s - 0.85) / 0.3))) * d.edge;
      const s = 0.22 * k * d.s;
      ctx.fillRect(d.x - s / 2, d.y - (s * CP) / 2, s, s * CP);
    }
    ctx.globalAlpha = 1;
  }

  function drawOverlay(ctx: CanvasRenderingContext2D, p: number) {
    const v = view.current;
    const px = v.dpr; // one CSS pixel
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const last = stops.length - 1;
    p = Math.max(0, Math.min(last, p));
    const n = Math.floor(p), u = p - n;
    const A = stops[n], B = stops[Math.min(n + 1, last)];
    const aAt = A.place?.at, bAt = B.place?.at;
    const color = mix(TONE[A.tone], TONE[B.tone], u);

    // The light: where it is on the ground, how bright, and its arc.
    let light: readonly [number, number] | undefined = aAt;
    let bright = aAt ? 1 - (u > 0 && !bAt ? u : 0) : 0;
    let arc: { a: readonly [number, number]; b: readonly [number, number]; f: number } | undefined;
    const oldArc = from[n] && aAt ? { a: from[n]!, b: aAt, f: 1 } : undefined;
    if (u > 0 && bAt) {
      const f0 = from[n + 1];
      if (f0) {
        const t = smooth(u);
        arc = { a: f0, b: bAt, f: t };
        light = [f0[0] + (bAt[0] - f0[0]) * t, f0[1] + (bAt[1] - f0[1]) * t];
        bright = aAt ? 1 : Math.min(1, u * 3);
      } else {
        light = bAt;
        bright = u;
      }
    }
    const country = (A.place && !aAt ? 1 - u : 0) + (u > 0 && B.place && !bAt ? u : 0);

    // Lit dots: the country, and a pool of light round the place, which
    // fades while the light is up in the air on its arc.
    const pool = bright * (arc ? (1 - Math.sin(Math.PI * arc.f)) ** 2 : 1);
    const R = 3.2; // degrees
    for (const d of LAND) {
      let a = d.kr ? country * 0.9 : 0;
      if (light && pool > 0) {
        const dy = d.lat - light[0], dx = (d.lon - light[1]) * COS_C;
        const q = 1 - Math.sqrt(dx * dx + dy * dy) / R;
        if (q > 0) a = Math.max(a, pool * q * q * 0.95);
      }
      if (a < 0.02) continue;
      ctx.globalAlpha = a * d.edge;
      ctx.fillStyle = `rgb(${color})`;
      const s = 0.27 * v.k * d.s;
      ctx.fillRect(d.x - s / 2, d.y - (s * CP) / 2, s, s * CP);
    }
    ctx.globalAlpha = 1;

    // Every known city, as a faint ring.
    for (const st of stops) {
      const at = st.place?.at;
      if (!at) continue;
      const [x, y] = at2px(at);
      ctx.strokeStyle = `rgba(${INK}, 0.3)`;
      ctx.lineWidth = px;
      ctx.beginPath(); ctx.arc(x, y, 3.5 * px, 0, Math.PI * 2); ctx.stroke();
    }

    // Arcs: the one into this stop fades as the next one draws.
    const oldAlpha = u > 0 ? 1 - u : 1;
    if (oldArc && oldAlpha > 0.01) strokeArc(ctx, oldArc, `rgba(${color}, ${0.5 * oldAlpha})`);
    let head: [number, number] | undefined;
    if (arc) head = strokeArc(ctx, arc, `rgba(${color}, 0.6)`);

    // The light itself: on the arc while it travels, then on its place.
    if (light && bright > 0.01) {
      const [gx, gy] = at2px(light);
      glow(ctx, gx, gy, 22 * px, color, 0.3 * pool);
      if (head && arc && arc.f < 0.98) {
        glow(ctx, head[0], head[1], 12 * px, color, 0.55);
        ctx.fillStyle = `rgb(${color})`;
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.2 * px, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${color}, ${bright})`;
        ctx.beginPath(); ctx.arc(gx, gy, 3 * px, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function at2px(at: readonly [number, number], h = 0) {
    const v = view.current;
    const [x, y] = project(at[0], at[1], h);
    return [v.ox + x * v.k, v.oy + y * v.k] as [number, number];
  }

  /** A lifted arc from a to b, drawn up to f; returns its head. */
  function strokeArc(ctx: CanvasRenderingContext2D, { a, b, f }: { a: readonly [number, number]; b: readonly [number, number]; f: number }, style: string) {
    const len = Math.hypot(b[0] - a[0], (b[1] - a[1]) * COS_C);
    const end = Math.max(1, Math.round(48 * f));
    ctx.strokeStyle = style;
    ctx.lineWidth = 1.4 * view.current.dpr;
    ctx.lineCap = "round";
    ctx.beginPath();
    let head: [number, number] = [0, 0];
    for (let i = 0; i <= end; i++) {
      const t = (i / end) * f;
      head = at2px([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], 0.2 * len * Math.sin(Math.PI * t));
      i ? ctx.lineTo(head[0], head[1]) : ctx.moveTo(head[0], head[1]);
    }
    ctx.stroke();
    return head;
  }

  return (
    <div ref={wrap} className="relative h-full w-full">
      <canvas ref={base} className="absolute inset-0 h-full w-full" />
      <canvas ref={over} className="absolute inset-0 h-full w-full" />
    </div>
  );
};

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export default JourneyMap;
