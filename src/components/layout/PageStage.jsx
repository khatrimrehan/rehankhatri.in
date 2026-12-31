import { homeCinema } from "../../animations/homeCinema";
import { pageMotion } from "../../animations/pageMotion";
import { metadata, routes } from "../../data/metadata";
import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

import { stopTravel } from "../../scroll/scrollTo";
import { pageY, setPageY } from "../../scroll/scroller";
import { flushSync } from "react-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Swap routes behind the opaque pixel cover so there is only one scroll height.
const TIME = 340;
const ease = t => t * t * (3 - 2 * t);

export default function PageStage({ renderPage }) {
  const { pathname } = useLocation();
  const [shown, setShown] = useState(pathname);
  const currentRef = useRef(null);
  useLayoutEffect(() => {
    const page = pageMotion(currentRef.current);
    const home = homeCinema(currentRef.current);
    return () => { home(); page(); };
  }, [shown]);
  useLayoutEffect(() => {
    const {title,description,url,image}=metadata(shown);
    document.title=title;
    const robots=document.querySelector('meta[name="robots"]') || document.createElement("meta");
    robots.name="robots";
    robots.content=Object.hasOwn(routes,shown)?"index,follow":"noindex";
    if(!robots.isConnected) document.head.append(robots);
    const set=(selector,attr,value)=>document.querySelector(selector)?.setAttribute(attr,value);
    set('link[rel="canonical"]',"href",url);
    set('meta[name="description"]',"content",description);
    set('meta[name="twitter:image"]',"content",image);
    for(const [key,value] of Object.entries({title,description,url,image})){
      set('meta[property="og:'+key+'"]',"content",value);
    }
  }, [shown]);
  const coverRef = useRef(null);
  const rendered = useRef(pathname);

  useLayoutEffect(() => {
    if (rendered.current === pathname) return;
    const old = currentRef.current;
    const cover = coverRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wrapper = document.getElementById("smooth-wrapper");
    stopTravel();
    window.dispatchEvent(new Event("portfolio:travel"));
    document.documentElement.dataset.covering = "true";
    cover.hidden = false;
    cover.style.top = pageY() + "px";
    old.inert = true;
    // Move one painted surface. The dithered edges are static CSS masks.
    const move = x => { cover.style.transform = "translate3d(" + x + "%,0,0)"; };
    wrapper.style.overflowY = "hidden";
    const release = () => {
      delete document.documentElement.dataset.covering;
      if (!wrapper.closest("main")?.inert) wrapper.style.overflowY = "";
    };

    let frame;
    let start;
    const draw = (now) => {
      start ??= now;
      const t = reduced ? 2 : Math.min(2, (now - start) / TIME);
      if (t < 1) {
        move(100 * (1 - ease(t)));
      } else {
        if (rendered.current !== pathname) {
          move(0);
          setPageY(0);
          cover.style.top = "0px";
          rendered.current = pathname;
          flushSync(() => setShown(pathname));
          ScrollTrigger.refresh();
          setPageY(0);
        }
        move(-100 * ease(t - 1));
      }
      if (t < 2) frame = requestAnimationFrame(draw);
      else {
        release();
        cover.hidden = true;
        old.inert = false;
        window.dispatchEvent(new Event("scroll"));
        const heading = old.querySelector("h1");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({preventScroll:true});
        }
      }
    };
    move(100);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      release();
      old.inert = false;
      cover.hidden = true;
    };
  }, [pathname]);

  return (
    <>
      <div ref={currentRef} className="route-content">
        <div key={shown} className="route-body">{renderPage(shown)}</div>
      </div>
      <div ref={coverRef} hidden aria-hidden="true" className="route-cover" />
    </>
  );
}
