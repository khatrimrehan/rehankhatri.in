import { ArrowUpRight, ArrowDown } from "lucide-react";
import { scrollToSection } from "../../scroll/scrollTo";
export function Drawing() {
  return <section className="opening" id="intro">
<div className="heroText">
<small>Rehan Khatri &nbsp; · &nbsp; Surat</small>
<h1>
<span>Built in</span>
<span>
<em>layers.</em>
</span>
</h1>
<p>I’m Rehan, a developer in Surat. I build web apps and interfaces, with close attention to how they feel to use.</p>
<a className="a" href="#profile" onClick={event => {
        event.preventDefault();
        scrollToSection("#profile");
      }}>Meet the developer <b><ArrowDown aria-hidden="true" size="1em" strokeWidth={1.6} /></b>
</a>
</div>
<figure className="drawing">
<svg className="" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<g strokeWidth="1.55">
<g className="plane" style={{
            "--i": 0
          }}>
<path d="M66 306L301 190 535 306 301 425Z" fill="#121316" />
<g transform="matrix(1 .5 -1 .5 301 190)">
<rect x="18" y="18" width="198" height="198" />
<path d="M18 70H216M85 70V216" />
</g>
</g>
<g className="plane" style={{
            "--i": 1
          }}>
<path d="M66 306L301 190 535 306 301 425Z" fill="#121316" />
<g transform="matrix(1 .5 -1 .5 301 190)">
<path d="M16 16H218V218H16Z M30 38H190 M30 63H140" />
<circle cx="138" cy="143" r="54" />
</g>
</g>
<g className="plane" style={{
            "--i": 2
          }}>
<path d="M66 306L301 190 535 306 301 425Z" fill="#121316" />
<g transform="matrix(1 .5 -1 .5 301 190)">
<path d="M20 20H212V210H20Z M30 170Q90 10 196 51" strokeDasharray="6 4" />
<circle cx="99" cy="77" r="9" fill="currentColor" />
</g>
</g>
<g className="plane" style={{
            "--i": 3
          }}>
<path d="M66 306L301 190 535 306 301 425Z" fill="#121316" />
<g transform="matrix(1 .5 -1 .5 301 190)">
<rect x="15" y="15" width="204" height="204" />
<g fill="currentColor" stroke="none">
<circle cx="67" cy="67" r="46" />
<path d="M117 21A92 92 0 0 1 209 113H117Z M21 209L113 117V209Z" />
<path d="M117 123L123 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 135L135 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 147L147 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 159L159 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 171L171 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 183L183 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 195L195 117" stroke="currentColor" strokeWidth="6" />
<path d="M117 207L207 117" stroke="currentColor" strokeWidth="6" />
<path d="M127 209L209 127" stroke="currentColor" strokeWidth="6" />
<path d="M139 209L209 139" stroke="currentColor" strokeWidth="6" />
<path d="M151 209L209 151" stroke="currentColor" strokeWidth="6" />
<path d="M163 209L209 163" stroke="currentColor" strokeWidth="6" />
<path d="M175 209L209 175" stroke="currentColor" strokeWidth="6" />
<path d="M187 209L209 187" stroke="currentColor" strokeWidth="6" />
<path d="M199 209L209 199" stroke="currentColor" strokeWidth="6" />
</g>
</g>
</g>
</g>
<path d="M66 120V474M535 120V474M301 36V563" strokeDasharray="5 7" />
<path d="M49 46h24m-12-12v24M49 552h24m-12-12v24 M527 46h24m-12-12v24M527 552h24m-12-12v24" />
</svg>
<figcaption>
<label className="mono">Layer depth <input type="range" min="0" max="100" defaultValue="84" aria-label="Separate the drawing layers" />
<output>84</output>
</label>
</figcaption>
</figure>
</section>;
}
export function Profile() {
  return <section id="profile" className="profile">
<div className="collage">
<div className="slip">
<small>BCA / Surat</small>
<svg className="" aria-hidden="true" viewBox="0 0 363 86" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M0 0v86" strokeWidth="1" />
<path d="M7 0v86" strokeWidth="4" />
<path d="M14 0v86" strokeWidth="1" />
<path d="M21 0v86" strokeWidth="4" />
<path d="M28 0v86" strokeWidth="1" />
<path d="M35 0v86" strokeWidth="4" />
<path d="M42 0v86" strokeWidth="1" />
<path d="M49 0v86" strokeWidth="4" />
<path d="M56 0v86" strokeWidth="1" />
<path d="M63 0v86" strokeWidth="4" />
<path d="M70 0v86" strokeWidth="1" />
<path d="M77 0v86" strokeWidth="4" />
<path d="M84 0v86" strokeWidth="1" />
<path d="M91 0v86" strokeWidth="4" />
<path d="M98 0v86" strokeWidth="1" />
<path d="M105 0v86" strokeWidth="4" />
<path d="M112 0v86" strokeWidth="1" />
<path d="M119 0v86" strokeWidth="4" />
<path d="M126 0v86" strokeWidth="1" />
<path d="M133 0v86" strokeWidth="4" />
<path d="M140 0v86" strokeWidth="1" />
<path d="M147 0v86" strokeWidth="4" />
<path d="M154 0v86" strokeWidth="1" />
<path d="M161 0v86" strokeWidth="4" />
<path d="M168 0v86" strokeWidth="1" />
<path d="M175 0v86" strokeWidth="4" />
<path d="M182 0v86" strokeWidth="1" />
<path d="M189 0v86" strokeWidth="4" />
<path d="M196 0v86" strokeWidth="1" />
<path d="M203 0v86" strokeWidth="4" />
<path d="M210 0v86" strokeWidth="1" />
<path d="M217 0v86" strokeWidth="4" />
<path d="M224 0v86" strokeWidth="1" />
<path d="M231 0v86" strokeWidth="4" />
<path d="M238 0v86" strokeWidth="1" />
<path d="M245 0v86" strokeWidth="4" />
<path d="M252 0v86" strokeWidth="1" />
<path d="M259 0v86" strokeWidth="4" />
<path d="M266 0v86" strokeWidth="1" />
<path d="M273 0v86" strokeWidth="4" />
<path d="M280 0v86" strokeWidth="1" />
<path d="M287 0v86" strokeWidth="4" />
<path d="M294 0v86" strokeWidth="1" />
<path d="M301 0v86" strokeWidth="4" />
<path d="M308 0v86" strokeWidth="1" />
<path d="M315 0v86" strokeWidth="4" />
<path d="M322 0v86" strokeWidth="1" />
<path d="M329 0v86" strokeWidth="4" />
<path d="M336 0v86" strokeWidth="1" />
<path d="M343 0v86" strokeWidth="4" />
<path d="M350 0v86" strokeWidth="1" />
<path d="M357 0v86" strokeWidth="4" />
</svg>
<small>Student record</small>
</div>
<div className="seal">
<svg className="" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M300 30V185.00" transform="rotate(0.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(6.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(12.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(18.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(24.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V240.00" transform="rotate(30.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(36.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(42.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(48.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(54.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V185.00" transform="rotate(60.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(66.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(72.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(78.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(84.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V130.00" transform="rotate(90.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(96.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(102.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(108.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(114.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V185.00" transform="rotate(120.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(126.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(132.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(138.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(144.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V240.00" transform="rotate(150.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(156.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(162.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(168.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(174.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V185.00" transform="rotate(180.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(186.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(192.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(198.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(204.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V130.00" transform="rotate(210.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(216.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(222.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(228.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(234.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V185.00" transform="rotate(240.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(246.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(252.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(258.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(264.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V240.00" transform="rotate(270.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V237.31" transform="rotate(276.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V229.50" transform="rotate(282.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V217.33" transform="rotate(288.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V202.00" transform="rotate(294.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V185.00" transform="rotate(300.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(306.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(312.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(318.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(324.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V130.00" transform="rotate(330.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V132.69" transform="rotate(336.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V140.50" transform="rotate(342.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V152.67" transform="rotate(348.0 300 300)" strokeWidth="5.833333333333333" />
<path d="M300 30V168.00" transform="rotate(354.0 300 300)" strokeWidth="5.833333333333333" />
</svg>
</div>
<button className="card24" aria-label="Turn developer card over">
<span className="front24">
<small>Beyond Pixels / Developer ID</small>
<strong>RK</strong>
<span>Rehan Khatri<br />Frontend developer<br />Surat</span>
<svg className="" aria-hidden="true" viewBox="0 0 568 80" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M2 0v80" strokeWidth="1" />
<path d="M10 0v80" strokeWidth="7" />
<path d="M18 0v80" strokeWidth="4" />
<path d="M26 0v80" strokeWidth="6" />
<path d="M34 0v80" strokeWidth="6" />
<path d="M42 0v80" strokeWidth="4" />
<path d="M50 0v80" strokeWidth="7" />
<path d="M58 0v80" strokeWidth="1" />
<path d="M66 0v80" strokeWidth="7" />
<path d="M74 0v80" strokeWidth="4" />
<path d="M82 0v80" strokeWidth="6" />
<path d="M90 0v80" strokeWidth="6" />
<path d="M98 0v80" strokeWidth="4" />
<path d="M106 0v80" strokeWidth="7" />
<path d="M114 0v80" strokeWidth="1" />
<path d="M122 0v80" strokeWidth="7" />
<path d="M130 0v80" strokeWidth="4" />
<path d="M138 0v80" strokeWidth="6" />
<path d="M146 0v80" strokeWidth="6" />
<path d="M154 0v80" strokeWidth="4" />
<path d="M162 0v80" strokeWidth="7" />
<path d="M170 0v80" strokeWidth="1" />
<path d="M178 0v80" strokeWidth="7" />
<path d="M186 0v80" strokeWidth="4" />
<path d="M194 0v80" strokeWidth="6" />
<path d="M202 0v80" strokeWidth="6" />
<path d="M210 0v80" strokeWidth="4" />
<path d="M218 0v80" strokeWidth="7" />
<path d="M226 0v80" strokeWidth="1" />
<path d="M234 0v80" strokeWidth="7" />
<path d="M242 0v80" strokeWidth="4" />
<path d="M250 0v80" strokeWidth="6" />
<path d="M258 0v80" strokeWidth="6" />
<path d="M266 0v80" strokeWidth="4" />
<path d="M274 0v80" strokeWidth="7" />
<path d="M282 0v80" strokeWidth="1" />
<path d="M290 0v80" strokeWidth="7" />
<path d="M298 0v80" strokeWidth="4" />
<path d="M306 0v80" strokeWidth="6" />
<path d="M314 0v80" strokeWidth="6" />
<path d="M322 0v80" strokeWidth="4" />
<path d="M330 0v80" strokeWidth="7" />
<path d="M338 0v80" strokeWidth="1" />
<path d="M346 0v80" strokeWidth="7" />
<path d="M354 0v80" strokeWidth="4" />
<path d="M362 0v80" strokeWidth="6" />
<path d="M370 0v80" strokeWidth="6" />
<path d="M378 0v80" strokeWidth="4" />
<path d="M386 0v80" strokeWidth="7" />
<path d="M394 0v80" strokeWidth="1" />
<path d="M402 0v80" strokeWidth="7" />
<path d="M410 0v80" strokeWidth="4" />
<path d="M418 0v80" strokeWidth="6" />
<path d="M426 0v80" strokeWidth="6" />
<path d="M434 0v80" strokeWidth="4" />
<path d="M442 0v80" strokeWidth="7" />
<path d="M450 0v80" strokeWidth="1" />
<path d="M458 0v80" strokeWidth="7" />
<path d="M466 0v80" strokeWidth="4" />
<path d="M474 0v80" strokeWidth="6" />
<path d="M482 0v80" strokeWidth="6" />
<path d="M490 0v80" strokeWidth="4" />
<path d="M498 0v80" strokeWidth="7" />
<path d="M506 0v80" strokeWidth="1" />
<path d="M514 0v80" strokeWidth="7" />
<path d="M522 0v80" strokeWidth="4" />
<path d="M530 0v80" strokeWidth="6" />
<path d="M538 0v80" strokeWidth="6" />
<path d="M546 0v80" strokeWidth="4" />
<path d="M554 0v80" strokeWidth="7" />
</svg>
</span>
<span className="back24">
<small>Reverse / Personal statement</small>
<span>BCA, Surat. Working across the front end and building towards full stack. Open to internships and freelance projects.</span>
<small>work@rehankhatri.in</small>
</span>
</button>
<span className="tag">Frontend<br />+ Motion</span>
<button className="turn ctl">Turn ID over ↻</button>
</div>
<div className="answers">
<h2>Who’s <em>Rehan?</em>
</h2>
<details open name="questions">
<summary>
<small>01</small>How did you start?</summary>
<div className="fold-content"><div><p>I started with small forms and layouts. Then I got curious about what happens when a request fails or two views need to show the same data.</p></div></div>
</details>
<details name="questions">
<summary>
<small>02</small>What are you studying?</summary>
<div className="fold-content"><div><p>A Bachelor of Computer Applications in Surat, alongside a full-stack development cohort. I put both to work in personal projects.</p></div></div>
</details>
<details name="questions">
<summary>
<small>03</small>Why all the motion?</summary>
<div className="fold-content"><div><p>I like knowing where things went. When an image becomes a project page, I want your eye to be able to follow it the whole way. I test the transition backwards, too.</p></div></div>
</details>
<details name="questions">
<summary>
<small>04</small>Where are you heading?</summary>
<div className="fold-content"><div><p>I want to build complete products—from the initial interface to the database behind it.</p></div></div>
</details>
</div>
</section>;
}
export function Stack() {
  return <div id="stack">
<section className="layer gridlayer">
<header>
<small>Structure</small>
<small>HTML + Tailwind CSS</small>
</header>
<div className="inside">
<div>
<h2>Break<br />the <em>grid.</em>
</h2>
<p>I start with the smallest screen. Then I move the columns until the words have room to breathe.</p>
</div>
<div>
<div className="spec">
<div>R<span>K</span>
</div>
<div>
<small>Fig. 01<br />Type study</small>
<i>
</i>
</div>
</div>
<label className="mono">Split <input aria-label="Column split" type="range" min="34" max="68" defaultValue="56" />
<output>56%</output>
</label>
</div>
</div>
</section>
<section className="layer">
<header>
<small>Components</small>
<small>React + JavaScript</small>
</header>
<div className="inside">
<div>
<h2>Simple<br />
<em>parts.</em>
</h2>
<p>I like making small pieces that can change without breaking the rest of a page.</p>
<button className="ctl remix">Recompose ↻</button>
</div>
<div className="parts14" aria-label="Geometric composition">
<i>
</i>
<i>
</i>
<i>
</i>
<i>
</i>
</div>
</div>
</section>
<section className="layer timing">
<header>
<small>Motion</small>
<small>GSAP + Canvas</small>
</header>
<div className="inside">
<div>
<h2>Timing<em>.</em>
</h2>
<p>I test motion by changing its pace. See how the same words feel at different speeds.</p>
<label className="mono">Time <input type="range" aria-label="Animation duration" min="200" max="1600" step="50" defaultValue="750" />
<output>750 ms</output>
</label>
</div>
<button aria-label="Replay Always in motion" className="kin">
<strong>ALWAYS</strong>
<strong>IN MOTION</strong>
<small>Replay ↻</small>
</button>
</div>
</section>
</div>;
}
export function Posters() {
  return <section id="studio">
<div className="row">
<div>
<h2>Off the <em>grid.</em>
</h2>
</div>
<p>Three things I keep practising. Drag a print to move it, or select one to read the note.</p>
</div>
<div className="board">
<div className="posters38">
<figure data-native-scroll="">
<div>
<small>RK / 01</small>
<svg className="" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<circle cx="300" cy="300" r="268" fill="currentColor" />
<circle cx="330" cy="277" r="180" fill="#f6f4ef" />
<circle cx="314" cy="240" r="98" fill="currentColor" />
</svg>
<h3>Solve.</h3>
</div>
<figcaption>
<small>Logic</small>
<p>I break a problem into small steps before writing code. Edge cases matter as much as the main path.</p>
</figcaption>
</figure>
<figure data-native-scroll="">
<div>
<small>RK / 02</small>
<svg className="" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M25 32v536" strokeWidth="1" />
<path d="M52 32v536" strokeWidth="2" />
<path d="M79 32v536" strokeWidth="3" />
<path d="M106 32v536" strokeWidth="4" />
<path d="M133 32v536" strokeWidth="5" />
<path d="M160 32v536" strokeWidth="6" />
<path d="M187 32v536" strokeWidth="7" />
<path d="M214 32v536" strokeWidth="8" />
<path d="M241 32v536" strokeWidth="9" />
<path d="M268 32v536" strokeWidth="10" />
<path d="M295 32v536" strokeWidth="11" />
<path d="M322 32v536" strokeWidth="12" />
<path d="M349 32v536" strokeWidth="13" />
<path d="M376 32v536" strokeWidth="14" />
<path d="M403 32v536" strokeWidth="15" />
<path d="M430 32v536" strokeWidth="16" />
<path d="M457 32v536" strokeWidth="17" />
<path d="M484 32v536" strokeWidth="18" />
<path d="M511 32v536" strokeWidth="19" />
<path d="M538 32v536" strokeWidth="20" />
<path d="M565 32v536" strokeWidth="21" />
</svg>
<h3>Set.</h3>
</div>
<figcaption>
<small>Typography</small>
<p>I study the proportions of type and how they change from a laptop to a narrow phone.</p>
</figcaption>
</figure>
<figure data-native-scroll="">
<div>
<small>RK / 03</small>
<svg className="" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<rect x="0" y="0" width="145" height="145" strokeWidth="5" />
<rect x="54" y="52" width="145" height="145" strokeWidth="5" />
<rect x="108" y="104" width="145" height="145" strokeWidth="5" />
<rect x="162" y="156" width="145" height="145" strokeWidth="5" />
<rect x="216" y="208" width="145" height="145" strokeWidth="5" />
<rect x="270" y="260" width="145" height="145" strokeWidth="5" />
<rect x="324" y="312" width="145" height="145" strokeWidth="5" />
<rect x="378" y="364" width="145" height="145" strokeWidth="5" />
<rect x="432" y="416" width="145" height="145" strokeWidth="5" />
</svg>
<h3>Shift.</h3>
</div>
<figcaption>
<small>Motion</small>
<p>JavaScript and GSAP let me test a motion at the speed someone actually scrolls.</p>
</figcaption>
</figure>
</div>
</div>
<div className="row notes">
<div aria-live="polite">
</div>
<button className="ctl reset">Reset prints ↻</button>
</div>
</section>;
}
export function Desk() {
  return <section id="desk" className="desk47">
<div className="row">
<div>
<h2>At my <em>desk.</em>
</h2>
</div>
<p>Tap a dark key or press R, F, G or J.</p>
</div>
<div className="table47">
<div className="cup47" aria-hidden="true">
</div>
<div className="keys47">
<div>
<span aria-hidden="true">Q</span>
<span aria-hidden="true">W</span>
<span aria-hidden="true">E</span>
<button>R</button>
<span aria-hidden="true">T</span>
<span aria-hidden="true">Y</span>
<span aria-hidden="true">U</span>
<span aria-hidden="true">I</span>
<span aria-hidden="true">O</span>
<span aria-hidden="true">P</span>
</div>
<div>
<span aria-hidden="true">A</span>
<span aria-hidden="true">S</span>
<span aria-hidden="true">D</span>
<button>F</button>
<button>G</button>
<span aria-hidden="true">H</span>
<button>J</button>
<span aria-hidden="true">K</span>
<span aria-hidden="true">L</span>
</div>
<div>
<span aria-hidden="true">Z</span>
<span aria-hidden="true">X</span>
<span aria-hidden="true">C</span>
<span aria-hidden="true">V</span>
<span aria-hidden="true">B</span>
<span aria-hidden="true">N</span>
<span aria-hidden="true">M</span>
</div>
<div>
<span aria-hidden="true">⌘</span>
<span aria-hidden="true">
</span>
<span aria-hidden="true">⌘</span>
</div>
</div>
</div>
<div className="row keynote">
<small>Tool notes / RK</small>
<p aria-live="polite">
</p>
</div>
</section>;
}
export function Invitation() {
  return <section id="contact">
<small>Open for internships &amp; freelance projects</small>
<h2>Let’s make<br />it <em>move.</em>
</h2>
<div className="actions">
<a className="a" href="mailto:work@rehankhatri.in">Get in touch <b><ArrowUpRight aria-hidden="true" size="1em" strokeWidth={1.6} /></b>
</a>
<a className="a" href="/Rehan-Khatri-Resume.pdf" download>Résumé <b><ArrowDown aria-hidden="true" size="1em" strokeWidth={1.6} /></b>
</a>
</div>
</section>;
}
