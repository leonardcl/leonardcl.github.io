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
// Sparks born in the palm's cup rise toward the globe like embers over a fire,
// drifting and flickering, and fade out before they reach it. They are drawn
// on a small canvas centred on the axis, between the hand and the globe, in
// viewBox units; sizes and rise are in CSS px. A fixed pool: a dead ember is
// reborn in place, so nothing is allocated per frame.
const EMBER_BOX = { x: AXIS_X - 40, y: GY + 16, w: 80, h: PALM_Y + 8 - (GY + 16) };
const EMBER_STYLE = {
  left: pct(EMBER_BOX.x, 320), top: pct(EMBER_BOX.y, 330),
  width: pct(EMBER_BOX.w, 320), height: pct(EMBER_BOX.h, 330),
};
const EMBER_TONES = [BLUSH, AMBER, ACCENT];
const TONE_ALPHA = [1, 1, 0.7]; // a solid ultramarine core reads as soot on paper
const FADE_Y = GY + R * 0.6; // fully faded here, just inside the globe's bottom
type Ember = {
  x: number; y: number; rise: number; life: number; age: number; amp: number;
  freq: number; phase: number; wx: number; wv: number; size: number; tone: number; flick: number;
};
/** (Re)birth: a random point in the cup, rising 60-110 px over 2-4 s. */
const spawn = (e: Ember, unit: number, age = 0) => {
  e.x = AXIS_X + (Math.random() + Math.random() - 1) * 20;
  e.y = PALM_Y - 2 - Math.random() * 14;
  e.rise = (60 + Math.random() * 50) / unit;
  e.life = 2 + Math.random() * 2;
  e.age = age * e.life;
  e.amp = 2 + Math.random() * 4;
  e.freq = 1.2 + Math.random() * 1.6;
  e.phase = Math.random() * Math.PI * 2;
  e.wx = 0; e.wv = 0;
  e.size = (1 + Math.random() * 2) / unit;
  const k = Math.random();
  e.tone = k < 0.45 ? 0 : k < 0.85 ? 1 : 2; // mostly blush and amber, a few ultramarine
  e.flick = 5 + Math.random() * 7;
};
/** A soft glow per tone: a solid core about a fifth of its width, fading out. */
const glowSprite = (color: string) => {
  const c = Object.assign(document.createElement("canvas"), { width: 32, height: 32 });
  const g = c.getContext("2d")!, grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, color);
  grad.addColorStop(0.22, color + "E6");
  grad.addColorStop(0.4, color + "59");
  grad.addColorStop(0.7, color + "17");
  grad.addColorStop(1, color + "00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return c;
};
// Reduced motion: a handful of still embers along the column (dx from the
// axis and y in viewBox units, size px, tone, alpha).
const STILL_EMBERS = [
  [-6, 232, 2.4, 0, 0.9], [7, 221, 1.6, 1, 0.85], [-2, 206, 2.2, 1, 0.8],
  [9, 192, 1.4, 0, 0.6], [-10, 181, 1.8, 2, 0.5], [3, 170, 1.2, 1, 0.35],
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
    embers: [] as Ember[], sprites: [] as HTMLCanvasElement[], ek: 1,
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
      ember.width = Math.round(ember.clientWidth * s.dpr);
      ember.height = Math.round(ember.clientHeight * s.dpr);
      s.ek = ember.width / EMBER_BOX.w; // device px per viewBox unit
      s.top = root.getBoundingClientRect().top + window.scrollY;
      s.stillDrawn = false;
    };
    measure();
    s.sprites = EMBER_TONES.map(glowSprite);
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

  // One frame of embers: clear, step each one, draw its glow additively.
  const drawEmbers = (ctx: CanvasRenderingContext2D, dt: number) => {
    const s = m.current, k = s.ek, t = s.t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(k, 0, 0, k, -EMBER_BOX.x * k, -EMBER_BOX.y * k);
    ctx.globalCompositeOperation = "lighter";
    if (still) {
      for (const [dx, y, size, tone, a] of STILL_EMBERS) {
        const d = (size * 4.5) / s.unit;
        ctx.globalAlpha = a * TONE_ALPHA[tone];
        ctx.drawImage(s.sprites[tone], AXIS_X + dx - d / 2, y - d / 2, d, d);
      }
      return;
    }
    for (const e of s.embers) {
      e.age += dt;
      if (e.age >= e.life) spawn(e, s.unit);
      // a little random wander on top of the sine drift, held near the axis
      e.wv += ((Math.random() - 0.5) * 40 - e.wv * 1.5) * dt;
      e.wx = Math.max(-8, Math.min(8, e.wx + e.wv * dt));
      const p = e.age / e.life;
      const y = e.y - e.rise * p * (0.75 + 0.25 * p); // lingers over the coals, then lifts
      const x = e.x + e.amp * Math.sin(e.freq * e.age + e.phase) * (0.3 + p) + e.wx;
      const near = Math.min(1, Math.max(0, (y - FADE_Y) / 28));
      const flicker = 0.62 + 0.38 * (0.6 * Math.sin(e.flick * t + e.phase) + 0.4 * Math.sin(2.3 * e.flick * t + 2 * e.phase));
      // in quickly, then cooling all the way up; gone before the globe
      const a = Math.min(1, p / 0.08) * Math.min((1 - p) ** 0.6, near) * flicker * TONE_ALPHA[e.tone];
      if (a <= 0.01) continue;
      const d = e.size * 4.5 * (1 - 0.35 * p); // shrinks a little as it cools
      ctx.globalAlpha = a;
      ctx.drawImage(s.sprites[e.tone], x - d / 2, y - d / 2, d, d);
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
