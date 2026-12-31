import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { box, isReturning } from "../../scroll/scroller";
import { registerPinned } from "../../scroll/flatten";
import createInkTransition from "../../animations/hero/inkTransition";

gsap.registerPlugin(ScrollTrigger, SplitText);

const LEAD = "I’m Rehan. I build web apps that are simple to use and careful in the details.";
const SUPPORT = "I’m studying BCA in Surat and extending my front-end work into full-stack development, one working project at a time.";

// The hero scrolls away as the dark introduction rises with the ink front.
export default function Introduction({ children }) {
  const scroller = useRef(null);
  const track = useRef(null);
  const hero = useRef(null);
  const canvas = useRef(null);
  const intro = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const mask = canvas.current, copy = intro.current, scene = hero.current;
      const ink = createInkTransition(canvas.current);
      const state = { p: 0 };

      const paint = () => {
        // Move the entire introduction up with the solid black ink front.
        // The same scroll progress drives this position in both directions.
        const blackEdge = ink.draw(state.p) * 100;
        intro.current.style.transform = `translate3d(0, ${blackEdge}%, 0)`;
        intro.current.style.setProperty("--about-reveal", state.p);
        hero.current.style.transform = `translateY(${-state.p * 45}%)`;
        hero.current.parentElement.style.backgroundColor = state.p >= 1 ? "transparent" : "var(--paper)";
        hero.current.style.visibility = blackEdge === 0 ? "hidden" : "";
        // Once ink is solid, expose the continuous black surface underneath.
        canvas.current.style.visibility = state.p >= 1 ? "hidden" : "";
      };

      paint();

      // CSS sticky holds the screen, which never jitters like a JS pin.
      const stage = track.current, spacer = scroller.current;
      const screens = matchMedia("(pointer: coarse)").matches ? 1.65 : 2.0;
      const setHeight = () => {
        if (!isReturning()) spacer.style.height = Math.round(stage.offsetHeight * screens) + "px";
      };
      stage.style.position = "sticky";
      stage.style.top = "0px";
      setHeight();
      ScrollTrigger.addEventListener("refreshInit", setHeight);

      // Run on a clock once the lead is lit, so pausing a swipe never
      // leaves the paragraph clipped halfway through a line.
      const link = copy.querySelector(".intro-link-rise");
      let reveal, visible = false;
      const split = SplitText.create(copy.querySelector(".intro-support"), {
        type: "lines", mask: "lines", linesClass: "support-line",
        autoSplit: true, tag: "span",
        onSplit({ lines }) {
          reveal = gsap.timeline({ paused: true })
            .fromTo(lines, { yPercent: 108 }, {
              yPercent: 0, duration: .56, stagger: .095, ease: "power3.out"
            })
            .fromTo(link, { yPercent: 115, visibility: "hidden" }, {
              visibility: "visible", yPercent: 0, duration: .5, ease: "power3.out"
            }, "<" + lines.length * .095);
          if (visible) reveal.progress(1);
          return reveal;
        }
      });
      const syncCopy = animation => {
        if (isReturning()) return;
        if (!visible && animation.time() >= 5.98) {
          visible = true;
          reveal.play();
        } else if (visible && animation.time() < 5.55) {
          visible = false;
          reveal.reverse();
        }
      };

      const tl = gsap.timeline({
        onUpdate() { syncCopy(this); },
        defaults: { ease: "none" },
        scrollTrigger: {
          invalidateOnRefresh: true,
          trigger: spacer,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
        },
      });
      tl.to(state, { p: 1, duration: 3, onUpdate: paint }, 0)
        .fromTo(".intro", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.75)
        .fromTo(
          ".intro-word",
          { color: "#303030" },
          { color: "#F2F0EB", duration: 0.55, stagger: { amount: 3.4 } },
          2.05,
        )
        // Preserve the existing scroll distance and handoff to Selected Work.
        .to({}, { duration: 1.3 });

      // Back to top: only the ink moves, over one screen of the flat page.
      const followReturn = () => {
        const top = spacer.getBoundingClientRect().top - box().getBoundingClientRect().top;
        const part = gsap.utils.clamp(0, 1, -top / stage.offsetHeight);
        tl.progress(part * 3 / tl.duration());
      };
      const unregister = registerPinned({
        stage, spacer,
        collapse() {
          tl.scrollTrigger.disable(false);
          reveal?.progress(1);
          spacer.style.height = stage.offsetHeight * 2 + "px";
          box().addEventListener("scroll", followReturn, { passive: true });
        },
        sync() {
          tl.progress(tl.scrollTrigger.progress);
          paint();
          syncCopy(tl);
        },
        expand(completed) {
          box().removeEventListener("scroll", followReturn);
          spacer.style.height = Math.round(stage.offsetHeight * screens) + "px";
          tl.scrollTrigger.enable(false, false);
          if (completed) {
            tl.progress(0);
            paint();
            visible = false;
            reveal?.pause(0);
          }
        },
      });

      const observer = new ResizeObserver(() => {
        ink.resize();
        paint();
      });
      observer.observe(canvas.current);

      return () => {
        observer.disconnect();
        unregister();
        box().removeEventListener("scroll", followReturn);
        split.revert();
        ScrollTrigger.removeEventListener("refreshInit", setHeight);
        stage.style.position = stage.style.top = spacer.style.height = "";
        for (const el of [mask,copy,scene]) {
          el.style.removeProperty("visibility");
          el.style.removeProperty("transform");
          el.style.removeProperty("--about-reveal");
        }
        scene.parentElement.style.removeProperty("background-color");
      };
    }, scroller);
    return () => mm.revert();
  }, []);

  return (
    <div ref={scroller} className="relative intro-scroll">
      <div ref={track} className="intro-track relative h-svh overflow-hidden">
        <div className="intro-scenes absolute inset-0 overflow-hidden">
          <div ref={hero} className="hero-scene absolute inset-x-0 top-0 h-svh">
            {children}
          </div>
          <canvas
            ref={canvas}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[6] h-full w-full [image-rendering:pixelated]"
          />

          <section
            ref={intro}
            aria-labelledby="intro-heading"
            className="intro intro-about invisible will-change-transform absolute inset-0 z-[7]"
          >
            <div className="intro-layout pt-30">
              <div className="intro-marker">
                <span aria-hidden="true" className="intro-watermark">ABOUT</span>
                <h2 id="intro-heading" className="intro-label">About</h2>
              </div>

              <div className="intro-content">
                <p className="intro-lead sm:pt-30" >
                  {LEAD.split(" ").map((word, index) => (
                    <span key={index}>
                      <span className="intro-word">{word}</span>{" "}
                    </span>
                  ))}
                </p>

                <div className="intro-end">
                  <p className="intro-support pt-2">{SUPPORT}</p>
                  <div className="intro-link-mask">
                    <div className="intro-link-rise">
                      <Link to="/about" data-magnet="" className="intro-about-link">
                        More about me <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
