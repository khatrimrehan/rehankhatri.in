# Motion and testing

All paths below are relative to src/. The portfolio uses #smooth-wrapper. PageStage switches one route under the pixel cover. animations/pageMotion.js attaches reversible GSAP timelines to that route only, with cleanup on page changes and reduced motion. The pinned Home sections keep their original dedicated controllers.

## Tuning

| File | Setting | Behaviour |
|---|---|---|
| scroll/mobileScroll.js | DRAG = 1 | One CSS pixel per pixel of finger movement outside the Expertise dial |
| scroll/mobileScroll.js | COAST_MS = 315 | Release travel from measured velocity, capped at 84% of the viewport and limited at the wheel |
| scroll/mobileScroll.js | SWIPE_THRESHOLD = 34 | One adjacent skill per deliberate drag |
| scroll/horizontalSwipe.js | 34 px and horizontal dominance | Swipe Selected Work, Work preview and the case study device comparison |
| scroll/wheel.js | WHEEL_SPEED = 0.58 | Large wheel steps. Small pixel deltas gradually approach 1:1 |
| scroll/scrollSettle.js | SETTLE_STRENGTH = 1.05, RATE = 14 | Time-based damping for desktop wheel input |
| components/home/Introduction.jsx | screens | 2.25 on touch, 2.58 on desktop, including the visible stage |
| components/work/SelectedWork.jsx | STEP, HOLD | 0.76 touch or 0.88 desktop screen per wave. Hold fraction 0.085 |
| animations/expertise/expertiseWheel.js | duration | 490 ms selection and 320 ms short drag return |
| scroll/scrollTo.js | RETURN_MIN, RETURN_MAX | 1600–2800 ms back to top with pin travel collapsed |

Touch interception mounts only on Home. Non-pinned routes use browser momentum. The physical keyboard and reduced motion layouts can scroll natively. On smaller displays under 540px tall, Expertise uses the existing non-pinned layout.

## Local checks

Chromium in desktop and touch emulation. Checked wheel deltas, horizontal project navigation, vertical forward/reverse skill changes, short gestures, route transitions, device previews, contact input and the project dialog, repeated returns, and reduced motion. Build, lint, project tests and the mock email handler passed. No messages were sent.

## Before publishing

Check smoothness with a physical trackpad and on Android and iOS, including the autofill dropdown and software keyboard. Browser-owned suggestion styling cannot be controlled by this site. Confirm the real contact delivery configuration and verify public URLs on the deployment. No measured device frame-rate guarantee.

Project visuals are in public/projects. project-source contains the reference React components and CSS. The portfolio displays case studies and static captures without public demo links.

## Directional navigation and viewport text reveals
- `src/components/layout/PageShell.jsx`: 6px upward / 14px downward accumulated direction thresholds.
- `src/animations/viewportReveal.js`: viewport-based text masks, reset when scrolling back above a section; pinned project/skill content keeps its original timelines.
- `src/styles/viewport-motion.css`: translucent returning header, pinned control offsets and reveal timing.
- Existing hero, intro, project, expertise and footer animation systems retained. Reduced motion disables the new text masks.
