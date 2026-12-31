import { paperEdge } from "../../animations/hero/inkTransition";
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import gsap from "gsap";
import { backToTop, scrollToSection } from "../../scroll/scrollTo";
import signature from "../../assets/signature/signature.png";
import tip from "../../assets/signature/strokes.json";
import "../../styles/signature-footer.css";

const W = 1216, H = 292;
const email = "work@rehankhatri.in";
const indiaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

// Decode the pen's arrival time once. Only update newly written pixels.
function makeWriter(canvas) {
  const ctx = canvas.getContext("2d");
  const image = new Image();
  const sheet = ctx.createImageData(W, H);
  const opacity = new Uint8Array(W * H);
  const buckets = Array.from({length: 256}, () => []);
  let ready = false, cursor = 0, progress = 0;
  const paint = (t) => {
    progress = t;
    if (!ready) return;
    const next = Math.floor(t * 251);
    if (next < cursor) {
      for (let i = cursor; i > next; i--) {
        for (const index of buckets[i]) sheet.data[index] = 0;
      }
    } else {
      for (let i = cursor + 1; i <= next; i++) {
        for (const index of buckets[i]) sheet.data[index] = opacity[index >> 2];
      }
    }
    cursor = next;
    ctx.putImageData(sheet, 0, 0);
    if (t <= 0 || t >= 1) return;
    let k = 0;
    while (k + 3 < tip.length && tip[k + 3] <= t) k += 3;
    ctx.beginPath();
    ctx.fillStyle = "#1f7a4d";
    ctx.arc(tip[k + 1], tip[k + 2], 5, 0, 2 * Math.PI);
    ctx.fill();
  };
  image.onload = () => {
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, W, H).data;
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i] || !pixels[i+1]) continue;
      buckets[pixels[i]].push(i + 3);
      sheet.data[i] = sheet.data[i+1] = 20;
      sheet.data[i+2] = 20;
      opacity[i >> 2] = pixels[i+1];
    }
    ready = true;
    paint(progress);
  };
  image.src = signature;
  return { paint, destroy: () => { image.onload = null; } };
}

export default function SignatureFooter({ workRoute } = {}) {
  const veil = useRef(null);
  const footer = useRef(null), pen = useRef(null);
  const replay = useRef(null), reset = useRef(null);
  const [time, setTime] = useState(() => indiaTime.format(new Date()));
  const [copied, setCopied] = useState(false);

  useLayoutEffect(() => {
    const clock = setInterval(() => setTime(indiaTime.format(new Date())), 15000);
    const node = footer.current;
    const signatureButton = pen.current.parentElement;
    const writer = makeWriter(pen.current);
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduced: "(prefers-reduced-motion: reduce)" }, ctx => {
      signatureButton.disabled = ctx.conditions.reduced;
      const edge = paperEdge(veil.current);
      if (ctx.conditions.reduced) {
        edge.draw(1);
        writer.paint(1);
        return edge.destroy;
      }
      const state = { progress: 0 };
      const write = gsap.to(state, {
        progress: 1, duration: 2.6, paused: true, ease: "sine.inOut",
        onUpdate: () => writer.paint(state.progress),
      });
      replay.current = () => write.restart();
      let started = false;
      const grid = node.querySelector(".sig-grid");
      const content = node.querySelector(".sig-content");
      let previous = -1;
      // Measure the visible paper after smoothing, including accordion reflow.
      const render = () => {
        const box = node.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (innerHeight - box.top) / box.height));
        if (progress === previous) return;
        previous = progress;
        edge.draw(progress);
        grid.style.opacity = progress;
        content.style.transform = progress < 1 ? `translateY(${(progress - 1) * 4}%)` : "";
        if (!started && progress >= .42) { started = true; write.restart(); }
        if (started && progress <= .01) { started = false; write.pause(0); }
      };
      const observer = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(render);
        render();
        if (entry.isIntersecting) gsap.ticker.add(render);
      }, { rootMargin: "80px" });
      observer.observe(node);
      return () => {
        observer.disconnect();
        gsap.ticker.remove(render);
        grid.style.opacity = content.style.transform = "";
        edge.destroy();
        replay.current = null;
      };
    }, node);
    return () => {
      clearInterval(clock);
      clearTimeout(reset.current);
      mm.revert();
      writer.destroy();
    };
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      clearTimeout(reset.current);
      reset.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(footer.current.querySelector(".sig-email a"));
    }
  }

  return (
    <footer ref={footer} className="sig">
      <div className="sig-grid" aria-hidden="true" />
      <div className="sig-content">
        <div className="sig-place pt-8">
          <p className="sig-label"><i />India · {time} IST</p>
          <nav aria-label="Footer">
            {workRoute ? <Link to={workRoute}>Work</Link> : <button onClick={() => scrollToSection(document.getElementById("archive") ? "#archive" : ".sw")}>Work</button>}
            <Link to="/about">About</Link>
            <button onClick={() => scrollToSection("#contact")}>Contact</button>
          </nav>
        </div>
        <button type="button" className="pt-2 sig-script" onClick={() => replay.current?.()}
          aria-label="Rehan Khatri. Replay signature" title="Replay signature">
          <canvas ref={pen} width={W} height={H} aria-hidden="true" />
        </button>
        <div className="sig-reach pt-8">
          <div className="sig-email">
            <a href={"mailto:" + email}>{email}</a>
            <button onClick={copyEmail} title="Copy email" aria-label={copied ? "Copied" : "Copy email"}>
              {copied ? <Check size={16}/> : <Copy size={15}/>}
            </button>
            <span role="status">{copied && "Copied"}</span>
          </div>
          <nav aria-label="Social profiles">
            <a href="https://github.com/khatrimrehan" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
            <a href="https://www.instagram.com/rehanxkhatri" target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight /></a>
          </nav>
        </div>
        <div className="sig-base">
          <small>© {new Date().getFullYear()} Rehan Khatri</small>
          <button onClick={backToTop}>Back to top <ArrowUp size={16}/></button>
        </div>
      </div>
      <canvas className="sig-ink" ref={veil} aria-hidden="true" />
    </footer>
  );
}
