import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  prefersReducedMotion,
  useFrameWhileVisible,
  useStopOnReducedMotion,
} from "./useFrameWhileVisible";
import { HAND_DOTS, HAND_JOINTS } from "./handStipple";
import { drawGlobe, START_YAW } from "./globeCanvas";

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
const AMBER = "#E07000"; // embers only: a warm amber that still reads on paper

const R = 56; // globe radius

// ── One axis ──
// The hand sits at HAND_AT in the stage. Seen side-on, its cup opens between
// the thumb tip (joint 4) and the index fingertip (joint 8): the globe, the
// embers and the scroll lift all share that x.
const HAND_AT = { x: 25, y: 28 };
const joint = (i: number) => [HAND_JOINTS[i][0] + HAND_AT.x, HAND_JOINTS[i][1] + HAND_AT.y] as const;
const AXIS_X = (joint(4)[0] + joint(8)[0]) / 2;
const GX = AXIS_X; // globe centre
const GY = 100;
const PALM_Y = 242; // the top of the hand under the cup: where the embers are born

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

// The globe's box in the stage, in viewBox units: the canvas is 140 units
// square around the globe's centre, so the atmosphere fits round the globe.
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const GLOBE_BOX = { left: pct(GX - 70, 320), top: pct(GY - 70, 330), width: pct(140, 320) };
const GLOBE_ORIGIN = `${pct(GX, 320)} ${pct(GY, 330)}`;
const SPIN = 0.25; // rad/s at rest
const SPIN_HOVER = 0.07; // hovering slows it down
const RISE = 64; // px the globe starts below its place, inside the palm
// Pointer parallax depth per layer, px at the footer's edge. The embers move
// sideways with the globe, so they keep rising under its centre, and up and
// down with the hand, so they keep leaving the cup.
const DEPTH = { globe: 14, hand: 4 };

// ── Embers ──
// Pixel embers born in the palm's cup swirl up toward the globe: each rises on
// a helix round the axis (1 to 1.5 turns on the way up) through a funnel that
// opens upward, narrow in the cup and about the globe's width at the top, and
// fades out just below the globe's lower edge. Pixels grow as they rise (2 px
// in the cup, 3 or 4 near the globe); the front of the swirl is larger and
// brighter, the back smaller and dimmer; a few turn into a 0 or 1 for a
// moment. They are drawn as crisp squares on a canvas centred on the axis,
// between the hand and the globe, snapped to a 2 px grid; the maths is in
// viewBox units, sizes and rise in CSS px. A fixed pool: a dead ember is
// reborn in place, so nothing is allocated per frame.
const TOP_Y = GY + R + 2; // just below the globe's lower edge: every ember is gone by here
const EMBER_BOX = { x: AXIS_X - 72, y: TOP_Y - 16, w: 144, h: PALM_Y + 8 - (TOP_Y - 16) };
const EMBER_STYLE = {
  left: pct(EMBER_BOX.x, 320), top: pct(EMBER_BOX.y, 330),
  width: pct(EMBER_BOX.w, 320), height: pct(EMBER_BOX.h, 330),
  imageRendering: "pixelated" as const,
};
const EMBER_TONES = [BLUSH, AMBER, ACCENT];
const TONE_ALPHA = [1, 1, 0.7]; // a solid ultramarine square reads as soot on paper
const GLYPH_FONT = (px: number) => `600 ${px}px "JetBrains Mono", ui-monospace, monospace`;
type Ember = {
  y: number; rise: number; life: number; age: number; // rises from y (viewBox units) over life (s)
  a0: number; turns: number; r0: number; rTop: number; // helix: start angle, turns, radius in the cup and at the top
  jf: number; phase: number; wx: number; wv: number; // jitter, so it is not a perfect spring
  big: number; tone: number; flick: number;
  glyph: string; g0: number; // "0" or "1" (or none), shown from g0 of its life for 0.18 of it
};
/** (Re)birth: a random point in the cup, rising 60-110 px over 2-4 s. */
const spawn = (e: Ember, unit: number, age = 0) => {
  e.y = PALM_Y - 2 - Math.random() * 14;
  e.rise = (60 + Math.random() * 50) / unit;
  e.life = 2 + Math.random() * 2;
  e.age = age * e.life;
  e.a0 = Math.random() * Math.PI * 2;
  e.turns = 1 + Math.random() * 0.5;
  e.r0 = 3 + Math.random() * 6;
  e.rTop = R * (0.8 + Math.random() * 0.25);
  e.jf = 2 + Math.random() * 3;
  e.phase = Math.random() * Math.PI * 2;
  e.wx = 0; e.wv = 0;
  e.big = Math.random() * 0.5;
  const k = Math.random();
  e.tone = k < 0.45 ? 0 : k < 0.85 ? 1 : 2; // mostly blush and amber, a few ultramarine
  e.flick = 5 + Math.random() * 7;
  e.glyph = Math.random() < 0.2 ? (Math.random() < 0.5 ? "0" : "1") : "";
  e.g0 = 0.2 + Math.random() * 0.4;
};
// Reduced motion: a handful of still pixels up the funnel (dx from the
// axis and y in viewBox units, size px, tone, alpha).
const STILL_EMBERS = [
  [-3, 232, 2, 0, 0.9], [5, 220, 2, 1, 0.9], [-11, 206, 3, 1, 0.85],
  [17, 192, 3, 0, 0.8], [-27, 178, 3, 2, 0.7], [38, 166, 4, 1, 0.65],
];

