import { useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../../data/site";
import { demos } from "../../data/playground";
import { Clip } from "./Playground";
import { useStopOnReducedMotion } from "./useFrameWhileVisible";

// Breaking the fog: the demo built on the SIGHT research, recorded live.
const fog = demos[0];

const Hero = () => {
  // The loop starts on its own unless the visitor asked the OS for less
  // motion; the pause button below turns it off either way.
  const [playing, setPlaying] = useState(true);
  useStopOnReducedMotion(() => setPlaying(false));

  return (
    <section id="home" className="relative min-h-screen min-h-svh flex flex-col justify-center">
      <div className="relative max-w-site mx-auto w-full px-6 sm:px-10 pt-24 pb-16 grid lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] gap-12 lg:gap-14 items-center">
        <div>
          <p className="font-mono text-xs sm:text-sm text-accent rise-blur" style={{ animationDelay: "100ms" }}>
            {site.kicker}
            <span className="hidden sm:inline"> · </span>
            <br className="sm:hidden" />
            {site.location}
          </p>

          <h1 className="mt-6 font-display font-medium text-ink leading-[0.95] tracking-tight text-[clamp(2.75rem,7.2vw,6rem)]">
            <span className="block rise-blur-visible" style={{ animationDelay: "220ms" }}>
              Leonard
            </span>
            <span className="block italic font-light rise-blur-visible" style={{ animationDelay: "340ms" }}>
              Christopher
            </span>
            <span className="block rise-blur-visible" style={{ animationDelay: "460ms" }}>
              Limanjaya
            </span>
          </h1>

          <p
            className="mt-8 max-w-xl text-lg sm:text-xl text-inkmuted leading-relaxed rise-blur"
            style={{ animationDelay: "480ms" }}
          >
            {site.tagline}
          </p>

          <div className="mt-10 flex items-center gap-6 rise-blur" style={{ animationDelay: "600ms" }}>
            <a
              href={`mailto:${site.email}`}
              className="font-mono text-sm px-5 py-3 border border-ink bg-ink text-bone hover:bg-accent hover:border-accent active:scale-[0.97] transition-[color,background-color,border-color,transform] duration-150 ease-out"
            >
              email me
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="u-link font-mono text-sm text-ink">
              github
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="u-link font-mono text-sm text-ink">
              linkedin
            </a>
          </div>

          {/* Phones: skills as a quiet line. Each item keeps its separator, so a
              wrapped line never starts with "·". */}
          <p className="lg:hidden mt-10 font-mono text-xs text-inkmuted tracking-wide rise-blur" style={{ animationDelay: "700ms" }}>
            {site.capabilities.map((c, i) => {
              const last = i === site.capabilities.length - 1;
              return (
                <span key={c}>
                  <span className="whitespace-nowrap">{last ? c : `${c} ·`}</span>
                  {last ? "" : " "}
                </span>
              );
            })}
          </p>
        </div>

        {/* One real thing: a recording of the live Breaking the fog demo. */}
        <figure className="rise-blur" style={{ animationDelay: "800ms" }}>
          <Link
            to={fog.path}
            aria-label={`${fog.title}: open the demo`}
            className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <div className="aspect-[16/10] overflow-hidden border border-line group-hover:border-accent/40 transition-colors duration-500">
              <Clip demo={fog} playing={playing} onStopped={() => setPlaying(false)} />
            </div>
          </Link>
          <figcaption className="mt-3 flex items-baseline justify-between gap-4 font-mono text-[11px] text-inkmuted">
            <span>
              fig. 00 ·{" "}
              <Link to={fog.path} className="text-ink hover:text-accent transition-colors">
                {fog.title.toLowerCase()}
              </Link>
              , two agents in one foggy maze, recorded from the live demo
            </span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="js-only u-link shrink-0 text-inkmuted hover:text-ink [@media(pointer:coarse)]:py-2"
            >
              {playing ? "pause" : "play"}
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Hero;
