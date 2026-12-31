import { horizontalSwipe } from "../../scroll/horizontalSwipe";
import { useLayoutEffect, useRef } from "react";


import { travelTo, scrollToSection } from "../../scroll/scrollTo";
import { ArrowUpRight, ArrowRight, ArrowLeft } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../../styles/projects.css";

import { isReturning } from "../../scroll/scroller";
import { registerPinned } from "../../scroll/flatten";

gsap.registerPlugin(ScrollTrigger);

import { featured as projects, projects as archiveProjects } from "../../data/projects";
import { Link } from "react-router";

const number = n => String(n).padStart(2, "0");
const clamp = gsap.utils.clamp(0, 1);
const ease = gsap.parseEase("power1.inOut");
// Scroll distance per project, in screen heights.
const STEP = matchMedia("(pointer: coarse)").matches ? 1.0 : .72;
// Part of each step where the frame rests before and after the wave.
const HOLD = .085;



function setupSlides(stage, go) {
  const pics = [...stage.querySelectorAll("picture")];
  const details = [...stage.querySelectorAll(".sw-details")];
  const hit = stage.querySelector(".hit");
  const cursor = hit.firstElementChild;
  const count = stage.querySelector(".sw-current");
  const [previous, next] = stage.querySelectorAll(".work-step");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const state = { pos: 0 };
  const total = projects.length - 1;
  let last = -1, pointerFrame, w = 0, h = 0;

  function move(e) {
    if (!fine.matches || e.pointerType === "touch") return;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const box = hit.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      hit.classList.toggle("flip", x > box.width - 180);
      stage.style.setProperty("--panX", ((.5 - x / box.width) * 1.6) + "%");
      stage.style.setProperty("--panY", ((.5 - y / box.height) * 1.6) + "%");
      cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    });
  }

  function draw() {
    const pos = state.pos;
    const index = Math.round(pos);
    const base = Math.min(total - 1, Math.floor(pos));
    const t = ease(clamp((pos - base - HOLD) / (1 - HOLD * 2)));
    if (last !== index) {
      details.forEach((d, i) => { d.hidden = i !== index; });
      count.textContent = number(index + 1);
      count.animate([{opacity:0, transform:"translateY(6px)"}, {opacity:1, transform:"none"}], {duration:320});
      hit.querySelector("em").textContent = projects[index].name;
      previous.disabled = index === 0;
      next.disabled = index === total;
      hit.setAttribute("aria-label", "View " + projects[index].name);
      last = index;
    }
    // The original liquid rise. Only two images are drawn, the wave flattens
    // to nothing at both ends, and reverse scrolling uses the same path.
    pics.forEach((pic, i) => {
      const show = (i === base && t < 1) || (i === base + 1 && t > 0);
      if (pic.hidden === show) pic.hidden = !show;
      if (!show) return;
      const image = pic.lastElementChild;
      if (i === base || t === 1) {
        pic.style.clipPath = "none";
        image.style.transform = "";
        return;
      }
      const a = h * .115 * Math.sin(Math.PI * t), y = h * (1 - t);
      const b = a * Math.cos(t * 5), c = a * Math.sin(t * 5);
      const edge = [
        "M", 0, y + b, "C", w * .21, y - 2 * c, w * .31, y + 2 * c - b, w * .5, y,
        "S", w * .8, y - 2 * b + c, w, y + b, "V", h, "H", 0, "Z"
      ].join(" ");
      pic.style.clipPath = 'path("' + edge + '")';
      image.style.transform = "scale(" + (1 + (fine.matches ? .1 : .038) * (1 - t)) + ")";
    });
  }
  // Cache the frame size so drawing never forces a layout.
  const measure = () => {
    const frame = pics[0].parentElement;
    w = frame.clientWidth;
    h = frame.clientHeight;
    draw();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(pics[0].parentElement);
  measure();
  gsap.from(stage.querySelector(".sw-top"), {
    y:18, opacity:0, duration:.65,
    scrollTrigger:{trigger:stage, start:"top 85%", toggleActions:"play none none reverse"}
  });
  const spacer = stage.parentElement;
  const height = () => Math.round(stage.offsetHeight * (1 + total * STEP));
  const setHeight = () => { if (!isReturning()) spacer.style.height = height() + "px"; };
  stage.style.position = "sticky";
  stage.style.top = "0px";
  setHeight();
  ScrollTrigger.addEventListener("refreshInit", setHeight);
  const follow = ({progress}) => {
    if (isReturning()) return;
    state.pos = gsap.utils.clamp(0, total, progress * total);
    draw();
  };
  const sequence = ScrollTrigger.create({
    trigger:spacer, start:"top top", end:"bottom bottom", scrub: 0.35, onUpdate:follow, onRefresh:follow
  });
  go.current = direction => {
    const {start, end} = sequence;
    const index = gsap.utils.clamp(0, total, Math.round(state.pos) + direction);
    travelTo(start + (end-start)*index/total);
  };
  const unregister = registerPinned({
    stage, spacer,
    collapse() { spacer.style.height = stage.offsetHeight + "px"; },
    expand(completed) {
      spacer.style.height = height() + "px";
      if (completed) { state.pos = 0; draw(); }
    },
  });
  const detachSwipe = horizontalSwipe(hit, direction => go.current?.(direction));
  const click = event => {
    if (!event.defaultPrevented) details[last].querySelector("a").click();
  };
  hit.addEventListener("pointermove", move);
  hit.addEventListener("pointerenter", move);
  hit.addEventListener("click", click);

  return () => {
    detachSwipe();
    unregister();
    resize.disconnect();
    go.current = null;
    ScrollTrigger.removeEventListener("refreshInit", setHeight);
    stage.style.position = stage.style.top = spacer.style.height = "";
    cancelAnimationFrame(pointerFrame);
    hit.removeEventListener("click", click);
    hit.removeEventListener("pointermove", move);
    hit.removeEventListener("pointerenter", move);
    pics.forEach((pic, i) => {
      pic.hidden = false;
      pic.style.clipPath = "";
      pic.lastElementChild.style.transform = "";
      details[i].hidden = false;
    });
  };
}

