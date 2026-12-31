import gsap from "gsap";

// Text and content blocks are wiped in by the scroll position itself, so they
// follow the finger forwards and backwards. Uses `translate`, which leaves
// the transforms of other scroll animations alone.
export function viewportReveal(root, scroller) {
  const selector = [
    '.wa-heading > *', '.wa-caption > *', '.wa #contact h2',
    '#paper .heroText > :is(h1,p,a)', '#paper .answers > :is(h2,p,details)',
    '#paper .layer h2', '#paper .layer .inside p',
    '#paper .posters38 h2', '#paper .table47 h2', '#paper #contact h2',
    '.study h1', '.study-line > *', '.study-meta > *', '.study-story :is(h2,h3,p)',
    '.study-mobile :is(h3,p)', '.study nav a', '.sig-place > *', '.sig-reach > *'
  ].join(',');
  if (!scroller) return;
  const fold = scroller.getBoundingClientRect().bottom;
  root.querySelectorAll(selector).forEach(node => {
    // The home page footer has its own sequence.
    if (node.closest(".sig") && root.querySelector(".home-surface")) return;
    // Anything on screen when the page opens stays readable.
    if (node.getBoundingClientRect().top < fold) return;
    gsap.fromTo(node,
      { autoAlpha: 0, translate: "0px 24px", clipPath: "inset(0% -8px 100% -8px)" },
      {
        autoAlpha: 1, translate: "0px 0px", clipPath: "inset(0% -8px -8px -8px)", ease: "power3.out",
        scrollTrigger: { trigger: node, scroller, start: "clamp(top 85%)", end: "clamp(top 68%)", scrub: true }
      });
  });
}
