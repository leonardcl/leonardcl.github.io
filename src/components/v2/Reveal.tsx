import { ReactNode, useEffect, useRef, useState } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number; // ms
  className?: string;
  /** Keep this box still and reveal its [data-part] children in turn. */
  parts?: boolean;
};

/** Fades content up once, when it first scrolls into view. */
const Reveal = ({ children, delay = 0, className = "", parts = false }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${parts ? "reveal-parts" : ""} ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? (parts ? ({ "--after": `${delay}ms` } as React.CSSProperties) : { transitionDelay: `${delay}ms` }) : undefined}
    >
      {children}
    </div>
  );
};

export default Reveal;
