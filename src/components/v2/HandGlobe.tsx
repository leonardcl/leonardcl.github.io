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

// ── One axis ──
// The hand sits at HAND_AT in the stage. Seen side-on, its cup opens between
// the thumb tip (joint 4) and the index fingertip (joint 8): the globe, the
// ring, the beam, the rising bits and the scroll lift all share that x.
const HAND_AT = { x: 25, y: 28 };
const joint = (i: number) => [HAND_JOINTS[i][0] + HAND_AT.x, HAND_JOINTS[i][1] + HAND_AT.y] as const;
const AXIS_X = (joint(4)[0] + joint(8)[0]) / 2;
const GX = AXIS_X; // globe centre
const GY = 100;
const PALM_Y = 242; // the top of the hand under the cup: the beam's source
// The ring floats at the cup's rim, midway between the globe's bottom and the
// thumb tip, so the thumb never reaches it; 0.7 of the globe's width.
const RING_Y = (GY + R + joint(4)[1]) / 2;
const RING_RX = 0.7 * R;
const RING_RY = 7;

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

// Bits of the hand lift off the palm inside the beam and converge on the
// globe; some turn into a digit mid-flight. x0 is where each leaves the palm,
// x1 where it meets the globe, both as offsets from the axis.
const BITS = [
  { x0: -16, x1: -3, delay: 0, size: 3.2, tone: ACCENT },
  { x0: 9, x1: 2, delay: 0.6, size: 2.6, tone: BLUSH, digit: "1" },
  { x0: -4, x1: -1, delay: 1.2, size: 3.6, tone: ACCENT },
  { x0: 17, x1: 3, delay: 1.8, size: 2.8, tone: ACCENT, digit: "0" },
  { x0: -10, x1: -2, delay: 2.4, size: 2.4, tone: BLUSH },
  { x0: 4, x1: 1, delay: 3.0, size: 3.0, tone: ACCENT, digit: "1" },
  { x0: -19, x1: -3, delay: 3.6, size: 2.6, tone: ACCENT },
  { x0: 13, x1: 2, delay: 4.2, size: 3.2, tone: BLUSH, digit: "0" },
];
const BIT_FROM = PALM_Y - 4; // where the bits leave the hand
const BIT_RISE = GY + R + 2 - BIT_FROM; // up to the globe's bottom (negative)

// The beam: a soft funnel of light from the palm into the globe, a wide
// cone and a bright core, both fading toward their sides (a mask).
const BEAM_TOP = GY + R * 0.85;
const cone = (bottom: number, top: number) =>
  `${AXIS_X - bottom},${PALM_Y} ${AXIS_X + bottom},${PALM_Y} ${AXIS_X + top},${BEAM_TOP} ${AXIS_X - top},${BEAM_TOP}`;

