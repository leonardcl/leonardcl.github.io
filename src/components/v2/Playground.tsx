import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useArrivingAt } from "./PageTitle";
import { demos, Demo } from "../../data/playground";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { IconFlask } from "./Icons";
import { useStopOnReducedMotion } from "./useFrameWhileVisible";

/** A recorded loop that plays only while on screen and while previews are on. */
/** onStopped: the browser refused to play (autoplay blocked, a bad file), so the
 *  caller's play/pause control can say what is really happening. */
export const Clip = ({ demo, playing, onStopped }: { demo: Demo; playing: boolean; onStopped?: () => void }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing && inView)
      v.play().catch((e: unknown) => {
        // AbortError only means a pause() overtook this play(); anything else stopped it.
        if (!(e instanceof DOMException && e.name === "AbortError")) onStopped?.();
      });
    else v.pause();
  }, [playing, inView]);

  return (
    <video
      ref={ref}
      src={demo.clip}
      poster={demo.poster}
      muted
      loop
      playsInline
      preload="none"
      width={640}
      height={400}
      aria-hidden="true"
      className="play-media"
    />
  );
};

// MediaPipe's 21 hand points, drawn the way Play the Air draws the first hand.
const HAND = [
  [320, 360], [272, 332], [238, 298], [212, 266], [190, 238],
  [284, 252], [273, 198], [267, 163], [263, 131],
  [318, 245], [318, 183], [318, 143], [318, 107],
  [352, 252], [359, 195], [364, 159], [368, 129],
  [383, 267], [397, 223], [406, 195], [413, 169],
];
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];
const NOTE_TIPS = [12, 16, 20]; // middle, ring and pinky play the notes

const HandPoints = () => (
  <svg viewBox="0 0 640 400" className="play-media" aria-hidden="true">
    {[80, 160, 240, 320].map((y) => (
      <line key={y} x1="0" x2="640" y1={y} y2={y} stroke="#191918" strokeOpacity="0.07" />
    ))}
    <g stroke="#3538CD" strokeWidth="2" strokeLinecap="round">
      {BONES.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={HAND[a][0]} y1={HAND[a][1]} x2={HAND[b][0]} y2={HAND[b][1]} />
      ))}
    </g>
    <g fill="#3538CD">
      {HAND.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={NOTE_TIPS.includes(i) ? 7 : 3.5} />
      ))}
    </g>
  </svg>
);

const Tile = ({ demo, n, playing, onStopped }: { demo: Demo; n: number; playing: boolean; onStopped: () => void }) => {
  // While the page moves to this demo, the title is the shared element that
  // grows into the demo's H1 (PageTitle). Coming back is a plain cross-fade.
  const morph = useArrivingAt(demo.path);
  return (
  <Link viewTransition
    to={demo.path}
    className="play-tile group flex h-full flex-col p-4 sm:p-5 active:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
  >
    <div className="aspect-[16/10] overflow-hidden border border-line group-hover:border-accent/40 transition-colors duration-500">
      <div className="h-full w-full group-hover:scale-[1.03] transition-transform duration-700 ease-out">
        {demo.clip ? (
          <Clip demo={demo} playing={playing} onStopped={onStopped} />
        ) : demo.poster ? (
          <img src={demo.poster} alt="" width={640} height={400} loading="lazy" className="play-media" />
        ) : (
          <HandPoints />
        )}
      </div>
    </div>
    <p aria-hidden="true" className="mt-4 font-mono text-[11px] text-inkmuted">
      fig. {String(n).padStart(2, "0")}
      {/* Two tiles share a phone row, so small ones keep the number and the webcam note there. */}
      <span className={demo.big ? "" : "hidden sm:inline"}> · {demo.kind}</span>
      {demo.camera && " · webcam"}
    </p>
    <h3
      style={morph ? { viewTransitionName: "page-title" } : undefined}
      className={`mt-1.5 font-display text-ink font-medium group-hover:text-accent transition-colors duration-300 ${
        demo.big ? "text-2xl sm:text-3xl" : "text-lg sm:text-2xl"
      }`}
    >
      {demo.title}
      {demo.camera && <span className="sr-only"> (uses your webcam)</span>}
      <span aria-hidden="true" className="work-arrow inline-block ml-2 text-accent transition-[opacity,transform] duration-300">→</span>
    </h3>
    <p className={`mt-2 text-[15px] text-inkmuted leading-relaxed max-w-xl ${demo.big ? "" : "hidden sm:block"}`}>
      {demo.line}
    </p>
  </Link>
  );
};

const Playground = () => {
  // Loops start on their own unless the visitor asked the OS for less motion;
  // either way the button below turns them on or off.
  const [playing, setPlaying] = useState(true);
  useStopOnReducedMotion(() => setPlaying(false));

  return (
    <section id="playground" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
      <SectionHeader eyebrow="what can you try?" title="" italicTitle="Playground" icon={<IconFlask />} />

      <Reveal>
        <div className="mb-8 sm:mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-xl text-inkmuted leading-relaxed">
            Eight small experiments to open and play with. The two camera ones keep your video on your device.
          </p>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="js-only u-link self-start sm:self-auto shrink-0 font-mono text-xs text-inkmuted hover:text-ink [@media(pointer:coarse)]:py-2"
          >
            {playing ? "pause previews" : "play previews"}
          </button>
        </div>
      </Reveal>

      {/* Hairline specimen sheet: the two research demos take the wide slots. */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-px border border-line bg-line">
        {demos.map((d, i) => (
          <div key={d.path} className={`bg-bone ${d.big ? "col-span-2 sm:col-span-1 lg:col-span-3" : "lg:col-span-2"}`}>
            <Reveal delay={Math.min(i * 60, 240)} className="h-full">
              <Tile demo={d} n={i + 1} playing={playing} onStopped={() => setPlaying(false)} />
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Playground;
