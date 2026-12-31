import { viewportReveal } from "./viewportReveal";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { box } from "../scroll/scroller";

gsap.registerPlugin(ScrollTrigger);

// Bind to the route's own scroll container. No timers or separate RAF loop.
// Keep the illustrated elements and the user's draggable prints independent.
export function pageMotion(root) {
  const mm = gsap.matchMedia();
  let stInstances = [];
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const scroller = box();
    viewportReveal(root, scroller);
    const enter = (selector, from, end = "top 62%", to = {}) => {
      root.querySelectorAll(selector).forEach((node, i) => {
        const initial = typeof from === "function" ? from(i) : from;
        const tween = gsap.fromTo(node, initial, {
          ...Object.fromEntries(Object.keys(initial).map(key => [key, key === "scale" ? 1 : 0])),
          ...to, ease:"power3.out",
          scrollTrigger:{trigger:node, scroller, start:"clamp(top 85%)", end:`clamp(${end})`, scrub:true, invalidateOnRefresh:true}
        });
        if (tween.scrollTrigger) stInstances.push(tween.scrollTrigger);
      });
    };
    const exit = (selector, to) => {
      root.querySelectorAll(selector).forEach(node => {
        const tween = gsap.to(node, {...to, ease:"power3.out",scrollTrigger:{
          trigger:node,scroller,start:"top 35%",end:"bottom top",scrub:true
        }});
        if (tween.scrollTrigger) stInstances.push(tween.scrollTrigger);
      });
    };

    // Keep the title still under the pointer. Scroll moves the portrait mark.

    // The accordion folds retain their own horizontal swipe transform.
    exit(".wa-heading h1",{xPercent:-8});
    exit(".wa-mark",{rotation:24});
    exit(".wa-book",{scale:.94,yPercent:-6});
    enter(".wa-stage",{scale:.94,y:26},"top 35%");
    enter(".wa-caption > *",i=>({y:24+16*i}),"top 76%");
    enter(".wa #contact a",{xPercent:-6},"top 76%");

    // Separate the drawing from the type, and build the stack in reading order.
    exit("#paper .heroText",{yPercent:-12});
    exit("#paper .drawing svg",{rotation:-5,scale:.89});
    enter("#paper .answers details",i=>({x:10+i*2}),"top 74%");
    enter("#paper .walk > div:first-child",{y:55},"top 45%");
    enter("#paper .layer h2",{xPercent:-5},"top 63%");
    enter("#paper .posters38 figure > div",i=>({y:[38,80,52][i] || 40}),"top 45%");
    enter("#paper .table47",{y:38},"top 48%");
    enter("#paper #contact h2",{y:45},"top 67%");

    // Case studies: zoom to a full frame, then separate device and notes.
    exit(".study h1",{xPercent:-7});
    enter(".study-art",{scale:.93},"top 22%");
    enter(".study-story h2",{y:42},"top 63%");
    enter(".study-story > div",i=>({y:24+24*(i%2)}),"top 68%");
    enter(".study-mobile img",{rotation:-4,y:58,scale:.94},"top 24%");
    enter(".study-palette i",i=>({scale:.8,y:12+i*8}),"top 78%");
    enter(".study nav a:first-child",{xPercent:-6},"top 80%");
  });
  return () => {
    stInstances.forEach(st => st.kill(true));
    mm.revert();
  };
}
