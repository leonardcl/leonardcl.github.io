import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  prefersReducedMotion,
  useFrameWhileVisible,
  useStopOnReducedMotion,
} from "./useFrameWhileVisible";
import { HAND_DOTS, HAND_JOINTS } from "./handStipple";

/**
 * A palm-up hand offers a digital globe that really rotates (a 3D lat/long
 * point sphere with the continents, projected each frame). The hand is a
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

// ── Globe: faint lat/long grid plus a coarse land mask ──
type P3 = { x: number; y: number; z: number };
const spherePoints: P3[] = [];
for (let lat = -80; lat <= 80; lat += 20) {
  const phi = (lat * Math.PI) / 180;
  for (let lon = 0; lon < 360; lon += 18) {
    const lam = (lon * Math.PI) / 180;
    spherePoints.push({
      x: R * Math.cos(phi) * Math.cos(lam),
      y: R * Math.sin(phi),
      z: R * Math.cos(phi) * Math.sin(lam),
    });
  }
}
const LAND = [
  ".............###....................",
  "....########..##........###########.",
  "...##########....####..############.",
  "....#########....#####.###########..",
  ".....########....##############.##..",
  "......######.....#############..#...",
  ".......####......#######.######.#...",
  ".........##.....########..##..##....",
  "..........####....#####...######....",
  "..........#####....####....#####....",
  "...........####....###......####....",
  "...........###.....##.......#####...",
  "...........##.......#........###....",
  "...........##......................#",
  "...........#........................",
  "....................................",
  "..##########################........",
  "####################################",
];
const landPoints: P3[] = [];
LAND.forEach((row, r) => {
  const phi = ((85 - r * 10) * Math.PI) / 180;
  row.split("").forEach((ch, c) => {
    if (ch !== "#") return;
    const lam = ((-180 + c * 10 + 5) * Math.PI) / 180;
    landPoints.push({
      x: R * Math.cos(phi) * Math.cos(lam),
      y: R * Math.sin(phi),
      z: R * Math.cos(phi) * Math.sin(lam),
    });
  });
});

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

  // Globe projection: rotate about the vertical axis, then a fixed tilt.
  const yaw = t * 0.5;
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  const project = (q: P3) => {
    const x1 = q.x * cosY + q.z * sinY;
    const z1 = -q.x * sinY + q.z * cosY;
    const y2 = q.y * cosT - z1 * sinT;
    const z2 = q.y * sinT + z1 * cosT;
    return { sx: GX + x1, sy: GY - y2, front: (R - z2) / (2 * R) };
  };
  const grid = spherePoints.map(project);
  const land = landPoints.map(project);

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
          <circle cx={GX} cy={GY} r={R} fill="none" stroke={ACCENT} strokeWidth="1" opacity="0.35" />
          {grid.map((d, i) => (
            <circle key={i} cx={d.sx} cy={d.sy} r={0.6 + d.front * 0.9} fill={ACCENT} opacity={0.04 + d.front * 0.3} />
          ))}
          {land.map((d, i) => (
            <circle
              key={`l${i}`}
              cx={d.sx}
              cy={d.sy}
              r={0.9 + d.front * 1.7}
              fill={ACCENT}
              opacity={Math.max(0.05, d.front * 1.05 - 0.18)}
            />
          ))}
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
