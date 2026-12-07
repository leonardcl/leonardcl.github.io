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

const R = 56; // globe radius
const GX = 150; // globe centre
const GY = 110;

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

// The globe's box in the stage, in viewBox units (centre 150,110; the canvas
// is 140 units square so the atmosphere fits around the 56-unit globe).
const GLOBE_BOX = { left: `${(80 / 320) * 100}%`, top: `${(40 / 330) * 100}%`, width: `${(140 / 320) * 100}%` };
const SPIN = 0.25; // rad/s at rest
const SPIN_HOVER = 0.07; // hovering slows it down
const RISE = 64; // px the globe starts below its place, inside the palm
// Pointer parallax depth per layer, px at the footer's edge.
const DEPTH = { globe: 14, ring: 9, risers: 6, hand: 4 };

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
  const ringRef = useRef<HTMLDivElement>(null);
  const risersRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<SVGSVGElement>(null);
  const satRef = useRef<SVGCircleElement>(null);

  // Motion state lives in a ref: the frame loop writes transforms directly,
  // so React never re-renders per frame.
  const m = useRef({
    t: 0, yaw: START_YAW, spinV: SPIN, hover: false, fine: false,
    drag: null as null | { x: number; last: number; v: number }, dragged: false,
    px: { x: 0, v: 0 }, py: { x: 0, v: 0 }, target: { x: 0, y: 0 },
    rise: { x: 1, v: 0 }, top: 0, side: 0, dpr: 1, stillDrawn: false,
  });

  // Size the canvas to its box and the screen's pixel density; cache the
  // footer's page offset for the scroll-linked rise (no layout reads per frame).
  useEffect(() => {
    const canvas = canvasRef.current!, root = rootRef.current!;
    const s = m.current;
    s.fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const measure = () => {
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.side = Math.round(canvas.clientWidth * s.dpr);
      canvas.width = canvas.height = s.side;
      s.top = root.getBoundingClientRect().top + window.scrollY;
      s.stillDrawn = false;
    };
    measure();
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

  // Runs only while the footer is on screen; reduced motion draws one still frame.
  useFrameWhileVisible(rootRef, (dt) => {
    const s = m.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !s.side) return;
    if (still) {
      if (!s.stillDrawn) {
        drawGlobe(ctx, s.side, START_YAW, 0, false);
        s.stillDrawn = true;
        setDrawn(true);
        for (const el of [globeRef.current, ringRef.current, risersRef.current, handRef.current]) if (el) el.style.transform = "";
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
    const at = (d: number, extra = "") => `translate3d(${(s.px.x * d).toFixed(2)}px, ${(s.py.x * d).toFixed(2)}px, 0)${extra}`;
    const lift = `translate3d(0, ${(r * RISE).toFixed(2)}px, 0) scale(${(1 - r * 0.3).toFixed(3)})`;
    if (globeRef.current) globeRef.current.style.transform = at(DEPTH.globe, " " + lift);
    if (ringRef.current) ringRef.current.style.transform = at(DEPTH.ring, " " + lift);
    if (risersRef.current) risersRef.current.style.transform = at(DEPTH.risers);
    if (handRef.current) handRef.current.style.transform = at(DEPTH.hand);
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
    <Link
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
              <stop offset="0%" stopColor={ACCENT} stopOpacity="0.16" />
              <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* light the globe throws onto the palm */}
          <ellipse cx={GX - 8} cy={262} rx={70} ry={18} fill="url(#palmGlow)" />
          {/* levitation ring between palm and globe */}
          <ellipse className="lev-ring" cx={GX - 12} cy={206} rx={34} ry={7} fill="none" stroke={BLUSH} strokeWidth="1.2" opacity="0.6" />
          {/* ── The hand ── */}
          <g transform="translate(25 28)">
            <StippleHand />
          </g>
        </svg>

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

        {/* the dashed orbit and its satellite, over the globe */}
        <div ref={ringRef} className="parallax-layer pointer-events-none absolute inset-0">
          <svg viewBox="0 0 320 330" className="globe-float w-full h-full overflow-visible" aria-hidden>
            <g transform={`rotate(-14 ${GX} ${GY})`}>
              <ellipse cx={GX} cy={GY} rx={R + 24} ry={16} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
              <circle ref={satRef} cx={GX + R + 24} cy={GY} r="2.4" fill={BLUSH} />
            </g>
          </svg>
        </div>
      </div>

      {/* pixels lift off the palm toward the globe; some turn into digits */}
      <div ref={risersRef} className="parallax-layer pointer-events-none absolute inset-x-0 top-[72%]" aria-hidden>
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
