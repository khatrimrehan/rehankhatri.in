import edgeDrift from "../../animations/hero/edgeDrift";
import { useEffect, useRef, useState } from "react";
import portrait from "../../assets/IMG_0964.webp";
import { prepare, run } from "../../animations/hero/particles";

// Kept between visits, so coming back to Home never rebuilds the portrait
// in the middle of a page transition.
let cache = null;
let formedOnce = false;

// Prepare the dots behind the existing loader, then animate them on its onDone.
export default function Mascot({ ready }) {
  const canvas = useRef(null);
  const [dots, setDots] = useState(() => cache);

  useEffect(() => {
    const image = new Image();
    let observer;
    let previous = 0;
    function rebuild() {
      const width = canvas.current?.parentElement.clientWidth;
      if (previous && matchMedia("(pointer: coarse)").matches) return;
      if (!width) return;
      // Match the first version's device-aware density without allocating
      // larger than a 1600px buffer even on high-DPI screens.
      const pixels = Math.min(
        960,
        Math.max(
          400,
          Math.round(width * Math.min(window.devicePixelRatio || 1, 1.25)),
        ),
      );
      if (Math.abs(pixels - previous) < 24) return;
      previous = pixels;
      if (!cache || Math.abs(pixels - cache.pixelSize) >= 24)
        cache = prepare(image, pixels);
      setDots(cache);
    }
    image.onload = () => {
      rebuild();
      observer = new ResizeObserver(rebuild);
      observer.observe(canvas.current.parentElement);
    };
    image.src = portrait;
    return () => {
      image.onload = null;
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!ready || !dots) return;
    const dispose = run(canvas.current, dots, !formedOnce);
    const stopDrift = matchMedia("(pointer: coarse)").matches ? () => {} : edgeDrift(canvas.current, dots);
    formedOnce = true;
    return () => {
      stopDrift();
      dispose?.();
    };
  }, [ready, dots]);

  return (
    <div className="hero-portrait">
      <canvas
        ref={canvas}
        role="img"
        aria-label="Monochrome particle portrait of Rehan Khatri"
        width="1000"
        height="1000"
        className="h-full w-full"
      />
    </div>
  );
}