/** A spring toward a target: x, v and one step. */
const spring = (s: { x: number; v: number }, target: number, dt: number, k = 90, d = 16) => {
  s.v += ((target - s.x) * k - s.v * d) * dt;
  s.x += s.v * dt;
};

const HandGlobe = () => {
  const [still, setStill] = useState(false);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => setStill(prefersReducedMotion()), []);
  useStopOnReducedMotion(() => setStill(true));

  const rootRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const emberRef = useRef<HTMLCanvasElement>(null);
  const handRef = useRef<SVGSVGElement>(null);
  const satRef = useRef<SVGCircleElement>(null);

  // Motion state lives in a ref: the frame loop writes transforms directly,
  // so React never re-renders per frame.
  const m = useRef({
    t: 0, yaw: START_YAW, spinV: SPIN, hover: false, fine: false,
    drag: null as null | { x: number; last: number; v: number }, dragged: false,
    px: { x: 0, v: 0 }, py: { x: 0, v: 0 }, target: { x: 0, y: 0 },
    rise: { x: 1, v: 0 }, top: 0, side: 0, dpr: 1, unit: 1, stillDrawn: false,
    embers: [] as Ember[], ek: 1,
  });

  // Size the canvas to its box and the screen's pixel density; cache the
  // footer's page offset for the scroll-linked rise (no layout reads per frame).
  useEffect(() => {
    const canvas = canvasRef.current!, root = rootRef.current!, ember = emberRef.current!;
    const s = m.current;
    s.fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const measure = () => {
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.side = Math.round(canvas.clientWidth * s.dpr);
      canvas.width = canvas.height = s.side;
      s.unit = canvas.clientWidth / 140; // CSS px per viewBox unit
      // whole device px per CSS px, so the squares land on device pixels
      s.ek = Math.max(1, Math.round(window.devicePixelRatio || 1));
      ember.width = Math.round(ember.clientWidth * s.ek);
      ember.height = Math.round(ember.clientHeight * s.ek);
      s.top = root.getBoundingClientRect().top + window.scrollY;
      s.stillDrawn = false;
    };
    measure();
    // Fewer on phones; born at random ages so they never start as one burst.
    s.embers = Array.from({ length: window.innerWidth < 640 ? 22 : 40 }, () => {
      const e = {} as Ember;
      spawn(e, s.unit, Math.random());
      return e;
    });
    const reduce = prefersReducedMotion();
    if (!reduce) {
      const p = (window.scrollY + window.innerHeight - s.top) / (window.innerHeight * 0.55);
      s.rise.x = Math.min(1, Math.max(0, p));
    }
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    // Pointer parallax across the whole footer (fine pointers only).
    const footer = root.closest("footer") ?? root;
    let rect = footer.getBoundingClientRect();
    const enter = () => { rect = footer.getBoundingClientRect(); };
    const move = (e: PointerEvent) => {
      if (!s.fine) return;
      s.target.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      s.target.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const leave = () => { s.target.x = 0; s.target.y = 0; };
    footer.addEventListener("pointerenter", enter as EventListener);
    footer.addEventListener("pointermove", move as EventListener);
    footer.addEventListener("pointerleave", leave as EventListener);
    return () => {
      ro.disconnect();
      footer.removeEventListener("pointerenter", enter as EventListener);
      footer.removeEventListener("pointermove", move as EventListener);
      footer.removeEventListener("pointerleave", leave as EventListener);
    };
  }, []);

  // One frame of embers: clear, step each one, draw it as a square pixel (or
  // a glyph) on a 2 px grid, with a faint square halo. Plain stacking: adding
  // two half-transparent colours turns muddy brown on the paper.
  const drawEmbers = (ctx: CanvasRenderingContext2D, dt: number) => {
    const s = m.current, u = s.unit, t = s.t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(s.ek, 0, 0, s.ek, 0, 0); // CSS px
    ctx.imageSmoothingEnabled = false;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const pixel = (x: number, y: number, size: number, tone: number, a: number, glyph = "") => {
      const cx = Math.round(((x - EMBER_BOX.x) * u) / 2) * 2, cy = Math.round(((y - EMBER_BOX.y) * u) / 2) * 2;
      const h = size >> 1;
      ctx.fillStyle = EMBER_TONES[tone];
      if (glyph) {
        ctx.font = GLYPH_FONT(size + 4);
        ctx.globalAlpha = a;
        ctx.fillText(glyph, cx, cy);
        return;
      }
      ctx.globalAlpha = a * 0.16;
      ctx.fillRect(cx - h - 1, cy - h - 1, size + 2, size + 2);
      ctx.globalAlpha = a;
      ctx.fillRect(cx - h, cy - h, size, size);
    };
    if (still) {
      for (const [dx, y, size, tone, a] of STILL_EMBERS) pixel(AXIS_X + dx, y, size, tone, a * TONE_ALPHA[tone]);
      return;
    }
    for (const e of s.embers) {
      e.age += dt;
      if (e.age >= e.life) spawn(e, u);
      e.wv += ((Math.random() - 0.5) * 24 - e.wv * 1.5) * dt;
      e.wx = Math.max(-3, Math.min(3, e.wx + e.wv * dt));
      const p = e.age / e.life;
      const rise = e.y - e.rise * p * (0.75 + 0.25 * p); // lingers over the coals, then lifts
      // The funnel by height: narrow in the cup, opening to the globe's width.
      const q = Math.min(1, Math.max(0, (e.y - rise) / (e.y - TOP_Y)));
      const r = (e.r0 + (e.rTop - e.r0) * q ** 1.3) * (1 + 0.12 * Math.sin(e.jf * e.age + e.phase));
      const ang = e.a0 + e.turns * Math.PI * 2 * p;
      const depth = Math.sin(ang); // 1 in front, -1 behind
      const x = AXIS_X + r * Math.cos(ang) + e.wx;
      const y = rise + r * depth * 0.15; // seen a little from above: the front of the swirl sits lower
      const near = Math.min(1, Math.max(0, (y - TOP_Y) / 14));
      const flicker = 0.6 * Math.sin(e.flick * t + e.phase) + 0.4 * Math.sin(2.3 * e.flick * t + 2 * e.phase);
      // brighter in front, flickering; solid enough to read as a pixel
      const bright = 0.72 + 0.18 * depth + 0.1 * flicker;
      // in quickly, out at the end of its life or just below the globe
      const a = Math.min(1, p / 0.08, (1 - p) / 0.25, near) * bright * TONE_ALPHA[e.tone];
      if (a <= 0.01) continue;
      // 2 px in the cup, 3 or 4 near the globe; larger in front, smaller behind
      const size = Math.max(2, Math.min(4, Math.round(2 + q * (1.6 + e.big) + depth * 0.6 * Math.min(1, 2 * q))));
      pixel(x, y, size, e.tone, a, e.glyph && p >= e.g0 && p < e.g0 + 0.18 ? e.glyph : "");
    }
  };

  // Runs only while the footer is on screen; reduced motion draws one still frame.
  useFrameWhileVisible(rootRef, (dt) => {
    const s = m.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const ectx = emberRef.current?.getContext("2d");
    if (!ctx || !ectx || !s.side) return;
    if (still) {
      if (!s.stillDrawn) {
        drawGlobe(ctx, s.side, START_YAW, 0, false);
        drawEmbers(ectx, 0);
        s.stillDrawn = true;
        setDrawn(true);
        for (const el of [globeRef.current, orbitRef.current, emberRef.current, handRef.current]) {
          if (el) { el.style.transform = ""; el.style.opacity = ""; }
        }
      }
      return;
    }
    s.t += dt;
    // Spin: eases toward its rest speed (slower on hover); a drag sets it directly.
    if (!s.drag) {
      s.spinV += ((s.hover ? SPIN_HOVER : SPIN) - s.spinV) * Math.min(1, dt * 2.2);
      s.yaw -= s.spinV * dt;
    }
    drawGlobe(ctx, s.side, s.yaw, s.t, true);
    drawEmbers(ectx, dt);
    if (!drawn) setDrawn(true);

    // Satellite.
    const a = s.t * 0.9;
    satRef.current?.setAttribute("cx", String(GX + (R + 24) * Math.cos(a)));
    satRef.current?.setAttribute("cy", String(GY + 16 * Math.sin(a)));

    // Springs: pointer parallax and the scroll-linked rise out of the palm.
    spring(s.px, s.target.x, dt);
    spring(s.py, s.target.y, dt);
    const p = (window.scrollY + window.innerHeight - s.top) / (window.innerHeight * 0.55);
    spring(s.rise, Math.min(1, Math.max(0, p)), dt, 60, 11);
    const r = 1 - s.rise.x; // 0 settled, 1 inside the palm
    const gx = s.px.x * DEPTH.globe, gy = s.py.x * DEPTH.globe;
    const hx = s.px.x * DEPTH.hand, hy = s.py.x * DEPTH.hand;
    const globe = `translate3d(${gx.toFixed(2)}px, ${(gy + r * RISE).toFixed(2)}px, 0) scale(${(1 - r * 0.3).toFixed(3)})`;
    if (globeRef.current) globeRef.current.style.transform = globe;
    if (orbitRef.current) orbitRef.current.style.transform = globe;
    if (handRef.current) handRef.current.style.transform = `translate3d(${hx.toFixed(2)}px, ${hy.toFixed(2)}px, 0)`;
    // As the globe rises out of the palm, the embers fade in.
    if (emberRef.current) {
      emberRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${hy.toFixed(2)}px, 0)`;
      emberRef.current.style.opacity = (Math.max(0, 1 - r * 1.6)).toFixed(3);
    }
  });

  // Drag to spin (fine pointers): a drag never follows the link.
  const onPointerDown = (e: React.PointerEvent) => {
    const s = m.current;
    if (still || !s.fine || e.button !== 0) return;
    s.drag = { x: e.clientX, last: performance.now(), v: 0 };
    s.dragged = false;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = m.current, d = s.drag;
    if (!d) return;
    const now = performance.now(), dx = e.clientX - d.x;
    if (Math.abs(dx) > 3) s.dragged = true;
    const turn = dx * 0.012;
    s.yaw += turn;
    d.v = -turn / Math.max(0.008, (now - d.last) / 1000);
    d.x = e.clientX; d.last = now;
  };
  const onPointerUp = () => {
    const s = m.current;
    if (!s.drag) return;
    s.spinV = Math.max(-6, Math.min(6, s.drag.v)); // inertia, easing back to the rest spin
    s.drag = null;
  };

  return (
    <Link viewTransition
      ref={rootRef}
      to="/play-the-air"
      aria-label="Play the air: a hand-tracking demo"
      draggable={false}
      onClickCapture={(e) => {
        if (m.current.dragged) { e.preventDefault(); m.current.dragged = false; }
      }}
      className="hand-globe group relative block w-full max-w-[360px] mx-auto select-none"
    >
      <div className="relative w-full aspect-[320/330]">
        <svg ref={handRef} viewBox="0 0 320 330" className="parallax-layer absolute inset-0 w-full h-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="palmGlow">
              <stop offset="0%" stopColor={AMBER} stopOpacity="0.16" />
              <stop offset="55%" stopColor={BLUSH} stopOpacity="0.06" />
              <stop offset="100%" stopColor={BLUSH} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* a faint warm glow where the embers leave the palm */}
          <ellipse cx={AXIS_X} cy={PALM_Y + 2} rx={34} ry={8} fill="url(#palmGlow)" />
          {/* ── The hand ── */}
          <g transform={`translate(${HAND_AT.x} ${HAND_AT.y})`}>
            <StippleHand />
          </g>
        </svg>

        {/* the embers: from the palm's cup up toward the globe */}
        <canvas ref={emberRef} className="ember-layer parallax-layer pointer-events-none absolute" style={EMBER_STYLE} aria-hidden />

        {/* ── The globe: a canvas; the server sends a still image of its first frame ── */}
        <div ref={globeRef} className="parallax-layer absolute aspect-square" style={GLOBE_BOX}>
          <div
            className="globe-float relative w-full h-full"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerEnter={() => (m.current.hover = true)}
            onPointerLeave={() => (m.current.hover = false)}
          >
            <img
              src="/globe-still.webp"
              alt=""
              width={280}
              height={280}
              draggable={false}
              className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${drawn ? "opacity-0" : "opacity-100"}`}
            />
            <canvas ref={canvasRef} className="globe-canvas absolute inset-0 w-full h-full" />
          </div>
        </div>

        {/* the dashed orbit and its satellite, over the globe; moves exactly as the globe does */}
        <div ref={orbitRef} className="parallax-layer pointer-events-none absolute inset-0" style={{ transformOrigin: GLOBE_ORIGIN }}>
          <svg viewBox="0 0 320 330" className="globe-float w-full h-full overflow-visible" aria-hidden>
            <g transform={`rotate(-14 ${GX} ${GY})`}>
              <ellipse cx={GX} cy={GY} rx={R + 24} ry={16} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
              <circle ref={satRef} cx={GX + R + 24} cy={GY} r="2.4" fill={BLUSH} />
            </g>
          </svg>
        </div>
      </div>

      <span className="mt-1 block text-center font-mono text-[11px] text-inkmuted group-hover:text-accent transition-colors">
        play the air · track your own hand →
      </span>
    </Link>
  );
};

export default HandGlobe;
