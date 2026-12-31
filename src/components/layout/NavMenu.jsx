import NavBackground from "./NavBackground";
import { links } from "../../data/links";
import { X } from "lucide-react";
import { NavLink } from "react-router";
import RollText from "../hero/RollText";
import PixelFill from "./PixelFill";

export default function NavMenu({ menuRef, isOpen, onClose }) {
  return (
    <aside
      ref={menuRef}
      inert={!isOpen}
      aria-hidden={!isOpen}
      className={`menu-panel absolute right-0 top-0 z-20 flex h-full w-full flex-col justify-between gap-8 overflow-x-hidden overflow-y-auto bg-[#0b0b0b] px-7 py-7 text-white sm:px-10 sm:py-9 md:w-[38%] md:min-w-[340px] md:px-12 md:py-8 ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <NavBackground />

      {/* CLOSE BUTTON */}
      
      <div className="menu-close-row flex justify-end">
        <button
          onClick={onClose}
          tabIndex={isOpen ? 0 : -1}
          className="pixel-btn cls pop flex items-center gap-2 font-medium transition-colors"
        >
          <PixelFill />
          Close
          <X className="size-5 md:size-6" />
        </button>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="flex flex-col gap-[clamp(2rem,5svh,6rem)] md:gap-15">
        {links.map((link) => (
          <NavLink
            key={link.number}
            to={link.href}
            end={link.href === "/"}
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className={({ isActive }) =>
              `nav-item group relative flex w-fit items-center gap-8 transition-colors duration-300 ${
                isActive
                  ? "text-white  before:absolute before:left-0 before:top-1/2 before:size-2 md:before:size-3 before:-translate-y-1/2 before:bg-white"
                  : "text-[#8e8e8f] hover:text-white"
              }`
            }
          >
            <span className="text-[clamp(1.75rem,min(9vw,6svh),3rem)] leading-tight md:text-7xl md:leading-none pl-8 tracking-[-0.01em] pop font-normal">
              <RollText text={link.title} />
            </span>

            <span
              style={{ fontFamily: '"Instrument Serif", serif' }}
              className="font-serif text-base md:text-[23px] italic tracking-widest"
            >
              {link.number}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="menu-details grid grid-cols-[max-content_1fr] md:grid-cols-[minmax(max-content,1fr)_1fr] gap-x-13 md:gap-x-4 gap-y-6 md:gap-y-8 pb-4 pop pl-8 text-[clamp(0.75rem,3.3vw,0.8125rem)] md:text-xl">
        <div className="menu-details">
          <p className="text-white/40 md:text-lg">Location</p>
          <p>Surat, India</p>
        </div>

        <div className="menu-details">
          <p className="text-white/40 md:text-lg">Availability</p>
          <p>Internships &amp; freelance</p>
        </div>

        <div className="menu-details">
          <p className="text-white/40 md:text-lg">Say hello</p>
          <a
            href="mailto:work@rehankhatri.in"
            className="underline underline-offset-4"
          >
            work@rehankhatri.in
          </a>
        </div>

        <div className="menu-details">
          <p className="text-white/40 md:text-lg">Elsewhere</p>
          <p>
            <a
              className="uline"
              target="_blank"
              rel="noreferrer"
              href="https://github.com/khatrimrehan"
            >
              GitHub
            </a>
            ,{" "}
            <a
              className="uline"
              target="_blank"
              rel="noreferrer"
              href="https://www.instagram.com/rehanxkhatri"
            >
              Instagram
            </a>
          </p>
        </div>
      </div>
    </aside>
  );
}
