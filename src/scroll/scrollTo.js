import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flatten, restore, resync } from "./flatten";
import { maxY, pageY, setPageY } from "./scroller";
import { getLenis } from "../components/layout/SmoothPage";

// Back to top duration in milliseconds.
const RETURN_MIN = 1600;
const RETURN_MAX = 2800;

let ride;
export function stopTravel() {
  ride?.(false);
  const lenis = getLenis();
  if (lenis && lenis.isScrolling) {
    lenis.stop();
    lenis.start();
  }
}

// Zero speed and zero acceleration at both ends: no lurch and no hard brake.
const gentle = t => t * t * t * (t * (t * 6 - 15) + 10);

function glideTo(end, duration, done) {
  const lenis = getLenis();
  if (lenis && !reduced()) {
    const events = new AbortController();
    const finish = (completed) => {
      events.abort();
      ride = null;
      done?.(completed);
    };
    ride = finish;
    for (const name of ["wheel", "touchstart", "pointerdown", "keydown", "resize"]) {
      window.addEventListener(name, stopTravel, { capture: true, passive: true, signal: events.signal });
    }
    lenis.scrollTo(end, {
      duration: duration / 1000,
      easing: t => gentle(t),
      onComplete: () => finish(true),
    });
    return;
  }

  const from = pageY();
  const events = new AbortController();
  let frame, start;
  const finish = (completed) => {
    cancelAnimationFrame(frame);
    events.abort();
    ride = null;
    done?.(completed);
  };
  ride = finish;
  // Capture phase: hand control back before the scroll handlers see the input.
  for (const name of ["wheel", "touchstart", "pointerdown", "keydown", "resize"]) {
    window.addEventListener(name, stopTravel, { capture: true, passive: true, signal: events.signal });
  }
  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    setPageY(from + (end - from) * gentle(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else finish(true);
  };
  frame = requestAnimationFrame(step);
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function backToTop() {
  stopTravel();
  window.dispatchEvent(new Event("portfolio:travel"));
  if (reduced()) return setPageY(0);
  const root = document.documentElement;
  root.classList.add("returning-top");
  flatten();
  const screens = pageY() / innerHeight;
  const duration = Math.max(RETURN_MIN, Math.min(RETURN_MAX, 1200 + screens * 200));
  glideTo(0, duration, (completed) => {
    restore(completed);
    root.classList.remove("returning-top");
    ScrollTrigger.refresh();
    resync();
    window.dispatchEvent(new Event("scroll"));
  });
}

export function travelTo(top) {
  stopTravel();
  window.dispatchEvent(new Event("portfolio:travel"));
  const end = Math.round(Math.max(0, Math.min(maxY(), top)));
  if (reduced()) return setPageY(end);
  const screens = Math.abs(end - pageY()) / innerHeight;
  glideTo(end, Math.min(1400, 600 + screens * 120));
}

export function scrollToSection(selector) {
  const node = selector ? document.querySelector(selector) : null;
  if (selector && !node) return;
  // A pinned scene stays on screen, so aim for the top of its spacer.
  const anchor = node?.parentElement.matches(".sw-track, .xp-track") ? node.parentElement : node;
  travelTo(anchor ? anchor.getBoundingClientRect().top + pageY() : 0);
}

