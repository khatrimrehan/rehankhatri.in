import { useEffect, useRef } from "react";
import "../../styles/ink.css";

export default function InkCursor() {
  const layer = useRef(null);
  const point = useRef(null);
  useEffect(() => {
    // No ink on phones: a blurred patch chasing the finger makes scrolling stutter.
    if (matchMedia("(pointer: coarse)").matches) return;
    const node = layer.current, nib = point.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const events = new AbortController();
    const listen = (el, name, fn) => el.addEventListener(name, fn, {
      passive: true, capture: true, signal: events.signal,
    });
    let target, mode, magnet, rect, onTouch, fadeTimer;
    // A single soft patch stays centered under the pointer. Only its opacity
    // animates, so quick movements never draw a trail across the page.
    function fade() {
      clearTimeout(fadeTimer);
      node.classList.remove("is-moving");
    }
    function release() {
      if (magnet) magnet.style.removeProperty("transform");
      magnet = null;
    }
    function leave() {
      release();
      root.classList.remove("has-nib");
      target = mode = null;
      nib.hidden = true;
      fade();
    }
    function stroke(e) {
      if (motion.matches || document.hidden) return;
      const touch = !!e.touches;
      if (e.pointerType === "touch") return;
      if (touch && e.touches.length !== 1) return leave();
      const {clientX:x, clientY:y} = touch ? e.touches[0] : e;
      const el = e.composedPath()[0];
      if (!(el instanceof Element)) return;
      if (el !== target || touch !== onTouch) {
        const special = el.closest(".hit, .xp-list");
        const native = el.closest("input, textarea, select, dialog, [contenteditable]");
        const interactive = el.closest("a,button,.sw picture");
        const next = !touch && el.closest("[data-magnet]");
        if (magnet !== next) {
          release();
          if (next) {
            magnet = next;
            rect = magnet.getBoundingClientRect();
          }
        }
        mode = native ? "native" : special ? "art" : interactive ? "action" : "plain";
        target = el;
        onTouch = touch;
        node.dataset.kind = mode;
        node.classList.toggle("is-touch", touch);
        root.classList.toggle("has-nib", !touch && mode !== "native" && mode !== "art");
        nib.hidden = touch || mode === "native" || mode === "art";
        nib.dataset.kind = mode;
      }
      if (mode === "native") return fade();
      if (magnet) {
        const dx = (x - rect.left - rect.width / 2) * .12;
        const dy = (y - rect.top - rect.height / 2) * .21;
        magnet.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
      }
      const position = 'translate3d(' + x + 'px,' + y + 'px,0)';
      if (!nib.hidden) nib.style.transform = position;
      node.style.transform = position;
      node.classList.add("is-moving");
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(fade, touch ? 100 : 135);
    }
    listen(window, "pointermove", stroke);
    listen(window, "pointerdown", stroke);
    // Touch events keep coming after native pan cancels pointer events.
    listen(window, "touchstart", stroke);
    listen(window, "touchmove", stroke);
    listen(window, "touchcancel", leave);
    listen(window, "pointerout", e => { if (!e.relatedTarget && e.pointerType !== "touch") leave(); });
    listen(window, "scroll", () => {
      release();
      target = null;
      if (mode === "art") leave();
    });
    listen(window, "blur", leave);
    listen(document, "visibilitychange", leave);
    listen(window, "resize", leave);
    listen(window, "keydown", e => { if (e.key === "Tab") leave(); });
    listen(motion, "change", leave);
    return () => { events.abort(); leave(); };
  }, []);

  return <>
    <div ref={layer} className="cursor-blur" aria-hidden="true"/>
    <div ref={point} className="ink-nib" aria-hidden="true" hidden/>
  </>;
}
