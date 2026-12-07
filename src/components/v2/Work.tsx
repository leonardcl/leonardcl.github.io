import { useEffect, useRef, useState } from "react";
import { projects, Project } from "../../data/projects";
import SectionHeader from "./SectionHeader";
import { IconSpark } from "./Icons";
import Reveal from "./Reveal";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (i: number) => String(i + 1).padStart(2, "0");
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** Which edge a frame's wipe opens from: the outer edge for the two features,
 *  the bottom for the cards. */
type From = "left" | "right" | "bottom";

/** A picture in its frame. Work's one scroll listener writes the frame's
 *  clip-path (the wipe) and the inner layer's transform (drift and settle);
 *  --plx is how far the inner layer reaches past the frame, so it never shows
 *  an edge while it drifts. A video sits over its poster and fades in once it
 *  really plays, so the poster is what shows first, and all that shows under
 *  reduced motion. */
const Media = ({ p, from }: { p: Project; from: From }) => (
  <div
    data-work-frame={from}
    className="relative aspect-video overflow-hidden border border-line group-hover:border-accent/40 transition-colors duration-500"
  >
    <div className="work-zoom absolute inset-0">
      <div data-work-inner role="img" aria-label={p.alt} className={`work-inner absolute inset-x-0 ${p.diagram ? "bg-[#FBF9F7]" : "bg-line"}`}>
        <img
          src={p.image}
          alt=""
          loading="lazy"
          decoding="async"
          width={p.video ? 1280 : 960}
          height={p.video ? 800 : 600}
          className={`absolute ${p.diagram ? "work-diagram object-contain" : "inset-0 h-full w-full object-cover"}`}
        />
        {p.video && (
          <video
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            width={1280}
            height={800}
            onPlaying={(e) => e.currentTarget.classList.add("is-playing")}
            className="work-video absolute inset-0 h-full w-full object-cover"
          >
            <source src={p.video.webm} type='video/webm; codecs="vp9"' />
            <source src={p.video.mp4} type="video/mp4" />
          </video>
        )}
      </div>
    </div>
    <span aria-hidden="true" className="work-view">view ↗</span>
  </div>
);

const Caption = ({ p, i, part }: { p: Project; i: number; part: number }) => (
  <figcaption data-part style={{ "--part": part } as React.CSSProperties} className="mt-2.5 font-mono text-[11px] text-inkmuted">
    fig. {num(i)} · {p.figure}
  </figcaption>
);

const Title = ({ p, i, big }: { p: Project; i: number; big?: boolean }) => (
  <div data-part className="flex items-baseline gap-4">
    <span className="shrink-0 font-mono text-xs text-inkmuted group-hover:text-accent transition-colors">{num(i)}</span>
    <h3
      className={`min-w-0 font-display text-ink font-medium group-hover:text-accent transition-colors duration-300 ${
        big ? "text-3xl sm:text-4xl lg:text-5xl leading-[1.05]" : "text-2xl sm:text-3xl"
      }`}
    >
      {p.title}
      <span className="work-arrow inline-block ml-2 text-accent transition-[opacity,transform] duration-300">↗</span>
    </h3>
  </div>
);

const Body = ({ p, from = 1 }: { p: Project; from?: number }) => (
  <>
    <p data-part style={{ "--part": from } as React.CSSProperties} className="mt-4 text-inkmuted leading-relaxed max-w-xl">
      {p.description}
    </p>
    <p data-part style={{ "--part": from + 1 } as React.CSSProperties} className="mt-4 font-mono text-xs text-inkmuted tracking-wide">
      {p.year} · {p.tags.join(" · ")}
    </p>
  </>
);

/** LUMINA and Batara: media about 60% of the width, on alternating sides. On
 *  phones the media always comes first. */
const Feature = ({ p, i }: { p: Project; i: number }) => {
  const flip = i % 2 === 1;
  return (
    <Reveal parts>
      <a
        id={`work-${slug(p.title)}`}
        href={p.link}
        target="_blank"
        rel="noopener noreferrer"
        className={`work-row group grid gap-6 md:gap-14 md:items-center py-10 md:py-16 border-b border-line ${
          flip ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        }`}
      >
        <figure className={flip ? "md:order-2" : ""}>
          <Media p={p} from={flip ? "right" : "left"} />
          <Caption p={p} i={i} part={3} />
        </figure>
        <div>
          <Title p={p} i={i} big />
          <Body p={p} />
        </div>
      </a>
    </Reveal>
  );
};

/** The rest: a two-column grid, figure on top. An odd last card spans both
 *  columns, figure beside the text, so no card sits alone. */
