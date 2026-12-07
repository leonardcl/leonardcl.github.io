import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  prefersReducedMotion,
  useFrameWhileVisible,
  useStopOnReducedMotion,
} from "./useFrameWhileVisible";
import { HAND_DOTS, HAND_JOINTS } from "./handStipple";
import { LAND_COLS, LAND_MASK, LAND_STEP } from "./landMask";

/**
 * A palm-up hand offers a digital globe that really rotates (evenly spread
 * points where there is land, a thin graticule and an arc from Seoul to
 * Surabaya, projected each frame). The hand is a
 * stipple in the globe's own dot language, sampled from Noto's palm-up hand,
 * with the 21 joints a hand tracker sees drawn on top, the way the "Play the
 * air" demo sees a hand. It sways from the wrist; the graphic links to that demo.
 */

const INK = "#191918";
const ACCENT = "#3538CD";
const BLUSH = "#D6336C";
const PAPER = "#F7F6F2";

const R = 56; // globe radius
const GX = 150; // globe centre
const GY = 110;
const TILT = 0.32; // fixed axial tilt

// ── Globe: evenly spread points (a Fibonacci sphere), kept where Natural Earth has land ──
type P3 = { x: number; y: number; z: number };
const toXYZ = (lat: number, lon: number, r = R): P3 => {
  const phi = (lat * Math.PI) / 180, lam = (lon * Math.PI) / 180;
  return { x: r * Math.cos(phi) * Math.cos(lam), y: r * Math.sin(phi), z: r * Math.cos(phi) * Math.sin(lam) };
};

const MASK = Uint8Array.from(atob(LAND_MASK), (c) => c.charCodeAt(0));
const isLand = (lat: number, lon: number) => {
  const row = Math.min(Math.floor((90 - lat) / LAND_STEP), 180 / LAND_STEP - 1);
  const col = Math.min(Math.floor((lon + 180) / LAND_STEP), LAND_COLS - 1);
  const k = row * LAND_COLS + col;
  return ((MASK[k >> 3] >> (k & 7)) & 1) === 1;
};

const SPHERE_POINTS = 860;
const GOLDEN_ANGLE = 180 * (3 - Math.sqrt(5)); // degrees
const landPoints: P3[] = [];
for (let i = 0; i < SPHERE_POINTS; i++) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / SPHERE_POINTS) * 180) / Math.PI;
  const lon = ((i * GOLDEN_ANGLE) % 360) - 180;
  if (isLand(lat, lon)) landPoints.push(toXYZ(lat, lon));
}

// Graticule: the equator and three meridians (each a full great circle).
const circle = (f: (deg: number) => P3) => Array.from({ length: 73 }, (_, i) => f(i * 5));
const GRATICULE: P3[][] = [
  circle((d) => toXYZ(0, d - 180)),
  ...[0, 60, 120].map((lon) => circle((d) => toXYZ(d <= 180 ? d - 90 : 270 - d, d <= 180 ? lon : lon - 180))),
];

// The one personal mark: an arc from Seoul (where he works) to Surabaya (LUMINA's city).
const SEOUL = toXYZ(37.57, 126.98, 1);
const SURABAYA = toXYZ(-7.25, 112.75, 1);
const OMEGA = Math.acos(SEOUL.x * SURABAYA.x + SEOUL.y * SURABAYA.y + SEOUL.z * SURABAYA.z);
const ARC_STEPS = 24;
const ARC: P3[] = Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
  const s = i / ARC_STEPS;
  const a = Math.sin((1 - s) * OMEGA) / Math.sin(OMEGA);
  const b = Math.sin(s * OMEGA) / Math.sin(OMEGA);
  const h = R * (1 + 0.16 * Math.sin(Math.PI * s)); // lifted off the surface
  return { x: (a * SEOUL.x + b * SURABAYA.x) * h, y: (a * SEOUL.y + b * SURABAYA.y) * h, z: (a * SEOUL.z + b * SURABAYA.z) * h };
});
const PULSE_EVERY = 7; // seconds between pulses
const PULSE_TRAVEL = 1.8; // seconds a pulse takes from Seoul to Surabaya

// Light comes from the upper left, slightly in front (screen x right, y up, z away).
const LIGHT = { x: -0.55, y: 0.55, z: -0.63 };
type Q = { sx: number; sy: number; z: number; lit: number };
const pathOf = (pts: Q[], show: (q: Q) => boolean) => {
  let d = "";
  let pen = false;
  for (const q of pts) {
    if (show(q)) {
      d += `${pen ? "L" : "M"}${q.sx.toFixed(1)} ${q.sy.toFixed(1)}`;
      pen = true;
    } else pen = false;
  }
  return d;
};
const onFront = (q: Q) => q.z < 0;
const notHidden = (q: Q) => q.z < 0 || Math.hypot(q.sx - GX, q.sy - GY) > R;

