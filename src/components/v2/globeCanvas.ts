import { LAND_COLS, LAND_MASK, LAND_STEP } from "./landMask";

/**
 * The footer Earth, drawn on a canvas: 7,000 dots on a Fibonacci sphere, land
 * from Natural Earth's 1:50m coastlines (landMask.ts), ocean dots faint. Front
 * dots grow and brighten toward you and toward the light; the back hemisphere
 * is skipped. Plus an atmosphere, a night side, a soft specular highlight,
 * Seoul and Surabaya as glowing points and a comet that runs the arc between
 * them. Pure drawing: the caller owns time, spin and the canvas size.
 */

const ACCENT = "53, 56, 205"; // #3538CD
const BLUSH = "214, 51, 108"; // #D6336C
export const TILT = 0.32; // fixed axial tilt, radians
export const RADIUS = 0.4; // globe radius as a share of the canvas side

// ── Dots ──
const N = 7000;
const PX = new Float32Array(N), PY = new Float32Array(N), PZ = new Float32Array(N);
const LAND = new Uint8Array(N);
const MASK = Uint8Array.from(atob(LAND_MASK), (c) => c.charCodeAt(0));
const ROWS = 180 / LAND_STEP;
for (let i = 0; i < N; i++) {
  const y = 1 - (2 * (i + 0.5)) / N;
  const r = Math.sqrt(1 - y * y);
  const lam = i * Math.PI * (3 - Math.sqrt(5));
  PX[i] = r * Math.cos(lam);
  PY[i] = y;
  PZ[i] = r * Math.sin(lam);
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((lam * 180) / Math.PI + 180) % 360) + 360) % 360 - 180; // same angle, in [-180, 180)
  const row = Math.min(Math.floor((90 - lat) / LAND_STEP), ROWS - 1);
  const col = Math.min(Math.floor((lon + 180) / LAND_STEP), LAND_COLS - 1);
  const k = row * LAND_COLS + col;
  LAND[i] = (MASK[k >> 3] >> (k & 7)) & 1;
}

// ── Seoul (a marker for South Korea, where he is based) and Surabaya (LUMINA's city), and the arc between ──
type V3 = [number, number, number];
const unit = (lat: number, lon: number): V3 => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return [Math.cos(p) * Math.cos(l), Math.sin(p), Math.cos(p) * Math.sin(l)];
};
const SEOUL = unit(37.57, 126.98);
const SURABAYA = unit(-7.25, 112.75);
const OMEGA = Math.acos(SEOUL[0] * SURABAYA[0] + SEOUL[1] * SURABAYA[1] + SEOUL[2] * SURABAYA[2]);
const ARC_STEPS = 64;
const ARC: V3[] = Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
  const s = i / ARC_STEPS;
  const a = Math.sin((1 - s) * OMEGA) / Math.sin(OMEGA), b = Math.sin(s * OMEGA) / Math.sin(OMEGA);
  const h = 1 + 0.2 * Math.sin(Math.PI * s); // lifted off the surface
  return [(a * SEOUL[0] + b * SURABAYA[0]) * h, (a * SEOUL[1] + b * SURABAYA[1]) * h, (a * SEOUL[2] + b * SURABAYA[2]) * h];
});
const COMET_EVERY = 6; // seconds
const COMET_TRAVEL = 2.2; // seconds from Seoul to Surabaya
const TAIL = 16; // arc samples in the comet's tail

// Light from the upper left, slightly in front (screen x right, y up, z away).
const L: V3 = [-0.55, 0.55, -0.63];
const LEVELS = 16;

/** Opening yaw: Asia faces you, so the first and the still frame show the arc. */
export const START_YAW = 3.67;

