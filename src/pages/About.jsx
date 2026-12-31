import { useLayoutEffect, useRef } from "react";
import SignatureFooter from "../components/layout/SignatureFooter";
import { Drawing, Profile, Stack, Posters, Desk, Invitation } from "../components/about/AboutSections";
import { mountAbout } from "../animations/about/mountAbout";
import "../styles/about.css";

export default function About() {
  const content = useRef(null);
  useLayoutEffect(() => mountAbout(content.current), []);
  return (
    <div className="about-surface">
      <article id="paper" ref={content}>
        <Drawing />
        <Profile />
        <Stack />
        <Posters />
        <Desk />
        <Invitation />
      </article>
      <SignatureFooter workRoute="/work" />
    </div>
  );
}