// ── Hand ──
const BONES: [number, number][] = [
  [0, 1], [0, 5], [0, 17], [5, 9], [9, 13], [13, 17],
  [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11], [11, 12],
  [13, 14], [14, 15], [15, 16], [17, 18], [18, 19], [19, 20],
];
const TIPS = new Set([4, 8, 12, 16, 20]);
const TONE = [
  { r: 0.85, o: 0.32 }, // palm and thumb: light
  { r: 1.0, o: 0.55 }, // fingers: mid
  { r: 1.15, o: 0.85 }, // outline: strong
];
// A few dots carry a flickering 0 or 1: the hand is half digitized.
const BIT_AT = [140, 410, 655, 880, 1105, 1300].map((i) => i * 3).filter((i) => i < HAND_DOTS.length);

/** The hand never re-renders: it moves with CSS, while the globe ticks. */
const StippleHand = memo(() => {
  const dots = [];
  for (let i = 0; i < HAND_DOTS.length; i += 3) {
    const t = TONE[HAND_DOTS[i + 2]];
    dots.push(<circle key={i} cx={HAND_DOTS[i]} cy={HAND_DOTS[i + 1]} r={t.r} fill={ACCENT} opacity={t.o} />);
  }
  return (
    <g className="hand-sway">
      {dots}
      {BONES.map(([a, b], i) => (
        <line
          key={`b${i}`}
          x1={HAND_JOINTS[a][0]}
          y1={HAND_JOINTS[a][1]}
          x2={HAND_JOINTS[b][0]}
          y2={HAND_JOINTS[b][1]}
          stroke={INK}
          strokeWidth="0.8"
          opacity="0.3"
        />
      ))}
      {HAND_JOINTS.map(([x, y], i) =>
        TIPS.has(i) ? (
          <circle key={`j${i}`} className="joint-tip" cx={x} cy={y} r={2.4} fill={BLUSH} style={{ animationDelay: `${-i * 0.23}s` }} />
        ) : (
          <circle key={`j${i}`} cx={x} cy={y} r={1.9} fill={PAPER} stroke={ACCENT} strokeWidth="1" />
        )
      )}
      {BIT_AT.map((i, k) => (
        <text
          key={`d${k}`}
          x={HAND_DOTS[i]}
          y={HAND_DOTS[i + 1]}
          className="hand-bit"
          style={{ animationDelay: `${-k * 0.6}s` }}
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="6.5"
          fontWeight="600"
          fill={k % 3 === 0 ? BLUSH : ACCENT}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {k % 2}
        </text>
      ))}
    </g>
  );
});

const RISERS = [
  { left: "36%", delay: 0, size: 6, tone: ACCENT },
  { left: "42%", delay: 1.6, size: 5, tone: BLUSH, digit: "1" },
  { left: "47%", delay: 3.2, size: 7, tone: ACCENT },
  { left: "39%", delay: 4.8, size: 5, tone: ACCENT, digit: "0" },
  { left: "50%", delay: 6.4, size: 4, tone: BLUSH },
];

