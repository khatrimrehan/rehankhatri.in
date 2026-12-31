import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isReturning } from "../../scroll/scroller";
import { registerPinned } from "../../scroll/flatten";
import { travelTo } from "../../scroll/scrollTo";

// Project seven labels onto a drum. The back of the drum is transparent,
// so wrapping a label across the hidden seam never flashes on screen.
export function mountWheel(stage, select, sequence) {
  const track = stage.parentElement;
  const rows = Array.from(stage.querySelectorAll(".xp-row"), row => ({
    row, title: row.querySelector("button"), copy: row.querySelector(".xp-copy"), panel: row.querySelector(".xp-fold")
  }));
  const count = rows.length;
  const dial = stage.querySelector(".xp-dial");
  const playhead = { value: 0 };
  track.classList.add("xp-sequence");
  track.classList.add("xp-native");
  let current = -1;
  let tween;
  const touch = matchMedia("(pointer: coarse)").matches || matchMedia("(max-width: 768px)").matches;
  function draw() {
    const position = playhead.value;
    if (dial) dial.style.transform = "rotate(" + position * 360 / count + "deg)";
    rows.forEach(({row, title, copy, panel}, i) => {
      const d = i - position - count * Math.round((i - position) / count);
      const distance = Math.abs(d);
      const angle = d * (touch ? .75 : .53);
      const focus = Math.max(0, 1 - distance);
      const light = focus * focus * (3 - 2 * focus);
      const y = Math.sin(angle) * (touch ? 28 : 36) + Math.sign(d) * (1 - light) * 6;
      const scale = (.72 + .28 * light - .075 * distance);
      const fade = Math.max(0, 1 - distance / (touch ? 1.8 : 2.85));
      row.style.visibility = fade ? "visible" : "hidden";
      if (!fade) return;
      title.style.transform = `translate3d(${(1-Math.cos(angle))*7}vw,${y - light*7}svh,0) rotateX(${-d*(touch ? 14 : 21)}deg) scale(${scale})`;
      title.style.opacity = fade ** (touch ? 2.2 : 1.45);
      title.style.filter = touch ? `blur(${Math.max(0, Math.min(2,(distance-.45)*1.2))}px)` : `blur(${Math.max(0, Math.min(3,(distance-.65)*1.5))}px)`;
      // Clear text from the focus band before the next heading crosses it.
      copy.style.opacity = Math.max(0, 1 - distance * (touch ? 3.5 : 3));
      panel.style.opacity = touch ? (distance < 0.6 ? light : 0) : light;
      panel.style.transform = `translate3d(0,${d*3}svh,0) scale(${.96+.04*light})`;
    });
  }
  function sync({progress}) {
    if (isReturning()) return;
    const pos = gsap.utils.clamp(0, count, progress * count);
    const next = Math.min(count - 1, Math.floor(pos));
    if (next === current || (current >= 0 && pos > current - .055 && pos < current + 1.055)) return;
    const first = current === -1;
    current = next;
    select(next);
    tween?.kill();
    if (first || stage.classList.contains("paused")) {
      playhead.value = next;
      draw();
    } else {
      tween = gsap.to(playhead, {value:next, duration:.49, ease:"power2.out", onUpdate:draw});
    }
  }
  // Give immediate feedback on short drags, and ease back if released early.
  function preview({detail}) {
    if (stage.classList.contains("paused") || current < 0) return;
    
    tween?.kill();
    if (!detail) {
      tween = gsap.to(playhead, {value:current, duration:.32, ease:"power2.out", onUpdate:draw});
      return;
    }
    playhead.value = gsap.utils.clamp(0, count-1, current + detail);
    draw();
  }
  track.addEventListener("wheel-preview", preview);
  const trigger = ScrollTrigger.create({
    trigger:track, start:"top top", end:"bottom bottom", scrub: 0.35,
    onUpdate:sync, onRefresh:sync
  });
  sync(trigger);
  ScrollTrigger.refresh();
  const unregister = registerPinned({
    stage, spacer: track,
    collapse() { tween?.kill(); track.style.height = stage.offsetHeight + "px"; },
    expand(completed) {
      track.style.height = "";
      if (!completed) return;
      current = 0;
      playhead.value = 0;
      select(0);
      draw();
    },
  });
  sequence.current = index => {
    const step = (index + count) % count;
    travelTo(trigger.start + (trigger.end - trigger.start) * (step + .5) / count);
  };
  return () => {
    track.removeEventListener("wheel-preview", preview);
    unregister();
    track.style.height = "";
    tween?.kill();
    sequence.current = null;
    track.classList.remove("xp-sequence","xp-native");
    for (const { row,title,copy,panel } of rows) {
      copy.style.opacity = "";
      row.style.visibility = "";
      title.style.transform = title.style.opacity = title.style.filter = "";
      panel.style.transform = panel.style.opacity = "";
    }
  };
}
