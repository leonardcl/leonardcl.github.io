import Reveal from "./Reveal";

/** A plain serif title over a hairline, revealed out of a mask. */
const SectionHeader = ({ title }: { title: string }) => (
  <Reveal>
    <div className="mb-10 sm:mb-14 border-b border-line pb-4 sm:pb-6">
      <h2 className="title-mask font-display text-4xl sm:text-6xl text-ink font-medium leading-tight">
        <span>{title}</span>
      </h2>
    </div>
  </Reveal>
);

export default SectionHeader;
