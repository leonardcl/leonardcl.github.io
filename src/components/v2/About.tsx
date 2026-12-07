import { about } from "../../data/site";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { IconFingerprint, IconCode, IconNeural, IconRobot, IconChip } from "./Icons";

const domainIcons = [IconCode, IconNeural, IconRobot, IconChip];

const About = () => (
  <section id="about" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
    <SectionHeader eyebrow="want to know more about me?" title="About" italicTitle="me" icon={<IconFingerprint />} />

    <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-14 lg:gap-16">
      {/* Bio, then three short "now" lines */}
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
          <dl className="pt-4 font-mono text-[12px] space-y-2.5">
            {about.now.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-3">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent -translate-y-px" />
                <dt className="w-[72px] shrink-0 text-inkmuted">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>

      {/* Expertise: four equal cards. Each is a column whose note grows, so the
          chip rows of cards side by side share a top line. They arrive as a 2x2
          diagonal (top-left, then the two beside it, then bottom-right). Hover or
          keyboard focus: the rule turns ultramarine, the chips underline (index.css,
          "About: domain cards"). */}
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-12">
        {about.expertise.map((domain, i) => {
          const Icon = domainIcons[i];
          const tone = i % 2 === 0 ? "text-accent" : "text-blush";
          return (
            <Reveal key={domain.title} delay={[0, 90, 90, 180][i]} className="h-full">
              <div className="about-card group h-full flex flex-col">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 shrink-0 ${tone}`}>
                    <Icon className="w-full h-full" />
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl lg:text-[22px] lg:whitespace-nowrap text-ink font-medium">
                    {domain.title}
                  </h3>
                </div>
                <div className="about-rule mt-3 pl-[18px] flex-1 flex flex-col border-l border-line">
                  <p className="text-inkmuted text-[15px] leading-relaxed">{domain.note}</p>
                  <ul className="mt-auto pt-4 flex flex-wrap gap-2" aria-label={`Where to see ${domain.title}`}>
                    {domain.proofs.map((proof) => (
                      <li key={proof.href + proof.label}>
                        <a
                          href={proof.href}
                          className="proof-chip inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 font-mono text-[12px] text-accent"
                        >
                          <span className="proof-label">{proof.label}</span>
                          <span aria-hidden="true">→</span>
                        </a>
                      </li>
                    ))}
                  </ul>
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
