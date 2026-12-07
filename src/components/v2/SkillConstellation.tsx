import { RefObject, useEffect, useRef, useState } from "react";
import { prefersReducedMotion, useFrameWhileVisible } from "./useFrameWhileVisible";

/**
 * The skill constellation — in 3D.
 * A point cloud of skills revolving with real perspective depth.
 * - Far nodes shrink and soften but NEVER disappear (clamped fade).
 * - All motion is eased: rotation speed, hover slow-down, drag inertia.
 * - Grab and throw it: drag spins the cloud, then it glides and
 *   settles back into its idle rotation. Cursor tilt still applies.
 */

type Node3D = {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  big?: boolean;
};

const SPREAD = 1.28; // overall size of the cloud
const nodes: Node3D[] = [
  { id: "ml", label: "Machine Learning", x: 0, y: -40, z: 60, big: true },
  { id: "rl", label: "Reinforcement Learning", x: -130, y: -120, z: -20 },
  { id: "cv", label: "Computer Vision", x: 130, y: -130, z: 30 },
  { id: "robotics", label: "Robotics", x: 165, y: 10, z: -60, big: true },
  { id: "llm", label: "LLM · RAG", x: 60, y: 60, z: 110 },
  { id: "python", label: "Python", x: -110, y: 20, z: 80, big: true },
  { id: "ts", label: "TypeScript", x: -160, y: 130, z: -40 },
  { id: "iot", label: "IoT · Embedded", x: 20, y: 165, z: -90 },
  { id: "ros", label: "ROS2", x: 150, y: 130, z: 60 },
  { id: "pytorch", label: "PyTorch", x: -60, y: -160, z: 100 },
  { id: "pomdp", label: "POMDP", x: -190, y: -50, z: -110 },
  { id: "gazebo", label: "Gazebo", x: 230, y: -60, z: -130 },
  { id: "react", label: "React", x: -230, y: 90, z: 40 },
  { id: "cpp", label: "C · C++", x: 90, y: 230, z: 20 },
  { id: "docker", label: "Docker", x: -40, y: 90, z: -170 },
].map((n) => ({ ...n, x: n.x * SPREAD, y: n.y * SPREAD, z: n.z * SPREAD }));

const edges: [string, string][] = [
  ["ml", "rl"],
  ["ml", "cv"],
  ["ml", "llm"],
  ["ml", "python"],
  ["rl", "python"],
  ["cv", "robotics"],
  ["robotics", "ros"],
  ["llm", "python"],
  ["python", "ts"],
  ["python", "iot"],
  ["iot", "ros"],
  ["robotics", "llm"],
  ["pytorch", "ml"],
  ["pytorch", "rl"],
  ["pomdp", "rl"],
  ["gazebo", "robotics"],
  ["gazebo", "ros"],
  ["react", "ts"],
  ["cpp", "iot"],
  ["cpp", "robotics"],
  ["docker", "python"],
  ["docker", "llm"],
];

const INK = "#191918";
const MUTED = "#6B6A64";
const LINE = "#D9D7CD";
const ACCENT = "#3538CD";
const BLUSH = "#D6336C";

const CX = 260;
const CY = 250;
const FOV = 780; // higher = gentler perspective; far nodes stay readable

// Depth fade floors — far things get quiet, never gone
const MIN_OPACITY = 0.38;
const MIN_EDGE_OPACITY = 0.25;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Pointer = { x: number; y: number };

/** `pointer` is the cursor position over the hero in [-1, 1], written by the
 *  hero on mousemove; read here every frame, so moving the mouse never
 *  re-renders the hero. */
