import { useEffect, useRef } from "react";
import { career, education, ExperienceItem } from "../../data/experience";
import SectionHeader from "./SectionHeader";
import { IconRoute, IconCap } from "./Icons";
import Reveal from "./Reveal";
import JourneyMap, { Stop } from "./JourneyMap";
import { prefersReducedMotion } from "./useFrameWhileVisible";

type Tone = "accent" | "blush";
const STOPS: (ExperienceItem & Stop)[] = [
  ...career.map((it) => ({ ...it, tone: "accent" as const })),
  ...education.map((it) => ({ ...it, tone: "blush" as const })),
];

const READ = 0.4; // the reading line, as a share of the viewport from the top
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Page offset, unaffected by the reveal's transform. */
const docTop = (el: HTMLElement) => {
  let t = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) t += e.offsetTop;
  return t;
};

/**
 * Geometry: the dot is 12px wide at left:0, so its centre sits at 6px; the
 * line is 2px wide at left:5px, centred on it too. Content starts at pl-10.
 * The scroll listener in ExperienceTimeline fills the line (data-tl-fill),
 * lights the dot (data-tl-lit) and dims items away from the reading line.
 */
const Timeline = ({ items, tone }: { items: ExperienceItem[]; tone: Tone }) => {
  const c = tone === "accent"
    ? { text: "text-accent", bg: "bg-accent", border: "border-accent", title: "group-data-[on]:text-accent", halo: "shadow-[0_0_0_4px_rgba(53,56,205,0.16)]", tint: "before:bg-accent/[0.04]", dotHover: "group-hover:bg-accent/30" }
    : { text: "text-blush", bg: "bg-blush", border: "border-blush", title: "group-data-[on]:text-blush", halo: "shadow-[0_0_0_4px_rgba(214,51,108,0.16)]", tint: "before:bg-blush/[0.05]", dotHover: "group-hover:bg-blush/30" };
  return (
    <div data-tl className="relative">
      <div className="absolute left-[5px] top-1.5 bottom-1.5 w-[2px] bg-line">
        <div data-tl-fill className={`tl-fill absolute inset-0 ${c.bg}`} />
      </div>

      {items.map((item, i) => (
        <Reveal key={item.title + item.org} delay={Math.min(i * 80, 320)}>
          <article data-tl-item className={`tl-item group relative pl-10 ${i < items.length - 1 ? "pb-12 sm:pb-16" : ""}`}>
            <span className={`timeline-dot absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 bg-bone ${c.border} ${c.dotHover} transition-colors duration-300`}>
              <span data-tl-lit className={`tl-lit absolute -inset-[2px] rounded-full ${c.bg} ${c.halo}`} />
            </span>

            <div className={`tl-body relative transition-transform duration-300 group-hover:-translate-y-0.5 ${c.tint}`}>
              <p className={`font-mono text-xs tracking-wider ${tone === "accent" ? "text-accent" : "text-inkmuted"}`}>
                {item.dates}
                {item.place && <span className="lg:sr-only text-inkmuted"> · {item.place.name}</span>}
              </p>
              <h3 className={`tl-title mt-2 font-display text-xl sm:text-2xl text-ink font-medium leading-snug transition-colors duration-300 group-hover:text-accent ${c.title}`}>
                {item.title}
              </h3>
              <p className="mt-0.5 text-[15px] text-inkmuted">{item.org}</p>

              <ul className="mt-4 space-y-2 max-w-[62ch]">
                {item.points.map((pt, j) => (
                  <li key={j} className="relative pl-5 text-inkmuted leading-relaxed text-[15px]">
                    <span aria-hidden="true" className={`tl-mark absolute left-0 top-[0.7em] h-[5px] w-[5px] rotate-45 ${c.bg}`} />
                    {pt}
                  </li>
                ))}
              </ul>

              {item.tools && (
                <ul aria-label="tools" className="mt-4 flex flex-wrap gap-1.5">
                  {item.tools.map((t) => (
                    <li key={t} className="border border-line px-2 py-0.5 font-mono text-[11px] text-inkmuted">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
};

/** Desktop: the active role's years, organisation and place, and the map.
 *  The aside reaches into the section's bottom padding (-mb-24) and the left
 *  column ends with extra room (pb-32), so the panel is still whole while the
 *  last item is read. */
const Panel = ({ pos }: { pos: React.MutableRefObject<number> }) => {
  const counts = { accent: career.length, blush: education.length };
  return (
    <aside aria-hidden="true" className="hidden lg:block lg:-mb-24">
      <div className="sticky top-24">
        <div className="grid">
          {STOPS.map((s, j) => {
            const [start, end] = s.dates.split(" — ");
            const k = s.tone === "accent" ? j : j - career.length;
            return (
              <div key={j} data-jp-entry className="jp-entry [grid-area:1/1]" style={j ? { opacity: 0 } : undefined}>
                <p className="font-mono text-xs text-inkmuted tracking-wider">
                  {s.tone === "accent" ? "experience" : "education"} · {String(k + 1).padStart(2, "0")} / {String(counts[s.tone]).padStart(2, "0")}
                </p>
                <p className="mt-4 font-display font-medium text-ink text-[clamp(3.75rem,5.6vw,5.25rem)] leading-[0.92] tracking-[-0.02em] [font-variant-numeric:lining-nums]">
                  <span className="block">{start}</span>
                  <span className={`block font-light italic ${s.tone === "accent" ? "text-accent" : "text-blush"}`}>— {end}</span>
                </p>
                <p className="mt-6 font-display text-2xl text-ink font-medium">{s.org}</p>
                <p className="mt-1.5 min-h-[1rem] font-mono text-xs text-inkmuted">{s.place?.name}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-6 h-[clamp(220px,calc(100vh-520px),310px)]">
          <JourneyMap stops={STOPS} pos={pos} />
        </div>
      </div>
    </aside>
  );
};

const ExperienceTimeline = () => {
  const ref = useRef<HTMLElement>(null);
  const pos = useRef(0);

  // One passive scroll listener, at most once a frame, writing only transform
  // and opacity (plus data-on on the item that becomes active); positions are
  // measured on resize. The map eases toward `pos` in its own frame loop.
  useEffect(() => {
    const root = ref.current!;
    const reduced = prefersReducedMotion();
    const lines = Array.from(root.querySelectorAll<HTMLElement>("[data-tl]")).map((el) => ({
      el,
      fill: el.querySelector<HTMLElement>("[data-tl-fill]")!,
      top: 0,
      h: 1,
      tf: "",
    }));
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-tl-item]")).map((el) => ({
      el,
      lit: el.querySelector<HTMLElement>("[data-tl-lit]")!,
      top: 0,
      bottom: 0,
      op: "",
    }));
    const entries = Array.from(root.querySelectorAll<HTMLElement>("[data-jp-entry]"));
    let vh = 0, lg = false, active = -1, raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY + vh * READ;

      for (const l of lines) {
        const tf = `scaleY(${reduced ? 1 : clamp01((y - l.top) / l.h).toFixed(4)})`;
        if (tf !== l.tf) l.fill.style.transform = l.tf = tf;
      }

      // The active item: the last one whose top has passed the reading line.
      let a = 0;
      items.forEach((it, i) => { if (it.top <= y) a = i; });
      // The map's position: once an item's top passes the reading line, the
      // light glides to its place over the next 14% of the viewport, or over
      // the first 60% of a shorter item.
      let m = 0;
      for (let i = 1; i < items.length; i++) {
        const it = items[i];
        m += smooth(clamp01((y - it.top) / Math.min(vh * 0.14, (it.bottom - it.top) * 0.6)));
      }
      pos.current = m;

      for (const it of items) {
        // Away from the reading line an item dims (--dim 0..1 by a fifth of a
        // screen): its title greys and its markers fade, but body text keeps
        // its full colour so it stays above 4.5:1 (index.css .tl-item).
        const d = y < it.top ? it.top - y : y > it.bottom ? y - it.bottom : 0;
        const op = !lg || reduced ? "" : smooth(clamp01(d / (vh * 0.2))).toFixed(3);
        if (op !== it.op) it.el.style.setProperty("--dim", (it.op = op) || "0");
      }

      if (a !== active) {
        active = a;
        items.forEach((it, i) => {
          it.lit.style.opacity = i === a ? "1" : "0";
          it.el.toggleAttribute("data-on", i === a);
        });
        entries.forEach((e, j) => {
          e.style.opacity = j === a ? "1" : "0";
          e.style.transform = reduced || j === a ? "" : `translateY(${j < a ? -16 : 16}px)`;
        });
      }
    };
    const measure = () => {
      vh = window.innerHeight;
      lg = window.matchMedia("(min-width: 1024px)").matches;
      for (const l of lines) {
        l.top = docTop(l.el) + 6;
        l.h = Math.max(1, l.el.offsetHeight - 12);
      }
      for (const it of items) {
        it.top = docTop(it.el);
        it.bottom = it.top + it.el.offsetHeight;
      }
      update();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    // content above can change height (fonts, the Playground), moving every item
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, []);

  // One panel for both sections: it stays pinned while Education's header
  // passes, the map's journey runs on from Experience into Education, and a
  // two-item Education list is too short to hold a panel of its own.
  return (
    <section ref={ref} id="experience" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
      <SectionHeader eyebrow="where has the journey taken me?" title="Work" italicTitle="Experience" icon={<IconRoute />} />
      <div className="lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div className="lg:pb-32">
          <Timeline items={career} tone="accent" />
          <section id="education" className="pt-16 sm:pt-24">
            <SectionHeader eyebrow="where did i study?" title="" italicTitle="Education" icon={<IconCap />} />
            <Timeline items={education} tone="blush" />
          </section>
        </div>
        <Panel pos={pos} />
      </div>
    </section>
  );
};

export default ExperienceTimeline;