export function drawGlobe(ctx: CanvasRenderingContext2D, side: number, yaw: number, t: number, moving: boolean) {
  const c = side / 2, R = side * RADIUS, px = side / 140; // px: one viewBox unit in canvas pixels
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(TILT), st = Math.sin(TILT);
  const project = (x: number, y: number, z: number) => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    return [x1, y * ct - z1 * st, y * st + z1 * ct] as V3; // screen x, y (up), z (away)
  };

  ctx.clearRect(0, 0, side, side);

  // Atmosphere: a soft ring just outside the rim.
  const atmo = ctx.createRadialGradient(c, c, R * 0.92, c, c, R * 1.22);
  atmo.addColorStop(0, `rgba(${ACCENT}, 0)`);
  atmo.addColorStop(0.25, `rgba(${ACCENT}, 0.16)`);
  atmo.addColorStop(1, `rgba(${ACCENT}, 0)`);
  ctx.fillStyle = atmo;
  ctx.beginPath(); ctx.arc(c, c, R * 1.22, 0, Math.PI * 2); ctx.fill();

  // The disc: a faint base, a night side away from the light, a soft highlight.
  ctx.save();
  ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = `rgba(${ACCENT}, 0.04)`;
  ctx.fillRect(c - R, c - R, 2 * R, 2 * R);
  const night = ctx.createLinearGradient(c + L[0] * R, c - L[1] * R, c - L[0] * R, c + L[1] * R);
  night.addColorStop(0.35, `rgba(${ACCENT}, 0)`);
  night.addColorStop(1, `rgba(${ACCENT}, 0.16)`);
  ctx.fillStyle = night;
  ctx.fillRect(c - R, c - R, 2 * R, 2 * R);
  const hx = c + L[0] * R * 0.5, hy = c - L[1] * R * 0.5;
  const spec = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 0.6);
  spec.addColorStop(0, "rgba(255, 255, 255, 0.7)");
  spec.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = spec;
  ctx.fillRect(c - R, c - R, 2 * R, 2 * R);
  ctx.restore();

  // Dots, batched by brightness into a few paths.
  const land = Array.from({ length: LEVELS }, () => new Path2D());
  const ocean = [new Path2D(), new Path2D()];
  for (let i = 0; i < N; i++) {
    const [x, y, z] = project(PX[i], PY[i], PZ[i]);
    if (z >= 0) continue; // back hemisphere
    const f = -z; // 0 at the rim, 1 facing you
    const lit = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
    const sx = c + x * R, syy = c - y * R;
    if (LAND[i]) {
      const s = (0.6 + 0.8 * f) * px * 1.4;
      const a = (0.3 + 0.7 * f) * (0.35 + 0.65 * lit);
      land[Math.min(LEVELS - 1, Math.round(a * (LEVELS - 1)))].rect(sx - s / 2, syy - s / 2, s, s);
    } else {
      const s = 0.6 * px * 1.2;
      ocean[lit > 0.5 ? 1 : 0].rect(sx - s / 2, syy - s / 2, s, s);
    }
  }
  ctx.fillStyle = `rgb(${ACCENT})`;
  ctx.globalAlpha = 0.07; ctx.fill(ocean[0]);
  ctx.globalAlpha = 0.13; ctx.fill(ocean[1]);
  for (let k = 1; k < LEVELS; k++) {
    ctx.globalAlpha = k / (LEVELS - 1);
    ctx.fill(land[k]);
  }
  ctx.globalAlpha = 1;

  // Rim.
  ctx.strokeStyle = `rgba(${ACCENT}, 0.28)`;
  ctx.lineWidth = px;
  ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();

  // The arc: hidden only where the globe is in front of it.
  const arc = ARC.map((p) => project(p[0], p[1], p[2]));
  const shown = (q: V3) => q[2] < 0 || q[0] * q[0] + q[1] * q[1] > 1;
  ctx.strokeStyle = `rgba(${BLUSH}, 0.45)`;
  ctx.lineWidth = px * 0.9;
  ctx.lineCap = "round";
  ctx.beginPath();
  let pen = false;
  for (const q of arc) {
    if (shown(q)) { pen ? ctx.lineTo(c + q[0] * R, c - q[1] * R) : ctx.moveTo(c + q[0] * R, c - q[1] * R); pen = true; }
    else pen = false;
  }
  ctx.stroke();

  // A comet now and then, head bright, tail fading.
  const u = (t % COMET_EVERY) / COMET_TRAVEL;
  if (moving && u > 0 && u < 1) {
    const head = Math.round(u * ARC_STEPS);
    for (let j = 1; j <= TAIL; j++) {
      const a = arc[head - j + 1], b = arc[head - j];
      if (!a || !b || !shown(a) || !shown(b)) continue;
      ctx.strokeStyle = `rgba(${BLUSH}, ${(1 - j / TAIL) * 0.95})`;
      ctx.lineWidth = px * (2.2 - (1.4 * j) / TAIL);
      ctx.beginPath(); ctx.moveTo(c + a[0] * R, c - a[1] * R); ctx.lineTo(c + b[0] * R, c - b[1] * R); ctx.stroke();
    }
    const h = arc[head];
    if (shown(h)) glow(ctx, c + h[0] * R, c - h[1] * R, px * 4, 0.6);
  }

  // Seoul and Surabaya: glowing points with a slow pulse.
  for (const [k, city] of [SEOUL, SURABAYA].entries()) {
    const q = project(city[0], city[1], city[2]);
    if (q[2] >= 0) continue;
    const x = c + q[0] * R, y = c - q[1] * R;
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + k * Math.PI);
    glow(ctx, x, y, px * (4 + 3 * pulse), 0.35 + 0.25 * pulse);
    ctx.fillStyle = `rgb(${BLUSH})`;
    ctx.beginPath(); ctx.arc(x, y, px * 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${BLUSH}, ${a})`);
  g.addColorStop(1, `rgba(${BLUSH}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
