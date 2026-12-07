import { projects } from "../../data/projects";
import SectionHeader from "./SectionHeader";
import { IconSpark } from "./Icons";
import Reveal from "./Reveal";

const Work = () => (
  <section id="work" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
    <SectionHeader eyebrow="what have i created?" title="Selected" italicTitle="Work" icon={<IconSpark />} />

    <div className="border-t border-line">
      {projects.map((p, i) => (
        <Reveal key={p.title} parts>
          <a
            id={`work-${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            className="work-row group flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_260px] gap-5 md:gap-12 md:items-center py-8 md:py-10 border-b border-line"
          >
            {/* Phones: the picture sits above the text, uncropped (all are 16:10). */}
            <figure className="md:hidden">
              <div className="work-frame overflow-hidden border border-line">
                <div className="work-settle">
                  <img src={p.image} alt={p.alt} loading="lazy" width={960} height={600} className="w-full aspect-[16/10] object-cover" />
                </div>
              </div>
              <figcaption data-part style={{ "--part": 2 } as React.CSSProperties} className="mt-2 font-mono text-[11px] text-inkmuted">fig. {String(i + 1).padStart(2, "0")} · {p.figure}</figcaption>
            </figure>

            <div>
              <div data-part className="flex items-baseline gap-4">
                <span className="shrink-0 font-mono text-xs text-inkmuted group-hover:text-accent transition-colors">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="min-w-0 font-display text-2xl sm:text-3xl text-ink font-medium group-hover:text-accent group-hover:translate-x-1 transition-[color,transform] duration-300">
                  {p.title}
                  <span className="work-arrow inline-block ml-2 text-accent transition-[opacity,transform] duration-300">
                    ↗
                  </span>
                </h3>
              </div>
              <p data-part style={{ "--part": 1 } as React.CSSProperties} className="mt-4 text-inkmuted leading-relaxed max-w-xl">
                {p.description}
              </p>
              <p data-part style={{ "--part": 2 } as React.CSSProperties} className="mt-4 font-mono text-xs text-inkmuted tracking-wide">
                {p.year} · {p.tags.join(" · ")}
              </p>
            </div>

            <figure className="hidden md:block">
              <div className="work-frame overflow-hidden border border-line group-hover:border-accent/40 transition-colors duration-500">
                <div className="work-settle">
                <img
                  src={p.image}
                  alt={p.alt}
                  loading="lazy"
                  width={960}
                  height={600}
                  className="w-full aspect-[16/10] object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.04] transition-[filter,transform] duration-700 ease-out"
                />
                </div>
              </div>
              <figcaption data-part style={{ "--part": 3 } as React.CSSProperties} className="mt-2 font-mono text-[11px] text-inkmuted">fig. {String(i + 1).padStart(2, "0")} · {p.figure}</figcaption>
            </figure>
          </a>
        </Reveal>
      ))}
    </div>
  </section>
);

export default Work;
