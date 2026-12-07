import { useEffect } from "react";
import { prefersReducedMotion } from "./useFrameWhileVisible";

/**
 * A gentle scroll parallax for elements marked data-parallax="<factor>":
 * each drifts by (its centre - the viewport centre) * factor, capped at 10px,
 * through the `translate` property, so it composes with reveal and hover
 * transforms. Offsets are measured on load and resize only, never per frame.
 * Reduced motion: nothing moves.
 */
export function useScrollParallax() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let items: { el: HTMLElement; mid: number; k: number }[] = [];
    let raf = 0;
    const measure = () => {
      items = [...document.querySelectorAll<HTMLElement>("[data-parallax]")].map((el) => {
        el.style.translate = "";
        const r = el.getBoundingClientRect();
        return { el, mid: r.top + window.scrollY + r.height / 2, k: Number(el.dataset.parallax) || 0.04 };
      });
      update();
    };
    const update = () => {
      raf = 0;
      const view = window.scrollY + window.innerHeight / 2;
      for (const { el, mid, k } of items) {
        const y = Math.max(-10, Math.min(10, (mid - view) * k));
        el.style.translate = `0 ${y.toFixed(1)}px`;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const settle = window.setTimeout(measure, 600); // after fonts and pictures settle
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);
}
