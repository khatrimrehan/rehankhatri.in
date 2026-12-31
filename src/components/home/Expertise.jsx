import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { mountWheel } from "../../animations/expertise/expertiseWheel";
import { createSculpture } from "../../animations/expertise/sculpture";
import "../../styles/expertise.css";

const disciplines = [
  ["Creative coding", "I experiment with motion, such as turning portraits into particles that scatter around the cursor and settle back into place.", "JavaScript  ·  Canvas  ·  WebGL"],
  ["Frontend engineering", "I build interfaces from reusable components, from the first screen to the last form field.", "React  ·  JavaScript  ·  Tailwind CSS"],
  ["Motion design", "I use scroll, timing and small transitions to guide the eye from one idea to the next.", "GSAP  ·  ScrollTrigger  ·  CSS"],
  ["Responsive design", "I adapt type, imagery and navigation to the space available, from a phone to a wide display.", "CSS Grid  ·  Flexbox  ·  Container queries"],
  ["Back-end development", "Currently learning through a full-stack cohort: how data is stored, served and kept safe.", "Node.js  ·  APIs  ·  Databases"],
  ["Design systems", "I give buttons, forms and type a common set of rules so new screens feel familiar.", "CSS variables  ·  React components"],
  ["Web performance", "I keep interactions smooth by loading assets when needed and pausing work off screen.", "DevTools  ·  Vite  ·  Lazy loading"],
];

export default function Expertise(){
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const root=useRef(null);
  const engine=useRef(null);
  const sequence=useRef(null);

  useLayoutEffect(() => {
    const stage = root.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 540px)", () =>
      mountWheel(stage, setActive, sequence)
    );
    return () => media.revert();
  }, []);
  useLayoutEffect(()=>{
    const host=root.current;
    engine.current=createSculpture();
    // Animate inner labels once, without moving or hiding the interactive rows.
    // React owns the row classes, including the accordion's open state.
    const io = new IntersectionObserver(entries => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        target.style.setProperty("--delay", (order++ * 65) + "ms");
        target.dataset.revealed = "true";
      }
    }, { threshold: 0 });
    host.querySelectorAll(".xp-top, .xp-title").forEach(item => io.observe(item));
    return ()=>{
      engine.current.destroy();
      io.disconnect();
    };
  },[]);
  useLayoutEffect(()=>engine.current.pause(paused),[paused]);

  useLayoutEffect(()=>{
    if(active < 0) return;
    const sculpture=engine.current;
    const panel=root.current.querySelector(".is-open .xp-art");
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) sculpture.show(active,panel);
      else sculpture.hide();
    });
    observer.observe(panel);
    return ()=>{observer.disconnect();sculpture.hide()};
  },[active]);

  return (
    <div className="xp-track">
    <section className={paused ? "xp paused" : "xp"} id="expertise" ref={root} aria-labelledby="expertise-title">
      <div className="xp-top">
        <h2 id="expertise-title">Expertise</h2>
        <button className="xp-motion" type="button" onClick={()=>setPaused(v=>!v)}
          aria-label={paused?"Play motion":"Pause motion"} title={paused?"Play motion":"Pause motion"}>
          <span>{paused?"Play motion":"Pause motion"}</span>
          <i className={paused?"play":""} aria-hidden="true"/>
        </button>
      </div>
      <div className="xp-list">
        <div className="xp-orbit" aria-hidden="true"><div className="xp-dial"/></div>
        {disciplines.map(([title,description,tools],i)=>{
          const open=i===active;
          return <article className={"xp-row"+(open?" is-open":"")} key={title}
             onPointerMove={e=>{if(open) engine.current.move(e.clientX,e.clientY)}}>
            <h3><button type="button" className="xp-title" aria-expanded={open}
              aria-controls={"expertise-panel-"+i}
              onClick={()=>sequence.current ? sequence.current(i) : setActive(open ? -1 : i)}
              onKeyDown={e=>{
                if (!sequence.current || !["ArrowUp","ArrowDown","Home","End"].includes(e.key)) return;
                e.preventDefault();
                const target = e.key==="Home" ? 0 : e.key==="End" ? disciplines.length-1 :
                  (i+(e.key==="ArrowDown"?1:-1)+disciplines.length)%disciplines.length;
                sequence.current(target);
                root.current.querySelectorAll(".xp-title")[target].focus({preventScroll:true});
              }}>
              <span className="xp-no" aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
              <span className="xp-heading">{title}</span>
              <span className="xp-toggle" aria-hidden="true"/>
            </button></h3>
            <div className="xp-fold" id={"expertise-panel-"+i} aria-hidden={!open}>
              <div><div className="xp-inner"><div className="xp-copy"><p>{description}</p><span>{tools}</span></div><div aria-hidden="true" className="xp-art"><img className="xp-still" alt="" src={"/forms/"+i+".png"} loading="lazy"/></div></div></div>
            </div>
          </article>
        })}
      </div>
    </section>
    </div>
  );
}
