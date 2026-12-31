import { pageY, setPageY } from "./scroller";

// Back to top removes the pinned scroll distance, glides, then puts it back.
// Each pinned section registers how to do that for itself.
const sections = new Set();

export function registerPinned(section) {
  sections.add(section);
  return () => sections.delete(section);
}

// Remember what is on screen, change the layout, and keep it exactly there.
function holdView(change) {
  const blocks = [...document.querySelectorAll(
    ".intro-track, .sw, .xp, .home-surface > *:not(.sw-track, .xp-track), .route-body .sig"
  )];
  const node = blocks.find(el => el.getBoundingClientRect().bottom > 1);
  const before = node?.getBoundingClientRect().top;
  change();
  if (!node) return;
  const section = [...sections].find(s => s.stage === node);
  if (section) {
    // A sticky stage doesn't move with the scroll, so measure its spacer.
    const top = section.spacer.getBoundingClientRect().top + pageY();
    const end = top + section.spacer.offsetHeight - node.offsetHeight;
    setPageY((before < -1 ? end : top) - before);
  } else setPageY(pageY() + node.getBoundingClientRect().top - before);
}

// Call after ScrollTrigger.refresh(), when positions are accurate again.
export const resync = () => sections.forEach(s => s.sync?.());
export const flatten = () => holdView(() => sections.forEach(s => s.collapse()));
export const restore = (completed) => {
  if (completed) { sections.forEach(s => s.expand(true)); setPageY(0); }
  else holdView(() => sections.forEach(s => s.expand(false)));
};