const Card = ({ p, i, wide }: { p: Project; i: number; wide: boolean }) => (
  <Reveal parts className={wide ? "md:col-span-2" : ""}>
    <a
      id={`work-${slug(p.title)}`}
      href={p.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block ${wide ? "md:grid md:grid-cols-2 md:gap-10 md:items-center" : ""}`}
    >
      <figure>
        <Media p={p} from="bottom" />
        <Caption p={p} i={i} part={0} />
      </figure>
      <div className="mt-5 md:mt-6">
        <Title p={p} i={i} />
        <Body p={p} />
      </div>
    </a>
  </Reveal>
);

/** Follows the OS "reduce motion" setting, including changes mid-visit. */
const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return reduced;
};

const Work = () => {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  // The visitor can stop the two loops while reading (WCAG 2.2.2).
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const lead = projects.slice(0, 2);
  const rest = projects.slice(2);

  // Scroll-scrubbed motion for every frame in the section: one passive scroll
  // listener, at most one update per animation frame, writing only clip-path
  // and transform. Positions and sizes are measured on resize, never on scroll.
  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const videos = Array.from(section.querySelectorAll("video"));
    if (reduced) {
      videos.forEach((v) => v.pause());
      return;
    }

    const frames = Array.from(section.querySelectorAll<HTMLElement>("[data-work-frame]")).map((frame) => ({
      frame,
      inner: frame.querySelector<HTMLElement>("[data-work-inner]")!,
      from: frame.dataset.workFrame as From,
      top: 0,
      h: 0,
      amp: -1,
      clip: "",
      tf: "",
    }));
    let vh = 0;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      for (const f of frames) {
        const top = f.top - y;
        // entry: 0 as the frame's top meets the viewport's bottom, 1 once it is 55% of a screen in
        const e = clamp01((vh - top) / (vh * 0.55));
        const k = 1 - (1 - e) ** 3;
        // the whole pass through the viewport, for the drift: 0 entering, 1 leaving
        const t = clamp01((vh - top) / (vh + f.h));
        const cut = ((1 - k) * 100).toFixed(2);
        const clip =
          k > 0.999 ? "none" : f.from === "left" ? `inset(0 ${cut}% 0 0)` : f.from === "right" ? `inset(0 0 0 ${cut}%)` : `inset(${cut}% 0 0 0)`;
        // the picture lags its frame: +amp below centre ... -amp above, so it drifts down against the scroll
        const tf = `translate3d(0,${((t - 0.5) * 2 * f.amp).toFixed(1)}px,0) scale(${(1.06 - 0.06 * k).toFixed(4)})`;
        if (clip !== f.clip) f.frame.style.clipPath = f.clip = clip;
        if (tf !== f.tf) f.inner.style.transform = f.tf = tf;
      }
    };
    const measure = () => {
      vh = window.innerHeight;
      const y = window.scrollY;
      for (const f of frames) {
        const r = f.frame.getBoundingClientRect();
        f.top = r.top + y;
        f.h = r.height;
        const amp = Math.min(24, Math.round(r.height / 16));
        if (amp !== f.amp) f.frame.style.setProperty("--plx", `${(f.amp = amp)}px`);
      }
      update();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    // content above can change height (fonts, the Playground), moving every frame
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    // Loops play only while on screen.
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const v = target as HTMLVideoElement;
          if (isIntersecting && playingRef.current) v.play().catch(() => {});
          else v.pause();
        }),
      { threshold: 0.2 }
    );
    videos.forEach((v) => io.observe(v));

    // "view ↗" follows a mouse inside the frame it is over.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const frame = (e.target as Element).closest?.("[data-work-frame]");
      const label = frame?.querySelector<HTMLElement>(".work-view");
      if (!frame || !label) return;
      const r = frame.getBoundingClientRect();
      const x = Math.min(e.clientX - r.left + 14, r.width - label.offsetWidth - 8);
      const y = Math.min(e.clientY - r.top + 14, r.height - label.offsetHeight - 8);
      label.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    if (fine) section.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      section.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      videos.forEach((v) => v.pause());
      for (const f of frames) {
        f.frame.style.clipPath = "";
        f.frame.style.removeProperty("--plx");
        f.inner.style.transform = "";
      }
    };
  }, [reduced]);

  // Pause or resume: resume only the loops that are on screen.
  useEffect(() => {
    const section = ref.current;
    if (!section || reduced) return;
    section.querySelectorAll("video").forEach((v) => {
      const r = v.getBoundingClientRect();
      const onScreen = r.bottom > 0 && r.top < window.innerHeight;
      if (playing && onScreen) v.play().catch(() => {});
      else v.pause();
    });
  }, [playing, reduced]);

  return (
    <section ref={ref} id="work" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
      <SectionHeader eyebrow="what have i created?" title="Selected" italicTitle="Work" icon={<IconSpark />} />

      {!reduced && (
        <div className="-mt-2 mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-pressed={!playing}
            className="js-only u-link font-mono text-xs text-inkmuted hover:text-ink [@media(pointer:coarse)]:py-2"
          >
            {playing ? "pause videos" : "play videos"}
          </button>
        </div>
      )}

      <div className="border-t border-line">
        {lead.map((p, i) => (
          <Feature key={p.title} p={p} i={i} />
        ))}
      </div>

      <div className="grid gap-x-10 gap-y-14 md:gap-y-16 md:grid-cols-2 pt-12 md:pt-16">
        {rest.map((p, j) => (
          <Card key={p.title} p={p} i={j + lead.length} wide={j === rest.length - 1 && rest.length % 2 === 1} />
        ))}
      </div>
    </section>
  );
};

export default Work;
