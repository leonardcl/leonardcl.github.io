import { about } from "../../data/site";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";

const About = () => (
  <section id="about" className="max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24">
    <SectionHeader title="About" />

    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-20">
      <Reveal>
        <p className="font-display text-xl sm:text-2xl text-ink/90 font-light leading-relaxed">{about.lead}</p>
      </Reveal>
      <Reveal delay={100}>
        <div className="space-y-5 max-w-2xl">
          {about.bio.map((paragraph) => (
            <p key={paragraph} className="text-inkmuted text-[16px] leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);

export default About;
