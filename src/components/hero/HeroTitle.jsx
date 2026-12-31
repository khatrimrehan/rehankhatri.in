import { useLayoutEffect, useRef } from "react";
import Intro from "./Intro";
import "../../styles/hero-ink.css";

// Optical spacing in em, measured for the bundled RK Bold typeface.
const lines = [
  ["BEYOND", [-0.086, 0.004, -0.052, -0.071, -0.099, 0]],
  ["PIXELS.", [-0.058, -0.047, -0.047, -0.083, -0.036, -0.105, 0]],
];

// A spring per character lets the outline travel through the word like a ripple.
// Measure the stationary letter boxes, never the moving faces inside them.
function bindTitle(title) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cells = Array.from(title.querySelectorAll(".glyph"), node => ({
    node, face: node.firstElementChild, height: 0, velocity: 0, amount: 0, goal: 0, tilt: 0
  }));
  let frame = 0, last = 0, timeout, bounds, dirty = true;
  const events = new AbortController();
  const listen = (el, key, fn) => el.addEventListener(key, fn, {passive:true, signal:events.signal});
  const invalidate = () => { dirty = true; };
  const observer = new ResizeObserver(invalidate);
  observer.observe(title);

  function measure() {
    bounds = title.getBoundingClientRect();
    for (const c of cells) {
      const box = c.node.getBoundingClientRect();
      c.x = box.left + box.width * .5;
      c.y = box.top + box.height * .5;
      c.height = box.height;
    }
    dirty = false;
  }
  function draw(now) {
    const step = Math.min(1.7,Math.max(.25,(now - last) / 16.67));
    last = now;
    frame = 0;
    let moving = false;
    for (const c of cells) {
      if (!(c.goal || c.amount || c.velocity)) continue;
      c.velocity = (c.velocity + (c.goal - c.amount) * .19 * step) * (.61 ** step);
      c.amount += c.velocity * step;
      if (Math.abs(c.amount - c.goal) + Math.abs(c.velocity) < .002) {
        c.amount = c.goal;
        c.velocity = 0;
      } else moving = true;
      const k = Math.max(0,c.amount);
      if (k === 0) {
        c.face.removeAttribute("style");
        continue;
      }
      c.face.style.transform = 'translateY(' + (-k * .076) + 'em) skewX(' + (-6*k) +
        'deg) rotate(' + c.tilt * k * .7 + 'deg) scaleY(' + (1+k*.06) + ')';
      c.face.style.setProperty("--solid", Math.max(0, 1 - k * 1.36));
      c.face.style.setProperty("--soft", Math.min(3, Math.abs(c.velocity)*22) + 'px');
    }
    if (moving) frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
  }
  function release() {
    clearTimeout(timeout);
    for (const c of cells) c.goal = 0;
    wake();
  }
  function move(e) {
    if (motion.matches) return;
    if (dirty || e.type === "pointerenter" || e.type === "pointerdown") measure();
    const {clientX:x,clientY:y} = e;
    if (y > bounds.bottom + 15 || y < bounds.top - 15) return release();
    const pressed = e.type === "pointerdown";
    for (const c of cells) {
      const dx = (x - c.x) / c.height, dy = (y - c.y) / c.height;
      const distance = dx * dx + dy * dy * 1.45;
      c.goal = distance > 4 ? 0 : Math.exp(-distance * 1.1) * (pressed ? 1.35 : 1);
      c.tilt = Math.max(-5,Math.min(5,dx*6));
    }
    wake();
    clearTimeout(timeout);
    if (pressed || e.pointerType === "touch") timeout = setTimeout(release, 340);
  }
  function stop() {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    frame = 0;
    for (const c of cells) {
      c.goal = c.velocity = c.amount = 0;
      c.face.removeAttribute("style");
    }
  }
  listen(title,"pointerenter",move);
  listen(title,"pointermove",move);
  listen(title,"pointerdown",move);
  listen(title,"pointerleave",e => { if (e.pointerType !== "touch") release(); });
  listen(title,"pointercancel",release);
  listen(window,"scroll",() => { invalidate(); if (cells.some(c => c.goal)) release(); });
  listen(window,"blur",stop);
  listen(motion,"change",stop);
  return () => { events.abort(); observer.disconnect(); stop(); };
}

export default function HeroTitle() {
  const title = useRef(null);
  useLayoutEffect(() => bindTitle(title.current), []);
  return (
    <section className="noir-copy">
      <p className="noir-role noir-meta">Frontend Developer / Surat, India</p>
      <h1 ref={title} className="hero-title" aria-label="Beyond Pixels.">
        {lines.map(([word, spacing], row) => (
          <span key={word} className="hero-word" aria-hidden="true">
            {[...word].map((letter, i) => (
              <span key={i} className="glyph"
                style={{ marginRight: spacing[i] + "em", "--step": (row * 3 + i) * 37 + "ms" }}>
                <span data-letter={letter}>{letter}</span>
              </span>
            ))}
          </span>
        ))}
      </h1>
      <Intro />
    </section>
  );
}
