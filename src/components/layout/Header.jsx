import { Link } from "react-router";
import PixelFill from "./PixelFill";

export default function Header({ onOpen }) {
  return (
    <header className="noir-header ">
      <Link to="/" aria-label="Home"><img  src="/rk-logo.svg" alt="RK" className="noir-logo ml-3 p-1" /></Link>
      <div className="noir-center noir-meta items-center tracking-tighter">
        Rehan Khatri
        <span className="inline-block w-6 mx-1 h-[1px] bg-black/40 align-middle" />
        <span className="text-black/10 text-[13.4px]">Frontend Developer</span>
      </div>
      <button data-magnet=""
        onClick={onOpen}
        className="noir-menu pixel-btn items-center font-medium"
        aria-label="Open navigation"
      >
        <PixelFill />
        Menu
        <span className="noir-menu-icon" aria-hidden="true" />
      </button>
    </header>
  );
}
