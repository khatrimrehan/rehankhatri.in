import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { box } from "../scroll/scroller";

gsap.registerPlugin(ScrollTrigger, SplitText);

// How far each effect travels, and how much it trails the scroll (seconds).
const LAG = 0.5;

// Every effect is tied to the scroll position, so it plays forwards and back.
// Only translate, rotate, scale and opacity are used, which keeps it smooth.
function kit(scope, splits) {
  const all = selector => [...scope.querySelectorAll(selector)];
  const split = (selector, type) => all(selector).flatMap(node => {
    const s = SplitText.create(node, { type: type === "chars" ? "words,chars" : "words", aria: "auto" });
    splits.push(s);
    return s[type];
  });
  const scrub = (targets, trigger, from, to, start, end) => {
    if (!targets.length || !trigger) return;
    targets.forEach(t => t.setAttribute("data-cine", ""));
    gsap.fromTo(targets, from, {
      ...to, ease: "power2.out", stagger: { amount: 0.6 },
      scrollTrigger: { trigger, scroller: box(), start, end, scrub: LAG, invalidateOnRefresh: true }
    });
  };
  // Arrive from below as the trigger moves up the screen.
  const rise = (targets, trigger, start = "top 92%", end = "top 30%", y = "1.1em", rotate = "0deg") =>
    scrub(targets, trigger, { opacity: 0, translate: "0px " + y, rotate },
      { opacity: 1, translate: "0px 0em", rotate: "0deg" }, start, end);
  return { all, split, scrub, rise };
}

const motion = "(prefers-reduced-motion: no-preference)";

export function homeCinema(root) {
  const home = root.querySelector(".home-surface");
  if (!home) return () => {};
  const mm = gsap.matchMedia();
  mm.add(motion, () => {
    const splits = [];
    const { all, split, scrub, rise } = kit(root, splits);

    // 1. Hero: the headline breaks apart and leaves as the ink arrives.
    const intro = root.querySelector(".intro-scroll");
    const away = (targets, to) => scrub(targets, intro,
      { translate: "0px 0px", opacity: 1 }, to, "top top", () => "+=" + innerHeight * 0.75);
    // Each line leaves as one piece, so the letters never fall out of line.
    away(all(".hero-word:first-child"), { translate: "-80px -90px", opacity: 0 });
    away(all(".hero-word:last-of-type"), { translate: "80px -50px", opacity: 0 });
    away(all(".noir-role"), { translate: "-90px 0px", opacity: 0 });
    away(all(".noir-copy .hero-title ~ *"), { translate: "0px -60px", opacity: 0 });
    away(all(".noir-status"), { translate: "90px 0px", opacity: 0 });
    away(all(".noir-art"), { translate: "0px -70px", opacity: 0.2 });

    // 2. About: the giant word slides across behind the text.
    scrub(all(".intro-watermark, .intro-ghost"), intro,
      { translate: "18% 0px" }, { translate: "-12% 0px" }, "top top", "bottom top");

    // 3. Selected work: heading, frame, then the project text.
    const work = root.querySelector(".sw-track");
    rise(split(".sw-top h2", "words"), work, "top 90%", "top 15%", "1.4em", "12deg");
    rise(all(".sw-top > :not(h2)"), work, "top 80%", "top 10%", "40px");
    scrub(all(".sw-window"), work, { scale: 0.82, opacity: 0.2 }, { scale: 1, opacity: 1 }, "top bottom", "top top");
    // Project text is animated by block: splitting hidden panels loses spaces.
    rise(all(".sw-details h3"), work, "top 60%", "top top", "1.2em", "6deg");
    rise(all(".sw-details p"), work, "top 45%", "top top", "40px");
    rise(all(".sw-details a"), work, "top 35%", "top top", "30px");

    // 4. Expertise: title letters, then each skill name.
    const skills = root.querySelector(".xp-track") || root.querySelector(".xp");
    rise(split(".xp-top h2", "words"), skills, "top 90%", "top 20%", "1.4em", "12deg");
    rise(all(".xp-top button"), skills, "top 70%", "top 10%", "30px");
    rise(split(".xp-heading", "words"), skills, "top 75%", "top top", "1.2em");
    rise(split(".xp-copy p", "words"), skills, "top 50%", "top top");
    rise(all(".xp-copy span, .xp-art"), skills, "top 40%", "top top", "40px");

    // 6. Footer columns. The signature writes itself separately.
    const footer = root.querySelector(".sig");
    rise(split(".sig-label, .sig-email, .sig nav a", "words"), footer, "top 85%", "clamp(top 25%)");
    rise(all(".sig-base > *"), footer, "top 70%", "clamp(top 20%)", "24px");

    return () => splits.forEach(s => s.revert());
  });
  return () => mm.revert();
}

// 5. The contact postcard lives in a shadow root, so it is set up from there.
export function contactCinema(shadow, host) {
  const mm = gsap.matchMedia();
  mm.add(motion, () => {
    // Wrap the loose words of the sentence so each can move on its own.
    const letter = shadow.querySelector(".letter");
    const walk = document.createTreeWalker(letter, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.textContent.trim() && !n.parentElement.closest(".strip")
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const texts = [];
    while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(node => node.replaceWith(...node.textContent.split(/(\s+)/).map(part => {
      if (!part.trim()) return document.createTextNode(part);
      const span = document.createElement("span");
      span.textContent = part;
      span.style.display = "inline-block";
      return span;
    })));
    const splits = [];
    const { all, split, rise } = kit(shadow, splits);
    rise(split("header .label", "words"), host, "top 90%", "top 40%", "1.4em", "12deg");
    rise(all("header .track, .micro"), host, "top 85%", "top 35%", "30px");
    rise(all(".letter span:not(.unit, .measure, #schedule), .letter label.strip"), host, "top 80%", "top 5%", "1em", "5deg");
    rise(all(".controls > *, .direct-mail"), host, "top 40%", "clamp(top top)", "36px");
    return () => splits.forEach(s => s.revert());
  });
  return () => mm.revert();
}
