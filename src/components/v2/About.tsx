import { about } from "../../data/site";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { IconFingerprint, IconCode, IconNeural, IconRobot, IconChip } from "./Icons";

const domainIcons = [IconCode, IconNeural, IconRobot, IconChip];

const About = () => (
  <section id="about" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
    <SectionHeader eyebrow="want to know more about me?" title="About" italicTitle="me" icon={<IconFingerprint />} />

    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-14 lg:gap-20">
      {/* Bio */}
      <Reveal>
        <div className="space-y-6">
          {about.bio.map((paragraph, i) => (
            <p
              key={i}
              className={`leading-relaxed ${
                i === 0
                  ? "font-display text-xl sm:text-2xl text-ink/90 font-light"
                  : "text-inkmuted text-[16px]"
              }`}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Reveal>

      {/* Expertise: the four domains, each with proof further down this page.
          Hover or keyboard focus lifts the card, speeds the icon's bob and
          underlines the proof links (index.css, "About: domain cards"). */}
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-12">
        {about.expertise.map((domain, i) => {
          const Icon = domainIcons[i];
          const tone = i % 2 === 0 ? "accent" : "blush";
          return (
            <Reveal key={domain.title} delay={i * 100} className="h-full">
              {/* A column: the note grows, so the "see" rows of two cards side by side share a top line. */}
              <div className={`about-card group about-card--${tone} h-full flex flex-col`}>
                <div className="flex items-center gap-3">
                  <span className={`about-icon w-8 h-8 shrink-0 ${tone === "accent" ? "text-accent" : "text-blush"}`}>
                    <Icon className="w-full h-full" />
                  </span>
                  <h3
                    className={`font-display text-xl sm:text-2xl text-ink font-medium transition-colors duration-300 ${
                      tone === "accent"
                        ? "group-hover:text-accent group-focus-within:text-accent"
                        : "group-hover:text-blush group-focus-within:text-blush"
                    }`}
                  >
                    {domain.title}
                  </h3>
                </div>
                <div
                  className={`mt-3 pl-[18px] flex-1 flex flex-col border-l border-line transition-colors duration-300 ${
                    tone === "accent"
                      ? "group-hover:border-accent group-focus-within:border-accent"
                      : "group-hover:border-blush group-focus-within:border-blush"
                  }`}
                >
                  <p className="text-inkmuted text-[15px] leading-relaxed">{domain.note}</p>
                  <p className="mt-auto pt-2 font-mono text-[12px] text-inkmuted flex flex-wrap items-baseline gap-x-2">
                    <span>see</span>
                    {domain.proofs.map((proof, j) => (
                      <span key={proof.href + proof.label} className="inline-flex items-baseline gap-x-2">
                        <a href={proof.href} className="proof-link inline-block py-2 text-accent">
                          {proof.label}
                        </a>
                        {/* The dot trails its link, so a wrapped line starts with a link. */}
                        {j < domain.proofs.length - 1 && <span aria-hidden="true">·</span>}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

export default About;