const SkillConstellation = ({ pointer }: { pointer: RefObject<Pointer> }) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [, setFrame] = useState(0);
  // Entrance cascade plays once; afterwards animation classes are removed.
  // (Depth sorting reorders the DOM, which would restart CSS animations —
  //  that was the "node vanishes then pops back" bug.)
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), 3300); // after the last edge finishes drawing
    return () => clearTimeout(timer);
  }, []);

  const reduceMotion = useRef(prefersReducedMotion()).current;
  // Animation state lives in refs — updated every frame, eased, never jumps
  const anim = useRef({
    t: 0, // idle rotation angle
    speed: reduceMotion ? 0 : 1, // eased toward target (1 idle, ~0 when inspecting)
    dragYaw: 0, // extra rotation from dragging
    dragPitch: 0,
    velYaw: 0, // inertia after release
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    ox: 0, // cursor tilt, eased toward the pointer so it trails with weight
    oy: 0,
    mx: -1e4, // cursor in viewBox units, for brightening nearby nodes
    my: -1e4,
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef<string | null>(null);
  hoveredRef.current = hovered;

  // Runs only while the cloud is on screen: it is display:none below lg and
  // stops once the hero has been scrolled past.
  useFrameWhileVisible(rootRef, (dt) => {
    const a = anim.current;

    // Ease rotation speed toward its target — no sudden stops. Reduced
    // motion: no idle spin, but a drag still turns it.
    const idle = reduceMotion ? 0 : 1;
    const targetSpeed = hoveredRef.current || a.dragging ? 0.05 * idle : idle;
    a.speed += (targetSpeed - a.speed) * Math.min(1, dt * 4);
    a.t += dt * a.speed;

    // Drag inertia: glide, then decay smoothly
    if (!a.dragging) {
      a.dragYaw += a.velYaw * dt;
      a.dragPitch += a.velPitch * dt;
      a.velYaw *= Math.exp(-dt * 2.2);
      a.velPitch *= Math.exp(-dt * 2.2);
      // pitch relaxes back to level so it never stays flipped
      a.dragPitch += (0 - a.dragPitch) * Math.min(1, dt * 0.8);
    }

    const p = pointer.current ?? { x: 0, y: 0 };
    const follow = Math.min(1, dt * 3.5);
    a.ox += (p.x - a.ox) * follow;
    a.oy += (p.y - a.oy) * follow;

    setFrame((f) => f + 1);
  });

  // ── Drag to spin ──
  const onPointerDown = (e: React.PointerEvent) => {
    const a = anim.current;
    a.dragging = true;
    a.lastX = e.clientX;
    a.lastY = e.clientY;
    a.velYaw = 0;
    a.velPitch = 0;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const a = anim.current;
    if (!a.dragging) return;
    const dx = e.clientX - a.lastX;
    const dy = e.clientY - a.lastY;
    a.lastX = e.clientX;
    a.lastY = e.clientY;
    a.dragYaw += dx * 0.006;
    a.dragPitch = clamp(a.dragPitch + dy * 0.004, -0.6, 0.6);
    a.velYaw = dx * 0.35; // remembered for the throw
    a.velPitch = dy * 0.2;
  };
  const onPointerUp = () => {
    anim.current.dragging = false;
  };

  const a = anim.current;
  const yaw = a.t * 0.22 + a.dragYaw + a.ox * 0.35;
  const pitch = clamp(-0.1 + a.dragPitch + a.oy * 0.22, -0.9, 0.9);
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

  const projected = Object.fromEntries(
    nodes.map((n, i) => {
      const bob = Math.sin(a.t * 0.8 + i * 1.9) * 5;
      const x1 = n.x * cosY + n.z * sinY;
      const z1 = -n.x * sinY + n.z * cosY;
      const y2 = (n.y + bob) * cosP - z1 * sinP;
      const z2 = (n.y + bob) * sinP + z1 * cosP;
      const f = FOV / (FOV + z2);
      // Pointer parallax by depth: big nodes move more, labels follow (reduced motion: none).
      const par = reduceMotion ? 0 : (n.big ? 5 : 3) * f; // with the 4px cloud shift, at most ~10px
      return [n.id, { x: CX + x1 * f + a.ox * par, y: CY + y2 * f + a.oy * par * 0.75, f, z: z2 }];
    })
  );

  const isLit = (x: string, y: string) => hovered === x || hovered === y;
  // 0..1: how close the cursor is to a node (brightens it, draws its edges in).
  const near = (id: string) => clamp(1 - Math.hypot(projected[id].x - a.mx, projected[id].y - a.my) / 110, 0, 1);
  const isNeighbor = (id: string) =>
    hovered !== null &&
    edges.some(([p, q]) => (p === hovered && q === id) || (q === hovered && p === id));

  // Keep DOM order stable during the intro so animations never restart;
  // sort by depth afterwards so near nodes paint over far ones.
  const drawOrder = intro
    ? nodes
    : [...nodes].sort((p, q) => projected[q.id].z - projected[p.id].z);

  // Labels are placed nearest first; a farther label that would land on one
  // already placed fades out until the spin separates them again.
  const covered = new Set<string>();
  const placed: number[][] = [];
  for (const n of [...nodes].sort((p, q) => projected[p.id].z - projected[q.id].z)) {
    const p = projected[n.id];
    const size = (n.big ? 13 : 11.5) * clamp(p.f, 0.82, 1.12);
    const x0 = p.x + 10 + (n.big ? 5.5 : 4) * p.f;
    const box = [x0 - 2, p.y + 4 - size * 0.8, x0 + n.label.length * size * 0.6 + 2, p.y + 4 + size * 0.25];
    if (placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) covered.add(n.id);
    else placed.push(box);
  }

  return (
    <div
      ref={rootRef}
      style={{
        transform: `translate(${a.ox * 4}px, ${a.oy * 4}px)`,
        cursor: a.dragging ? "grabbing" : "grab",
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => {
        onPointerUp();
        anim.current.mx = anim.current.my = -1e4;
      }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        anim.current.mx = ((e.clientX - r.left) / r.width) * 520;
        anim.current.my = ((e.clientY - r.top) / r.height) * 500;
      }}
    >
      <p className="sr-only">Skills: {nodes.map((n) => n.label).join(", ")}.</p>
      <svg
        viewBox="0 0 520 500"
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Skill map — drag to spin"
      >
        {/* Edges */}
        {edges.map(([p, q], i) => {
          const pa = projected[p];
          const pb = projected[q];
          const lit = isLit(p, q);
          const depth = Math.min(pa.f, pb.f);
          return (
            <line
              key={`${p}-${q}`}
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              pathLength={1}
              className={intro ? "edge-draw" : ""}
              style={{
                animationDelay: intro ? `${900 + i * 100}ms` : undefined,
                stroke: lit ? ACCENT : LINE,
                strokeWidth: lit ? 1.5 : clamp(depth, 0.7, 1.1),
                opacity: lit
                  ? 1
                  : clamp((depth - 0.75) * 2.2 + 0.5, MIN_EDGE_OPACITY, 0.9) *
                    (hovered ? 0.6 : 1),
                transition: "stroke 0.35s ease",
              }}
            />
          );
        })}

        {/* Edges near the cursor brighten, whole, over the faint ones. (A dashed
            draw-in here showed partial pieces floating mid-edge.) Every line
            and node reads the same `projected` positions. */}
        {!intro &&
          edges.map(([p, q]) => {
            const k = Math.max(near(p), near(q));
            if (k < 0.05 || isLit(p, q)) return null;
            const pa = projected[p], pb = projected[q];
            return (
              <line key={`n${p}-${q}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                style={{ stroke: ACCENT, strokeWidth: 1 + 0.4 * k, opacity: 0.2 + 0.6 * k }} />
            );
          })}
        {/* Nodes, far first */}
        {drawOrder.map((node) => {
          const p = projected[node.id];
          const i = nodes.indexOf(node);
          const active = hovered === node.id;
          const related = isNeighbor(node.id);
          const dimmed = hovered !== null && !active && !related;
          const r = (node.big ? 5.5 : 4) * p.f;
          // Depth fade with a floor — far nodes soften, never vanish
          const depthOpacity = clamp((p.f - 0.78) * 2.4 + 0.55, MIN_OPACITY, 1);
          const k = near(node.id);
          const nodeOpacity = dimmed ? Math.max(0.6 * depthOpacity, MIN_OPACITY) : Math.max(depthOpacity, k);
          return (
            <g
              key={node.id}
              className={intro ? "node-pop" : ""}
              style={{ animationDelay: intro ? `${1100 + i * 90}ms` : undefined }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <circle cx={p.x} cy={p.y} r={28} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={r + 5 * p.f}
                fill={active ? BLUSH : ACCENT}
                style={{
                  opacity: (active ? 0.28 : 0.1 + 0.2 * k) * depthOpacity * 1.5,
                  transition: "fill 0.35s ease",
                }}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? r + 1.5 : r}
                fill={active ? BLUSH : related || k > 0.5 ? ACCENT : INK}
                style={{ opacity: nodeOpacity, transition: "fill 0.35s ease" }}
              />
              <text
                x={p.x + (10 + r)}
                y={p.y + 4}
                textAnchor="start"
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: `${(node.big ? 13 : 11.5) * clamp(p.f, 0.82, 1.12)}px`,
                  fill: active ? BLUSH : related ? ACCENT : MUTED,
                  opacity: covered.has(node.id) && !active && !related ? 0 : nodeOpacity,
                  transition: "fill 0.35s ease, opacity 0.3s ease",
                }}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

    </div>
  );
};

export default SkillConstellation;
