import { ArrowUpRight } from "lucide-react";
import { scrollToSection } from "../../scroll/scrollTo";

export default function Intro() {
  return (
    <>
      <p className="noir-intro">
        I build interactive React apps, from support tools to data dashboards.
      </p>
      <a href="#contact" data-magnet="" className="noir-contact"
         onClick={e => { e.preventDefault(); scrollToSection("#contact"); }}>
        <span className="contact-arrow contact-arrow-in"><ArrowUpRight /></span>
        <span className="contact-label">Get in touch</span>
        <span className="contact-arrow contact-arrow-out"><ArrowUpRight /></span>
      </a>
    </>
  );
}
