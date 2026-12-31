import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ACCENT, BG, DOTS, MOBILE } from "../data/loader";
import rollDigits from "../animations/loader/rollDigits";

function makePixelWave(canvas, bg, accent) {
  const ctx = canvas.getContext('2d');
  const cols = canvas.width, rows = canvas.height;
  const max = Math.hypot((cols-1)/2, (rows-1)/2) || 1;
  const delays = Array.from({length: cols*rows}, (_,i) => .7*Math.hypot(i%cols-(cols-1)/2, Math.floor(i/cols)-(rows-1)/2)/max);
  const rgb = color => [1,3,5].map(i => parseInt(color.slice(i,i+2),16));
  const ink = rgb(bg), flash = rgb(accent);
  const frame = ctx.createImageData(cols,rows);
  const pixels = frame.data;
  // Paint a single small buffer per frame instead of one canvas call per tile.
  const draw = time => {
    for (let i=0; i<delays.length; i++) {
      const age = time - delays[i];
      const color = age < 0 ? ink : flash;
      const k = i*4;
      pixels[k] = color[0];
      pixels[k+1] = color[1];
      pixels[k+2] = color[2];
      pixels[k+3] = age < .12 ? 255 : 255 * (.22-age) / .1;
    }
    ctx.putImageData(frame,0,0);
  };
  draw(-1);
  return draw;
}

export default function useLoaderTimeline({ root, count, onReveal, onDone, rows, cols }) {
  useLayoutEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone });
      tl.timeScale(1.7);
      const canvas = root.current.querySelector(".pixel-wave");
      const draw = makePixelWave(canvas, BG, ACCENT);
      const wave = { time: 0 };

      gsap.set(".greet, .logo", { autoAlpha: 0 });
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const strokes = gsap.utils.toArray(".name-stroke");
      gsap.set(strokes, { clipPath: "inset(0 100% 0 0)", webkitTextFillColor: "transparent" });

      // symbols appear and drift slowly
      gsap.from(".sym", {
        autoAlpha: 0,
        duration: 0.8,
        stagger: { amount: 1, from: "random" },
      });
      gsap.to(".sym", {
        y: () =>
          MOBILE ? gsap.utils.random(-8, 8) : gsap.utils.random(-30, 30),
        rotation: MOBILE ? "+=4" : "+=15",
        duration: MOBILE ? 4 : 3,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // 1. quick greetings
      gsap.utils.toArray(".greet").forEach((el) => {
        tl.set(el, { autoAlpha: 1 }).set(el, { autoAlpha: 0 }, "+=0.9");
      });

      // Draw the outline, hold it briefly, then fill before the RK reveal.
      tl.addLabel("name").set(".loader-name", { autoAlpha: 1 });
      if (reduced || !strokes.length) {
        tl.set(strokes, { clipPath: "inset(0 0% 0 0)", webkitTextFillColor: "currentColor" });
      } else {
        tl.to(strokes, {
          clipPath: "inset(0 0% 0 0)", duration: 0.94, stagger: { amount: 0.18 },
          ease: "power1.inOut",
        }, "name").to(strokes, {
          webkitTextFillColor: getComputedStyle(root.current).color, duration: 0.32, stagger: { amount: 0.08 },
          ease: "sine.inOut",
        }, "name+=1.2");
      }
      tl.to(".loader-name", { autoAlpha: 0, duration: 0.5, ease: "power1.inOut" }, "name+=2.1")
        // 3. pixel logo builds row by row
        .set(".logo", { autoAlpha: 1 })
        .from(".dot", {
          autoAlpha: 0,
          fill: ACCENT,
          duration: 0.3,
          stagger: (i) => Math.hypot(DOTS[i].x - 5, DOTS[i].y - 3) * 0.09,
        })
        // 4. reveal
        .addLabel("reveal", "+=0.3")
        .to(
          ".logo",
          { scale: 2.5, autoAlpha: 0, duration: 0.5, ease: "power3.in" },
          "reveal-=0.2",
        )
        .to(".ui", { autoAlpha: 0, duration: 0.25 }, "reveal")
        .set(canvas, { backgroundColor: "transparent" }, "reveal")
        .to(wave, { time: .92, duration: .92, ease: "none", onUpdate: () => draw(wave.time) }, "reveal");

      tl.call(onReveal, null, "reveal+=0.10");

      // counter and line run together
      const n = { v: 0 };
      const time = tl.labels.reveal;
      tl.to(
        n,
        {
          v: 100,
          duration: time,
          ease: "power2.inOut",
          onUpdate: () => rollDigits(count.current, n.v),
        },
        0,
      );
      tl.fromTo(
        ".line",
        { scaleX: 0 },
        { scaleX: 1, duration: time, ease: "power2.inOut" },
        0,
      );
    }, root);

    return () => {
      ctx.revert();
      document.body.style.overflow = oldOverflow;
    };
  }, [root, count, onReveal, onDone, rows, cols]);
}
