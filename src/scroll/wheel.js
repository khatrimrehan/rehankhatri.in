import { settle } from "./scrollSettle";
import { box, maxY, pageY, setPageY } from "./scroller";

// The only desktop scroll writer while the wheel or trackpad is in use.
const WHEEL_SPEED = 0.65;
const MAX_STEP = 180;

export function attachWheel(motion) {
  const events = new AbortController();
  const { signal } = events;
  let frame = 0, y = 0, target = 0, time = 0, written = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };

  function run(now) {
    // Something else moved the page (scrollbar, refresh): let it win.
    if (Math.abs(pageY() - written) > 2) return stop();
    y = settle(y, target, Math.min(.05, Math.max(0, now - time) / 1000));
    time = now;
    const done = Math.abs(target - y) < .5;
    if (done) y = target;
    setPageY(y);
    written = pageY();
    frame = done ? 0 : requestAnimationFrame(run);
  }

  function onWheel(event) {
    const delta = event.deltaY;
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || motion.matches || box().style.overflowY === "hidden" ||
        !delta || Math.abs(event.deltaX) >= Math.abs(delta)) return;
    if (event.composedPath().some(node =>
      node.matches?.("dialog, textarea, select, [contenteditable=true], .menu-panel, [data-native-scroll]"))) return;
    event.preventDefault();
    const mode = event.deltaMode;
    const pixels = delta * (mode === 1 ? 16 : mode === 2 ? innerHeight : 1);
    // Small pixel deltas already carry the trackpad’s own acceleration.
    const magnitude = Math.abs(pixels);
    const fine = mode === 0 ? Math.min(1, Math.max(0, (100 - magnitude) / 80)) : 0;
    const step = Math.sign(pixels) * Math.min(MAX_STEP, magnitude * (WHEEL_SPEED + fine * (1 - WHEEL_SPEED)));
    if (!frame) { y = target = written = pageY(); time = performance.now(); }
    // Reversing drops the unfinished glide, so the page turns at once.
    if ((target - y) * step < 0) target = y;
    target = Math.max(0, Math.min(maxY(), target + step));
    if (!frame) frame = requestAnimationFrame(run);
  }

  window.addEventListener("wheel", onWheel, { passive: false, signal });
  for (const name of ["pointerdown", "keydown", "portfolio:travel"]) {
    window.addEventListener(name, stop, { passive: true, signal });
  }
  return () => { stop(); events.abort(); };
}
