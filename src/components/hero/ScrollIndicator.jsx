import { pageY } from "../../scroll/scroller";
import { useEffect, useState } from "react";
import { scrollToSection } from "../../scroll/scrollTo";
import { ArrowDown } from "lucide-react";

export default function ScrollIndicator() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sync = () => setHidden(pageY() > 20);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return (
    <button type="button" onClick={() => scrollToSection(".sw")} tabIndex={hidden ? -1 : 0} className={`scroll-indicator${hidden ? " scroll-hidden" : ""}`} aria-hidden={hidden}>
      <span>View Work</span>
      <ArrowDown size={12} strokeWidth={1.3} className="scroll-arrow" />
    </button>
  );
}
