// Let vertical and diagonal gestures scroll. Only a deliberate horizontal drag
// changes the project. Suppress the synthetic tap that can follow a swipe.
export function horizontalSwipe(node, step) {
  let origin, blockUntil = 0;
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  node.addEventListener("touchstart", e => {
    origin = e.touches.length === 1 ? e.touches[0] : null;
    blockUntil = 0;
  }, options);
  node.addEventListener("touchmove", e => {
    if (e.touches.length !== 1) origin = null;
  }, options);
  node.addEventListener("touchcancel", () => { origin = null; }, options);
  node.addEventListener("touchend", e => {
    if (!origin) return;
    const point = e.changedTouches[0];
    const dx = origin.clientX - point.clientX;
    const dy = origin.clientY - point.clientY;
    origin = null;
    if (Math.abs(dx) < Math.max(34, Math.abs(dy)*1.45)) return;
    blockUntil = performance.now() + 400;
    step(Math.sign(dx));
  }, options);
  node.addEventListener("click", e => {
    if (e.detail && performance.now() < blockUntil) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, {capture:true, signal:events.signal});
  return () => events.abort();
}
