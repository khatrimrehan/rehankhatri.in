import { pageY } from "../../scroll/scroller";
// Small loose grains that float off the outer edges of the portrait.
// It is a separate layer, so the portrait itself is never changed.

const AMOUNT = 300; // how many grains
const REACH = 45; // how far they travel (portrait is 1000 wide)

// centre and size of the face, which stays untouched
const FACE = { x: 446, y: 447, rx: 205, ry: 242 };
const KEEP_CLEAR = 1.3; // bigger = further away from the face

export default function edgeDrift(portrait, prepared) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const edge = [];
  for (const row of prepared.rows) {
    for (let i = 0; i < row.length; i += 4) {
      const x = row[i];
      const y = row[i + 1];
      const dx = x - FACE.x;
      const dy = y - FACE.y;
      if (Math.random() < .12 && Math.hypot(dx / FACE.rx, dy / FACE.ry) > KEEP_CLEAR && y < 760) {
        edge.push({ x, y, size: row[i + 2], angle: Math.atan2(dy, dx) });
      }
    }
  }
  if (!edge.length) return () => {};

  const grains = Array.from({ length: AMOUNT }, () => ({
    ...edge[Math.floor(Math.random() * edge.length)],
    offset: Math.random(),
    time: 4 + Math.random() * 4, // seconds per loop
    turn: (Math.random() - 0.5) * 1.2,
  }));

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = prepared.pixelSize;
  canvas.setAttribute("aria-hidden", "true");
  portrait.parentElement.appendChild(canvas);
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    pointerEvents: "none",
  });

  const ctx = canvas.getContext("2d");
  const start = performance.now();
  const page = portrait.closest(".noir-home");
  let frame;
  let last = 0;

  const draw = (now) => {
    frame = null;
    // rest while the menu is open or pixels are covering, and cap at 30fps
    if (document.hidden || pageY() > 8 || page?.inert || document.documentElement.dataset.covering) return;
    frame = requestAnimationFrame(draw);
    if (now - last < 32) return;
    last = now;
    const t = (now - start) / 1000;
    const show = Math.min(1, Math.max(0, t - 1) / 1.5); // waits for the portrait to form
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#2b2b2b";

    for (const g of grains) {
      const life = (t / g.time + g.offset) % 1;
      const angle = g.angle + g.turn;
      const x = g.x + Math.cos(angle) * REACH * life;
      const y = g.y + Math.sin(angle) * REACH * life - 12 * life;
      const s = Math.max(1, g.size * prepared.scale);
      ctx.globalAlpha = Math.sin(life * Math.PI) * 0.8 * show;
      ctx.fillRect(x * prepared.scale, y * prepared.scale, s, s);
    }
  };
  const resume = () => {
    if (!frame && !document.hidden && pageY() <= 8 && !page?.inert) frame = requestAnimationFrame(draw);
  };
  const observer = new MutationObserver(resume);
  if (page) observer.observe(page,{attributes:true, attributeFilter:["inert"]});
  window.addEventListener("scroll", resume, {passive:true});
  document.addEventListener("visibilitychange",resume);
  resume();
  return () => {
    observer.disconnect();
    window.removeEventListener("scroll",resume);
    document.removeEventListener("visibilitychange",resume);
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
