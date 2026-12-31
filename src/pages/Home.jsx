import { useLayoutEffect } from "react";
import { attachMobileScroll } from "../scroll/mobileScroll";
import { box, touch } from "../scroll/scroller";
import { useRef } from "react";
import useSectionSpacing from "../hooks/useSectionSpacing";
import PostalContact from "../components/contact/PostalContact";
import SignatureFooter from "../components/layout/SignatureFooter";
import Expertise from "../components/home/Expertise";
import SelectedWork from "../components/work/SelectedWork";
import HeroTitle from "../components/hero/HeroTitle";
import Introduction from "../components/home/Introduction";
import Mascot from "../components/hero/Mascot";
import ScrollIndicator from "../components/hero/ScrollIndicator";

export default function Home({ loading }) {
  const home = useRef(null);
  useSectionSpacing(home);
  useLayoutEffect(() => {
    if (!touch) return;
    return attachMobileScroll(box(), matchMedia("(prefers-reduced-motion: reduce)"));
  }, []);
  return (
    <div ref={home} className="home-surface">
      <Introduction>
        <div className="noir-art">
          <div className="noir-mark" aria-hidden="true">RK</div>
          <div className="noir-veil" aria-hidden="true" />
          <div className="noir-dots" aria-hidden="true" />
          <Mascot ready={!loading} />
        </div>
        <HeroTitle />
        <div className="page-copy contents">
          <p className="noir-status">
            <span aria-hidden="true" />
            Open to internships &amp; freelance
          </p>
          <ScrollIndicator />
        </div>
      </Introduction>
      <SelectedWork />
      <Expertise />
      <PostalContact />
      <SignatureFooter />
    </div>
  );
}
