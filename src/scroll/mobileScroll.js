import { stopTravel } from "./scrollTo";

const DRAG = 1;
const COAST_MS = 315;
const SWIPE_THRESHOLD = 34;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
// Softly approach a pinned boundary rather than hitting a hard wall.
function approach(n, min, max, zone = 100) {
  if (n > max - zone) return max - zone * Math.exp(-(n - max + zone) / zone);
  if (n < min + zone) return min + zone * Math.exp((n - min - zone) / zone);
  return n;
};

// Keep the browser's scroll container and sticky positioning. Control only
// single-finger vertical drags and the short coast after release.
export function attachMobileScroll(wrapper, motion) {
  const events = new AbortController();
  const { signal } = events;
  let drag, frame;

  function preview(wheel, offset) {
    wheel.track.dispatchEvent(new CustomEvent("wheel-preview", {detail:offset}));
  }

  function cancel() {
    if (drag?.wheel && !drag.committed) preview(drag.wheel,0);
    cancelAnimationFrame(frame);
    drag = null;
  }

  function start(event) {
    cancel();
    if (motion.matches || event.touches.length !== 1 ||
        wrapper.style.overflowY === "hidden" || window.visualViewport?.scale > 1 ||
        event.composedPath().some(el => el.matches?.(
          "dialog,input,textarea,select,[contenteditable=true],[data-native-scroll]"
        ))) return;

    stopTravel();
    const point = event.touches[0];
    const y = wrapper.scrollTop;
    const track = wrapper.querySelector(".xp-native");
    // Other routes and the reduced motion layout can use native momentum.
    if (!track) return;
    const state = {
      x:point.clientX, y:point.clientY, last:point.clientY, time:event.timeStamp,
      origin:y, min:0, max:wrapper.scrollHeight-wrapper.clientHeight, speed:0
    };
    state.limit = state.max;
    {
      const rect = track.getBoundingClientRect();
      const top = y + rect.top - wrapper.getBoundingClientRect().top;
      const bottom = top + rect.height - wrapper.clientHeight;
      const rows = track.querySelectorAll(".xp-row");
      const step = (bottom - top) / rows.length;
      // Never fling through the entry stop, even from the preceding section.
      // Outside the wheel, keep native momentum: it runs off the main thread.
      if (y < top - 1 || y > bottom + 1) return;
      else {
        const index = Array.from(rows).findIndex(row => row.classList.contains("is-open"));
        state.wheel = { track, top, bottom, index: Math.max(0,index), step, count:rows.length };
      }
    }
    drag = state;
  }

  function move(event) {
    const d = drag;
    if (!d) return;
    if (!event.cancelable || event.touches.length !== 1) return cancel();
    const finger = event.touches[0];
    const delta = d.y - finger.clientY;
    if (!d.vertical && Math.abs(finger.clientX - d.x) > Math.abs(delta) * 1.15) return cancel();
    event.preventDefault();
    d.vertical = true;
    
    if (d.wheel) {
      
      const { top, bottom, index, count } = d.wheel;
      const next = index + Math.sign(delta);
      if (index >= 0 && next >= 0 && next < count) {
        // The wheel animates the labels. One scroll update selects exactly
        // one new stop, independent of finger speed or remaining drag length.
        preview(d.wheel, clamp(delta / (SWIPE_THRESHOLD * 3), -.92, .92));
        return;
      }
      if (Math.abs(delta) < SWIPE_THRESHOLD) return;
      // Continue into Work or Contact with the same outward gesture.
      preview(d.wheel,0);
      d.origin = next < 0 ? top : bottom;
      if (next < 0) d.max = top;
      else d.min = bottom;
      d.wheel = null;
    }
    const dt = Math.max(8,event.timeStamp - d.time);
    const velocity = (d.last - finger.clientY) * DRAG / dt;
    d.speed = Math.max(-2.45, Math.min(2.45, .4*d.speed + .6*velocity));
    d.last = finger.clientY;
    d.time = event.timeStamp;
    const raw = d.origin + delta * DRAG;
    wrapper.scrollTop = clamp(raw > d.max - 100 && d.max < d.limit ? approach(raw, -Infinity, d.max) : raw < d.min + 100 && d.min > 0 ? approach(raw, d.min, Infinity) : raw, d.min, d.max);
  }

  function end(event) {
    const d = drag;
    drag = null;
    if (d?.wheel) {
      const delta = d.y - (event.changedTouches[0]?.clientY ?? d.y);
      const {index, count, top, step} = d.wheel;
      const next = index + Math.sign(delta);
      if (Math.abs(delta) >= SWIPE_THRESHOLD && next >= 0 && next < count) {
        wrapper.scrollTop = top + (next + .5) * step;
      } else preview(d.wheel,0);
      return;
    }
    if (!d?.vertical || d.wheel || event.timeStamp - d.time > 90) return;
    const from = wrapper.scrollTop;
    const cap = wrapper.clientHeight * .84;
    const distance = clamp(d.speed * COAST_MS, Math.max(-cap,d.min-from), Math.min(cap,d.max-from));
    if (Math.abs(distance) < 2) return;
    // Match the release velocity even when a fast flick hits the travel cap.
    const duration = Math.min(970, Math.max(100, 3 * distance / d.speed));
    let written = from;
    const startTime = performance.now();
    function coast(now) {
      if (wrapper.style.overflowY === "hidden" || motion.matches || Math.abs(wrapper.scrollTop - written) > 2) return;
      const t = Math.max(0, Math.min(1, (now - startTime) / duration));
      const y = from + distance * (1 - (1-t)**3);
      written = Math.max(d.min, Math.min(d.max,y));
      wrapper.scrollTop = written;
      if (t < 1 && y > d.min && y < d.max) frame = requestAnimationFrame(coast);
    }
    frame = requestAnimationFrame(coast);
  }

  wrapper.addEventListener("touchstart",start,{passive:true,signal});
  wrapper.addEventListener("touchmove",move,{passive:false,signal});
  wrapper.addEventListener("touchend",end,{passive:true,signal});
  for (const name of ["portfolio:travel","touchcancel","wheel","keydown","resize"]) {
    window.addEventListener(name,cancel,{passive:true,signal});
  }
  motion.addEventListener("change",cancel,{signal});
  return () => { cancel(); events.abort(); };
}
