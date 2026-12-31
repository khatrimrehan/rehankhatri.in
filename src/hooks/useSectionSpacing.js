import { useLayoutEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Measure inside each scene so the pin transforms don't affect the result.
export default function useSectionSpacing(ref) {
  useLayoutEffect(() => {
    const home = ref.current;
    const about = home.querySelector(".intro-about");
    const link = about.querySelector(".intro-link-mask");
    const work = home.querySelector(".sw-feature");
    const title = work.querySelector("h2");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function measure() {
      // Never re-measure while Back to top has the layout collapsed.
      if (reduced.matches || document.documentElement.classList.contains("returning-top")) return;
      const spare = about.getBoundingClientRect().bottom - link.getBoundingClientRect().bottom;
      // offsetTop excludes the heading’s entrance animation.
      let inset = 0;
      for (let el = title; el && el !== work; el = el.offsetParent) inset += el.offsetTop;
      const details = work.querySelector(".sw-details:not([hidden])");
      if (!details) return;
      const end = Math.max(...Array.from(details.children, el => el.offsetTop + el.offsetHeight));
      const tail = work.offsetHeight - details.offsetTop - end;
      home.style.setProperty("--about-space", Math.round(spare + inset) + "px");
      home.style.setProperty("--work-space", Math.round(tail) + "px");
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (document.documentElement.classList.contains("returning-top")) return;
        measure();
        ScrollTrigger.refresh();
      });
    }
    measure();
    const observer = new ResizeObserver(schedule);
    [about, about.querySelector(".intro-layout"), title, work].forEach(el => observer.observe(el));
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", schedule);
    };
  }, [ref]);
}
