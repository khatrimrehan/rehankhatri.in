// Repaint only a small patch of the existing print on touch or without WebGL.
export function touchPortrait(canvas, {still, pixelSize, rows, scale}) {
  const stage = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = (el, name, fn) => el.addEventListener(name,fn,{signal:events.signal,passive:true});
  let frame, x, y, start, box, old;
  const reach = 135, patch = 205;
  const restore = () => {
    if (!old) return;
    const [x0,y0,w,h] = old;
    ctx.clearRect(x0,y0,w,h);
    ctx.drawImage(still,x0,y0,w,h,x0,y0,w,h);
    old = null;
  };
  function draw(now) {
    restore();
    frame = 0;
    const age = Math.max(0, Math.min(1, (now - start) / 760));
    if (age >= 1 || motion.matches) return;
    const strength = Math.sin(Math.PI * Math.sqrt(age)) * (1 - age);
    const px = Math.max(0,Math.floor((x - patch)*scale));
    const py = Math.max(0,Math.floor((y - patch)*scale));
    old = [px,py,Math.min(pixelSize,Math.ceil((x+patch)*scale))-px,Math.min(pixelSize,Math.ceil((y+patch)*scale))-py];
    ctx.save();
    ctx.scale(scale,scale);
    const mask = ctx.createRadialGradient(x,y,0,x,y,reach);
    mask.addColorStop(0,"rgba(0,0,0,"+strength+")");
    mask.addColorStop(1,"transparent");
    ctx.fillStyle = mask;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(x-reach,y-reach,2*reach,2*reach);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#222";
    ctx.globalAlpha = strength * .68;
    const col = Math.floor(x/40), row = Math.floor(y/40);
    for (let j = Math.max(0,row-4); j <= Math.min(24,row+4); j++) {
      for (let i = Math.max(0,col-4); i <= Math.min(24,col+4); i++) {
        const dots = rows[j*25+i];
        for (let n=0; n<dots.length; n+=12) {
          const dx = dots[n]-x, dy = dots[n+1]-y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist >= reach) continue;
          const f = (1-dist/reach) * strength;
          const shift = f * 84 / (dist+1), wobble = dots[n+3] * f * 46;
          ctx.fillRect(dots[n]+dx*shift+wobble,dots[n+1]+dy*shift-wobble,dots[n+2],dots[n+2]);
        }
      }
    }
    ctx.restore();
    frame = requestAnimationFrame(draw);
  }
  function pulse(e) {
    if (motion.matches) return;
    if (!box || e.type === "pointerdown") box=stage.getBoundingClientRect();
    x = (e.clientX-box.left)*1000/box.width;
    y = (e.clientY-box.top)*1000/box.height;
    if (x<0 || y<0 || x>=1000 || y>=1000) return stop();
    start=performance.now()-65;
    if (!frame) frame=requestAnimationFrame(draw);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame=box=null;
    restore();
  }
  ctx.clearRect(0,0,pixelSize,pixelSize);
  ctx.drawImage(still,0,0);
  listen(stage,"pointerdown",pulse);
  listen(stage,"pointermove",pulse);
  listen(window,"scroll",stop);
  listen(window,"resize",stop);
  listen(motion,"change",stop);
  return () => {stop();events.abort();};
}