const HandGlobe = () => {
  const [t, setT] = useState(0);
  const [still, setStill] = useState(false);
  useEffect(() => setStill(prefersReducedMotion()), []);
  useStopOnReducedMotion(() => setStill(true));

  // Runs only while the footer is on screen; reduced motion holds a still frame.
  const rootRef = useRef<HTMLAnchorElement>(null);
  useFrameWhileVisible(rootRef, (dt) => {
    if (!still) setT((prev) => prev + dt);
  });

  // Globe projection: rotate about the vertical axis (west to east, opening on
  // Asia so the first and the still frame show the arc), then a fixed tilt.
  const yaw = 3.67 - t * 0.5;
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  const project = (q: P3): Q => {
    const x1 = q.x * cosY + q.z * sinY;
    const z1 = -q.x * sinY + q.z * cosY;
    const y2 = q.y * cosT - z1 * sinT;
    const z2 = q.y * sinT + z1 * cosT;
    const n = Math.hypot(x1, y2, z2) || 1;
    return { sx: GX + x1, sy: GY - y2, z: z2, lit: Math.max(0, (x1 * LIGHT.x + y2 * LIGHT.y + z2 * LIGHT.z) / n) };
  };
  // Front points large and bright; only every third back point, faint.
  const land = landPoints.map(project).filter((q, i) => q.z < 0 || i % 3 === 0);
  const graticule = GRATICULE.map((ring) => pathOf(ring.map(project), onFront));
  const arc = ARC.map(project);
  const arcPath = pathOf(arc, notHidden);
  const phase = (t % PULSE_EVERY) / PULSE_TRAVEL;
  const pulse = !still && phase > 0 && phase < 1 ? arc[Math.round(phase * ARC_STEPS)] : null;
  const ends = [arc[0], arc[ARC_STEPS]].filter(onFront);

  const sat = t * 0.9;

  return (
    <Link
      ref={rootRef}
      to="/play-the-air"
      aria-label="Play the air: a hand-tracking demo"
      className="hand-globe group relative block w-full max-w-[360px] mx-auto select-none"
    >
      <svg viewBox="0 0 320 330" className="w-full overflow-visible" aria-hidden>
        <defs>
          {/* a soft atmosphere just outside the rim, and light on the upper left */}
          <radialGradient id="globeAtmo">
            <stop offset="0.83" stopColor={ACCENT} stopOpacity="0" />
            <stop offset="0.89" stopColor={ACCENT} stopOpacity="0.11" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="globeLit" cx="0.34" cy="0.3" r="0.75">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0.1" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="palmGlow">
            <stop offset="0%" stopColor={ACCENT} stopOpacity="0.16" />
            <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* light the globe throws onto the palm */}
        <ellipse cx={GX - 8} cy={262} rx={70} ry={18} fill="url(#palmGlow)" />

        {/* ── The globe ── */}
        <g className="globe-float">
          <circle cx={GX} cy={GY} r={R + 18} fill={ACCENT} opacity="0.05" />
          <circle cx={GX} cy={GY} r={R + 7} fill="url(#globeAtmo)" />
          <circle cx={GX} cy={GY} r={R} fill="url(#globeLit)" />
          <circle cx={GX} cy={GY} r={R} fill="none" stroke={ACCENT} strokeWidth="1" opacity="0.28" />
          {graticule.map((d, i) => (
            <path key={`g${i}`} d={d} fill="none" stroke={ACCENT} strokeWidth="0.6" opacity={i === 0 ? 0.28 : 0.16} />
          ))}
          {land.map((q, i) => {
            const f = q.z < 0 ? -q.z / R : 0; // 0 at the rim, 1 facing you
            return q.z < 0 ? (
              <circle key={i} cx={q.sx} cy={q.sy} r={0.8 + f * 1.6} fill={ACCENT} opacity={(0.3 + 0.7 * f) * (0.72 + 0.28 * q.lit)} />
            ) : (
              <circle key={i} cx={q.sx} cy={q.sy} r={0.7} fill={ACCENT} opacity={0.09} />
            );
          })}
          {arcPath && <path d={arcPath} fill="none" stroke={BLUSH} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />}
          {ends.map((q, i) => (
            <circle key={`e${i}`} cx={q.sx} cy={q.sy} r={1.8} fill={BLUSH} />
          ))}
          {pulse && notHidden(pulse) && <circle cx={pulse.sx} cy={pulse.sy} r={2.6} fill={BLUSH} opacity="0.9" />}
          <g transform={`rotate(-14 ${GX} ${GY})`}>
            <ellipse cx={GX} cy={GY} rx={R + 24} ry={16} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
            <circle cx={GX + (R + 24) * Math.cos(sat)} cy={GY + 16 * Math.sin(sat)} r="2.4" fill={BLUSH} />
          </g>
        </g>

        {/* levitation ring between palm and globe */}
        <ellipse className="lev-ring" cx={GX - 12} cy={206} rx={34} ry={7} fill="none" stroke={BLUSH} strokeWidth="1.2" opacity="0.6" />

        {/* ── The hand ── */}
        <g transform="translate(25 28)">
          <StippleHand />
        </g>
      </svg>

      {/* pixels lift off the palm toward the globe; some turn into digits */}
      <div className="pointer-events-none absolute inset-x-0 top-[72%]" aria-hidden>
        {RISERS.map((px, i) => (
          <span
            key={i}
            className="pixel-rise absolute top-0"
            style={{ left: px.left, width: px.size + 4, height: px.size + 4, animationDelay: `${px.delay}s` }}
          >
            {px.digit ? (
              <>
                <span className="morph-square absolute inset-0 m-auto" style={{ width: px.size, height: px.size, backgroundColor: px.tone }} />
                <span
                  className="morph-digit absolute inset-0 flex items-center justify-center font-mono font-semibold"
                  style={{ color: px.tone, fontSize: px.size + 5 }}
                >
                  {px.digit}
                </span>
              </>
            ) : (
              <span className="absolute inset-0 m-auto" style={{ width: px.size, height: px.size, backgroundColor: px.tone }} />
            )}
          </span>
        ))}
      </div>

      <span className="mt-1 block text-center font-mono text-[11px] text-inkmuted group-hover:text-accent transition-colors">
        play the air · track your own hand →
      </span>
    </Link>
  );
};

export default HandGlobe;
