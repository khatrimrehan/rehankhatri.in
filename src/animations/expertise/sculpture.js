import { renderer } from "./metal";

// Reuse one renderer for the visible, expanded panel.
export function createSculpture() {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cursor = document.createElement("div");
  cursor.className = "xp-sculpture";
  cursor.setAttribute("aria-hidden", "true");
  const still = new Image();
  still.alt = "";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 280;
  canvas.style.opacity = "0";
  cursor.append(still, canvas);
  let index = -1, frame = 0, gpu, resumeTimer, failed = false, paused = false;
  let prev = 0, clock = 0, x = 0, y = 0, tx = 0, ty = 0;

  function fallback() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.style.opacity = "0";
    still.style.visibility = "visible";
    cursor.classList.toggle("xp-spin", !motion.matches && !paused);
  }
  function loseContext() {
    failed = true;
    fallback();
  }
  function paint(now) {
    frame = 0;
    if (index < 0 || document.hidden || paused || motion.matches || failed) return;
    try {
      if (!gpu) {
        gpu = renderer(canvas);
        if (!gpu) return loseContext();
      }
      if (!prev || now - prev >= 30) {
        clock += prev ? Math.min(55, now - prev) * .00085 : 0;
        prev = now;
        x += (tx - x) * .15;
        y += (ty - y) * .15;
        gpu.paint(index, clock, x, y);
        if (canvas.style.opacity !== "1") {
          canvas.style.opacity = "1";
          still.style.visibility = "hidden";
          cursor.classList.remove("xp-spin");
        }
      }
      frame = requestAnimationFrame(paint);
    } catch {
      loseContext();
    }
  }
  // Keep the last frame on screen during a gesture. Build only the requested
  // mesh, once the wheel or touch stream has gone quiet.
  function deferRender() {
    if (index < 0 || paused || motion.matches || failed) return;
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      prev = 0;
      frame = requestAnimationFrame(paint);
    }, 160);
  }
  function hide() {
    clearTimeout(resumeTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    index = -1;
    cursor.remove();
  }
  function move(left,top) {
    tx = left / innerWidth - .5;
    ty = top / innerHeight - .5;
  }
  function show(i,panel) {
    index = i;
    clock = prev = x = y = tx = ty = 0;
    still.src = "/forms/" + index + ".png";
    panel.append(cursor);
    pause(paused);
  }
  function pause(value) {
    clearTimeout(resumeTimer);
    paused = value;
    fallback();
    if (index >= 0 && !paused && !motion.matches && !failed && !document.hidden)
      deferRender();
  }
  window.addEventListener("scroll", deferRender, { passive: true });
  const sync = () => pause(paused);
  canvas.addEventListener("webglcontextlost", loseContext);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  return { show, hide, pause, move, destroy() {
    hide();
    window.removeEventListener("scroll", deferRender);
    gpu?.release();
    canvas.removeEventListener("webglcontextlost", loseContext);
    document.removeEventListener("visibilitychange", sync);
    motion.removeEventListener("change", sync);
  }};
}