export default function SelectedWork({ archive = false }) {
  const root = useRef(null);
  const go = useRef(null);


  useLayoutEffect(() => {
    const stage = root.current, mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (!archive) return setupSlides(stage, go);
      stage.querySelectorAll(".sw-panel").forEach(panel => {
        gsap.from(panel.querySelector("picture"), {
          clipPath:"inset(10% 4% 10% 4% round 8px)",
          scrollTrigger:{trigger:panel, start:"top 98%", end:"top 40%", scrub:true}
        });
      });
    });
    return () => mm.revert();
  }, [archive]);

  function navigate(e) {

    if (e.key === "ArrowRight") go.current?.(1);
    if (e.key === "ArrowLeft") go.current?.(-1);
  }

  return (
    <div className="sw-track">
    <section ref={root} id="work" aria-label={archive ? "All work" : "Selected work"}
      onKeyDown={navigate} className={archive ? "sw sw-archive" : "sw sw-feature"}>
      <div className="sw-top">
        {archive ? <h1>All work</h1> : <h2>Selected work</h2>}
        {!archive && <Link className="sw-all" to="/work">All work ({archiveProjects.length}) <ArrowUpRight size={15}/></Link>}
        {!archive && <div className="sw-count">
          <button type="button" className="work-step" onClick={() => go.current?.(-1)} aria-label="Previous project"><ArrowLeft /></button>
          <span aria-live="polite"><span className="sw-current">01</span> / {number(projects.length)}</span>
          <button type="button" className="work-step" onClick={() => go.current?.(1)} aria-label="Next project"><ArrowRight /></button>
        </div>}
      </div>
      {archive && <nav className="work-index" aria-label="Jump to project">
        {projects.map((p,i) => <button type="button" key={p.slug}
          onClick={()=>scrollToSection("#project-"+p.slug)}>
          <span>{number(i+1)}</span>{p.name}<span aria-hidden="true">↓</span>
        </button>)}
      </nav>}
      <button className="hit" aria-label="View project">
        <span><i><ArrowUpRight size={20} strokeWidth={1.6}/></i><em/></span>
      </button>
      {projects.map((p,i) => (
        <article className="sw-panel" id={"project-"+p.slug} key={p.image}>
          <div className="sw-window">
          <picture onClick={e => e.currentTarget.closest("article").querySelector("a").click()}>
            {p.mobile && <source width="800" height="1360" media="(orientation:portrait)" srcSet={p.mobile} />}
            <img src={p.image} alt={p.name + " interface"} loading={archive && i ? "lazy" : "eager"} width="1800" height="1013" decoding="async" />
          </picture>
          </div>
          <div className="sw-details" style={{ "--project-glow": p.glow }}>
            <div><h3>{p.name}</h3><span>{p.role}</span></div>
            <p>{p.description}</p>
            <Link data-magnet="" to={"/work/" + p.slug}>Case study <ArrowUpRight size={19} /></Link>
          </div>
        </article>
      ))}
    </section>
    </div>
  );
}
