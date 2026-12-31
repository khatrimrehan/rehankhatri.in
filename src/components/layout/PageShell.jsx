import { pageY } from "../../scroll/scroller";
import { useLayoutEffect, useState, useRef } from "react";
import SmoothPage from "./SmoothPage";
import Header from "./Header";
import NavMenu from "./NavMenu";
import "../../styles/menu-motion.css";

// header + slide-out menu, shared by every page
export default function PageShell({ children, locked = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const website = useRef(null);
  const menu = useRef(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const pauseEvent = new CustomEvent("portfolio:pause-canvas", { detail: true });
    window.dispatchEvent(pauseEvent);
    return () => {
      const resumeEvent = new CustomEvent("portfolio:pause-canvas", { detail: false });
      window.dispatchEvent(resumeEvent);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    const page = website.current;
    let last = pageY(), travel = 0, direction = 0;
    const header = () => {
      const y = Math.max(0, pageY());
      const delta = y - last;
      last = y;
      page.classList.toggle("is-nav-floating", y > 8);
      if (y <= 8) {
        travel = 0;
        direction = 0;
        page.classList.remove("is-intro-scrolled");
        return;
      }
      if (Math.abs(delta) < .1) return;
      const next = Math.sign(delta);
      if (next !== direction) { direction = next; travel = 0; }
      travel += Math.abs(delta);
      if (travel >= (next < 0 ? 6 : 14)) {
        page.classList.toggle("is-intro-scrolled", next > 0);
      }
    };
    window.addEventListener("scroll", header, { passive:true });
    header();
    return () => window.removeEventListener("scroll", header);
  }, [website]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const page = website.current;
    const opener = page.querySelector(".noir-menu");
    menu.current.querySelector(".cls").focus({preventScroll:true});
    const escape = e => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      requestAnimationFrame(() => {
        if (opener?.isConnected && !page.inert) opener.focus({preventScroll:true});
      });
    };
  }, [isOpen, menu, website]);

  return (
    <div
      data-menu={isOpen ? "open" : "closed"}
      className="fixed inset-0 h-svh w-full overflow-hidden bg-[#0b0b0b] text-white"

    >
      <main
        ref={website}
        inert={locked || isOpen}
        className={`noir-home ${locked ? "is-waiting" : "is-entering"} absolute inset-0 z-30 h-full w-full overflow-hidden`}
        style={{ transformOrigin: "right center", backfaceVisibility: "hidden", willChange: "transform" }}
      >
        <Header onOpen={() => setIsOpen(true)} />
        <SmoothPage locked={locked || isOpen}>{children}</SmoothPage>
      </main>

      <NavMenu menuRef={menu} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}
