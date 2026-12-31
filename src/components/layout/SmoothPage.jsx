import Lenis from "lenis";
import { box } from "../../scroll/scroller";
import { stopTravel } from "../../scroll/scrollTo";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// Don't recalculate when a phone's address bar shows or hides.
ScrollTrigger.config({ ignoreMobileResize: true });


// Global lenis reference for programmatic scroll / stop / start control across components
// eslint-disable-next-line react-refresh/only-export-components
export const getLenis = () => globalLenis;

let globalLenis = null;
// This sibling mounts before the route's ScrollTriggers. Both nodes already
// exist in the DOM when its layout effect runs.
function ScrollSetup({ locked }) {
  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wrapper = box();
    wrapper.classList.add("native-scroll");
    wrapper.tabIndex = -1;
    wrapper.scrollTop = 0;
    ScrollTrigger.defaults({ scroller: wrapper });

    const reducedMotion = motion.matches;

    // Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      wrapper: wrapper,
      content: wrapper.firstElementChild || wrapper,
      lerp: reducedMotion ? 1 : 0.085,
      duration: reducedMotion ? 0 : 1.15,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.9,
      syncTouch: false,
      touchMultiplier: 1,
      infinite: false,
    });
    globalLenis = lenis;

    // Connect Lenis directly to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Drive Lenis inside gsap.ticker with zero lag smoothing
    gsap.ticker.lagSmoothing(0);
    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);

    // Scroll events don't bubble, so pass them on to the window listeners.
    const forward = () => window.dispatchEvent(new Event("scroll"));
    wrapper.addEventListener("scroll", forward, { passive: true });

    const handleMotionChange = (e) => {
      if (e.matches) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    motion.addEventListener("change", handleMotionChange);

    const first = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(first);
      stopTravel();
      motion.removeEventListener("change", handleMotionChange);
      gsap.ticker.remove(updateTicker);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      if (globalLenis === lenis) globalLenis = null;
      wrapper.removeEventListener("scroll", forward);
    };
  }, []);

  useLayoutEffect(() => {
    const wrapper = box();
    wrapper.style.overflowY = locked ? "hidden" : "";
    if (locked) {
      globalLenis?.stop();
    } else {
      globalLenis?.start();
    }
    // Arrow keys, Space and Page Down act on the focused scroll container.
    if (!locked && document.activeElement === document.body) wrapper.focus({ preventScroll: true });
  }, [locked]);
  return null;
}

export default function SmoothPage({ children, locked }) {
  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">
        <ScrollSetup locked={locked} />
        {children}
      </div>
    </div>
  );
}