// The globe's box in the stage, in viewBox units: the canvas is 140 units
// square around the globe's centre, so the atmosphere fits round the globe.
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const GLOBE_BOX = { left: pct(GX - 70, 320), top: pct(GY - 70, 330), width: pct(140, 320) };
const GLOBE_ORIGIN = `${pct(GX, 320)} ${pct(GY, 330)}`;
const BEAM_ORIGIN = `${pct(AXIS_X, 320)} ${pct(PALM_Y, 330)}`;
const SPIN = 0.25; // rad/s at rest
const SPIN_HOVER = 0.07; // hovering slows it down
const RISE = 64; // px the globe starts below its place, inside the palm
// Pointer parallax depth per layer, px at the footer's edge. The ring moves
// sideways with the globe so it stays centred under it, and up and down with
// the hand so it keeps its distance from the thumb; the beam is skewed to
// join the two.
const DEPTH = { globe: 14, hand: 4 };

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
  const levRef = useRef<SVGSVGElement>(null);
  const beamRef = useRef<SVGSVGElement>(null);
  const handRef = useRef<SVGSVGElement>(null);
  const satRef = useRef<SVGCircleElement>(null);

  // Motion state lives in a ref: the frame loop writes transforms directly,
  // so React never re-renders per frame.
  const m = useRef({
    t: 0, yaw: START_YAW, spinV: SPIN, hover: false, fine: false,
    drag: null as null | { x: number; last: number; v: number }, dragged: false,
    px: { x: 0, v: 0 }, py: { x: 0, v: 0 }, target: { x: 0, y: 0 },
    rise: { x: 1, v: 0 }, top: 0, side: 0, dpr: 1, unit: 1, stillDrawn: false,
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
      s.unit = canvas.clientWidth / 140; // CSS px per viewBox unit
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
        for (const el of [globeRef.current, orbitRef.current, levRef.current, beamRef.current, handRef.current]) {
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
    // As the globe rises out of the palm, the ring and the beam fade in.
    const lit = (Math.max(0, 1 - r * 1.6)).toFixed(3);
    if (levRef.current) {
      levRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${hy.toFixed(2)}px, 0)`;
      levRef.current.style.opacity = lit;
    }
    if (beamRef.current) {
      // Base on the palm (hand offset), top on the globe (globe offset).
      const h = (PALM_Y - GY) * s.unit;
      beamRef.current.style.transform = `matrix(1, 0, ${((hx - gx) / h).toFixed(4)}, ${(1 - (gy - hy) / h).toFixed(4)}, ${hx.toFixed(2)}, ${hy.toFixed(2)})`;
      beamRef.current.style.opacity = lit;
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
              <stop offset="0%" stopColor={ACCENT} stopOpacity="0.22" />
              <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* where the beam leaves the palm */}
          <ellipse cx={AXIS_X} cy={PALM_Y + 2} rx={34} ry={8} fill="url(#palmGlow)" />
          {/* ── The hand ── */}
          <g transform={`translate(${HAND_AT.x} ${HAND_AT.y})`}>
            <StippleHand />
          </g>
        </svg>

        {/* the beam: from the palm up into the globe */}
        <svg
          ref={beamRef}
          viewBox="0 0 320 330"
          className="parallax-layer pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          style={{ transformOrigin: BEAM_ORIGIN }}
          aria-hidden
        >
          <defs>
            <linearGradient id="beamFade" gradientUnits="userSpaceOnUse" x1="0" y1={PALM_Y} x2="0" y2={BEAM_TOP}>
              <stop offset="0" stopColor={ACCENT} stopOpacity="0" />
              <stop offset="0.1" stopColor={ACCENT} stopOpacity="1" />
              <stop offset="0.55" stopColor={ACCENT} stopOpacity="0.7" />
              <stop offset="0.88" stopColor={ACCENT} stopOpacity="0.45" />
              <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
            </linearGradient>
            {/* soft sides: the cone fades out toward its edges */}
            <linearGradient id="beamSides">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="beamEdge" maskUnits="userSpaceOnUse" x={AXIS_X - 30} y={BEAM_TOP} width="60" height={PALM_Y - BEAM_TOP}>
              <rect x={AXIS_X - 30} y={BEAM_TOP} width="60" height={PALM_Y - BEAM_TOP} fill="url(#beamSides)" />
            </mask>
          </defs>
          <g mask="url(#beamEdge)">
            <polygon points={cone(28, 14)} fill="url(#beamFade)" opacity="0.2" />
            <polygon points={cone(9, 5)} fill="url(#beamFade)" opacity="0.12" />
          </g>
        </svg>

        {/* the levitation ring and the bits rising through it */}
        <svg ref={levRef} viewBox="0 0 320 330" className="parallax-layer pointer-events-none absolute inset-0 w-full h-full overflow-visible" aria-hidden>
          {/* back half of the ring, behind the bits */}
          <path
            className="lev-ring"
            d={`M ${AXIS_X - RING_RX} ${RING_Y} A ${RING_RX} ${RING_RY} 0 0 1 ${AXIS_X + RING_RX} ${RING_Y}`}
            fill="none"
            stroke={BLUSH}
            strokeWidth="1"
            opacity="0.35"
            style={{ transformOrigin: `${AXIS_X}px ${RING_Y}px` }}
          />
          {BITS.map((b, i) => {
            const style = {
              "--x0": `${b.x0}px`,
              "--x1": `${b.x1}px`,
              "--rise": `${BIT_RISE}px`,
              "--still": 0.15 + (0.7 * i) / (BITS.length - 1),
              animationDelay: `${b.delay}s`,
            } as React.CSSProperties;
            const square = (cls?: string) => (
              <rect className={cls} x={AXIS_X - b.size / 2} y={BIT_FROM - b.size / 2} width={b.size} height={b.size} fill={b.tone} />
            );
            return (
              <g key={i} className="beam-bit" style={style}>
                {b.digit ? (
                  <>
                    {square("morph-square")}
                    <text
                      className="morph-digit"
                      x={AXIS_X}
                      y={BIT_FROM}
                      fill={b.tone}
                      fontFamily="JetBrains Mono, ui-monospace, monospace"
                      fontSize={b.size + 4.5}
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {b.digit}
                    </text>
                  </>
                ) : (
                  square()
                )}
              </g>
            );
          })}
          {/* front half of the ring, over the bits */}
          <path
            className="lev-ring lev-ring-front"
            d={`M ${AXIS_X - RING_RX} ${RING_Y} A ${RING_RX} ${RING_RY} 0 0 0 ${AXIS_X + RING_RX} ${RING_Y}`}
            fill="none"
            stroke={BLUSH}
            strokeWidth="1.3"
            opacity="0.8"
            style={{ transformOrigin: `${AXIS_X}px ${RING_Y}px` }}
          />
          {/* a fainter ring pulses outward from it */}
          <ellipse className="lev-pulse" cx={AXIS_X} cy={RING_Y} rx={RING_RX} ry={RING_RY} fill="none" stroke={BLUSH} strokeWidth="0.8" />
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
