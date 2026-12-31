import { box } from "../../scroll/scroller";
export function mountAbout(paper) {
  const reader = box(),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const originals = new Map();
  const events = new AbortController();
  const listen = (el, type, handler) => el.addEventListener(type, handler, {
    passive: true,
    signal: events.signal
  });
  const $ = (s, el = paper) => el.querySelector(s),
    $$ = (s, el = paper) => [...el.querySelectorAll(s)];
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  let scrollFrame = 0;
  const scenes = [];
  function watch(sel, draw) {
    const el = $(sel);
    scenes.push(() => {
      let r = el.getBoundingClientRect();
      draw(clamp((innerHeight - r.top) / (innerHeight + r.height)), r, el);
    });
  }
  function render() {
    scrollFrame = 0;
    updateEdges();
    if (!reduce.matches) scenes.forEach(f => f());
  }
  function schedule() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(render);
  }
  listen(reader, 'scroll', schedule);
  listen(window, 'resize', schedule);
  function point(sel, fn) {
    const el = $(sel);
    let frame = 0;
    events.signal.addEventListener('abort', () => cancelAnimationFrame(frame));
    listen(el, 'pointermove', e => {
      if (reduce.matches || e.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        fn(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height), el);
      });
    });
    listen(el, 'pointerleave', () => {
      cancelAnimationFrame(frame);
      fn(.5, .5, el);
    });
  }
  function choose(sel, fn, initial = 0) {
    let bs = $$(sel);
    function pick(i) {
      bs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      fn(i, bs[i]);
    }
    bs.forEach((b, i) => b.onclick = () => pick(i));
    pick(initial);
    return pick;
  }
  function range(sel, fn) {
    const el = $(sel);
    el.oninput = () => fn(+el.value, el);
    el.oninput();
  }
  function play(el, frames, ms = 520) {
    if (!reduce.matches) el.animate(frames, {
      duration: ms,
      easing: 'cubic-bezier(.18,.72,.2,1)'
    });
  }
  function speak(sel, txt) {
    const el = $(sel);
    el.textContent = txt;
    play(el, [{
      clipPath: 'inset(0 100% 0 0)'
    }, {
      clipPath: 'inset(0)'
    }], 360);
  }
  choose('.keys47 button', (i, b) => speak('.desk47 [aria-live]', {
    R: 'React — I break a large interface into smaller, testable pieces.',
    G: 'GSAP — I tune the moments between two states.',
    F: 'Firebase — I use live data to keep lists in sync.',
    J: 'JavaScript — The first tool I reach for to test a new interaction.'
  }[b.textContent]));
  const split = e => {
    const s = e.textContent;
    originals.set(e, s);
    e.setAttribute('aria-label', s);
    e.textContent = '';
    return [...s].map(c => {
      const l = document.createElement('i');
      l.setAttribute('aria-hidden', true);
      l.textContent = c;
      e.append(l);
      return l;
    });
  };
  const rise = (letters, t, d) => {
    if (reduce.matches) return;
    letters.forEach((l, i) => {
      l.getAnimations().forEach(a => a.cancel());
      l.animate([{
        transform: 'translateY(125%) skewY(12deg)'
      }, {
        transform: 'none'
      }], {
        duration: t,
        delay: i * d,
        fill: 'backwards',
        easing: 'cubic-bezier(.2,.78,.19,1)'
      });
    });
  };
  const words = [...split($('.heroText h1 span')), ...split($('.heroText em'))],
    kin = $$('.kin strong').flatMap(split);
  rise(words, 880, 38);
  range('.drawing input', (v, e) => {
    e.nextElementSibling.value = v;
    $('.drawing').style.setProperty('--lift', v + 'px');
  });
  point('.drawing', (x, y, e) => {
    e.style.setProperty('--rx', (y - .5) * -16 + 'deg');
    e.style.setProperty('--ry', (x - .5) * 18 + 'deg');
  });
  $$('.plane').forEach((l, i) => play(l, [{
    transform: 'translateY(0)'
  }, {
    transform: getComputedStyle(l).transform
  }], 1050 + i * 125));
  const id = $('.card24');
  id.onclick = $('.turn').onclick = () => {
    let b = id.getAttribute('aria-pressed') !== 'true';
    id.setAttribute('aria-pressed', b);
    $('.front24').setAttribute('aria-hidden', b);
    $('.back24').setAttribute('aria-hidden', !b);
    $('.turn').textContent = b ? 'Show front ↻' : 'Turn ID over ↻';
  };
  let refreshTimer = null;
  $$('.answers details').forEach(d => {
    d.ontoggle = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        schedule();
      }, 180);
    };
  });
  watch('.collage', p => {
    $('.seal').style.translate = '0 ' + (p - .5) * 12 + 'vw';
    $('.slip').style.translate = '0 ' + (.5 - p) * 8 + 'vw';
  });
  range('.gridlayer input', (v, e) => {
    e.nextElementSibling.value = v + '%';
    $('.spec').style.setProperty('--split', v + '%');
  });
  let turns = 0;
  $('.remix').onclick = () => {
    turns++;
    $$('.parts14 i').forEach((l, i) => l.style.transform = 'rotate(' + (i % 2 ? -1 : 1) * 90 * turns + 'deg) scale(' + (turns % 2 ? .86 : 1) + ')');
  };
  function replay() {
    const t = +$('.timing input').value;
    rise(kin, t * .72, t * .018);
  }
  $('.kin').onclick = replay;
  range('.timing input', (v, e) => e.nextElementSibling.value = v + ' ms');
  $('.timing input').onchange = replay;
  // A deterministic strip of paper grain. Shift narrow columns on scroll rather
  // than redrawing a page-sized texture or changing the background colour.
  const joins = $$('#profile,.layer,#studio,#desk').map((el, i) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'join-art';
    canvas.setAttribute('aria-hidden', 'true');
    el.append(canvas);
    const ctx = canvas.getContext('2d'),
      source = document.createElement('canvas');
    const colour = getComputedStyle(el).backgroundColor;
    const item = {
      el,
      canvas,
      source,
      ctx,
      colour,
      phase: i * 1.7,
      last: null
    };
    return item;
  });
  function prepareEdge(item) {
    const {
      canvas,
      source,
      colour
    } = item;
    const w = canvas.width = Math.max(1, Math.round(canvas.clientWidth * .72));
    const h = canvas.height = Math.max(1, Math.round(canvas.clientHeight * .72));
    source.width = w;
    source.height = h * 2;
    const g = source.getContext('2d'),
      img = g.createImageData(w, h * 2);
    const [r, green, b] = colour.match(/\d+/g).map(Number);
    let state = 32593;
    for (let y = 0; y < h * 2; y++) for (let x = 0; x < w; x++) {
      state = Math.imul(1664525, state) + 1013904223 >>> 0;
      const noise = state / 4294967296;
      const a = clamp(.5 + (y / h - 1) * 1.9);
      const f = a * a * (3 - 2 * a);
      const alpha = f * .53 + (noise < f ? .47 : 0);
      const k = 4 * (w * y + x);
      img.data[k] = r;
      img.data[k + 1] = green;
      img.data[k + 2] = b;
      img.data[k + 3] = Math.round(alpha * 255);
    }
    g.putImageData(img, 0, 0);
    item.last = null;
  }
  function updateEdges() {
    const H = innerHeight;
    for (const item of joins) {
      const {
        el,
        ctx,
        canvas,
        source,
        phase
      } = item;
      const top = el.getBoundingClientRect().top;
      // Fold the moving edge away just before it reaches the pinned labels.
      if (el.classList.contains('layer') || el.id === 'studio') {
        const clearance = top - (el.id === 'studio' ? 4 : +el.style.getPropertyValue('--n')) * stripHeight;
        const k = clamp((clearance - 2) / canvas.clientHeight);
        canvas.style.transform = 'scaleY(' + k + ')';
      }
      if (top < 0 || top > H + canvas.clientHeight + 100) continue;
      if (!item.ready) {
        prepareEdge(item);
        item.ready = true;
      }
      if (!source.width || !canvas.width) continue;
      const v = reduce.matches ? 0 : Math.round(top / H * 310) / 310;
      if (item.last === v) continue;
      item.last = v;
      const w = canvas.width,
        h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      for (let x = 0; x < w; x += 2) {
        const k = x / w;
        const delta = .109 * Math.sin(k * 8 + v * 4 + phase) + .052 * Math.cos(k * 16 - v * 6) + .025 * Math.sin(k * 38 + v * 5);
        const y = Math.round(h * (.5 + delta));
        ctx.drawImage(source, x, y, 2, h, x, 0, 2, h);
      }
    }
  }
  const edgeObserver = new ResizeObserver(entries => {
    for (const e of entries) {
      const j = joins.find(o => o.canvas === e.target);
      if (j) j.ready = false;
    }
    schedule();
  });
  joins.forEach(j => edgeObserver.observe(j.canvas));
  const layers = $$('.layer');
  let stripHeight = 0;
  layers.forEach((el, i) => el.style.setProperty('--n', i));
  function sizes() {
    stripHeight = $('header', layers[0]).getBoundingClientRect().height;
    const limit = reader.clientHeight;
    const heights = layers.map(l => l.getBoundingClientRect().height);
    layers.forEach((el, i) => {
      // On short displays, let any extra content scroll into view before pinning.
      const pin = Math.min(i * stripHeight, limit - heights[i]);
      el.style.top = reduce.matches || limit <= 470 ? '0px' : pin + 'px';
    });
    schedule();
  }
  const layoutObserver = new ResizeObserver(sizes);
  [reader, ...layers].forEach(l => layoutObserver.observe(l));
  listen(reduce, 'change', sizes);
  sizes();
  const seen = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    const e = x.target;
    if (e.matches('.kin')) replay();else if (e.matches('h2')) play(e, [{
      clipPath: 'inset(0 0 100%)',
      translate: '0 25px'
    }, {
      clipPath: 'inset(-12%)',
      translate: '0 0'
    }], 800);else $$('.keys47 div', e).forEach((k, i) => play(k, [{
      transform: 'translateY(' + (20 + 16 * i) + 'px)'
    }, {
      transform: 'none'
    }], 600 + 110 * i));
    seen.unobserve(e);
  }), {
    root: reader,
    rootMargin: '0px 0px -20% 0px',
    threshold: 0
  });
  $$('#paper h2,.kin,.table47').forEach(el => seen.observe(el));
  const prints = $$('.posters38 figure'),
    board = $('.board');
  let z = 1;
  function inspect(f) {
    f.style.zIndex = ++z;
    prints.forEach(n => n.setAttribute('aria-pressed', n === f));
    $('.notes div').innerHTML = $('figcaption', f).innerHTML;
    play($('.notes div'), [{
      clipPath: 'inset(0 100% 0 0)'
    }, {
      clipPath: 'inset(0)'
    }], 420);
  }
  function place(f, x, y) {
    f.style.setProperty('--px', x + 'px');
    f.style.setProperty('--py', y + 'px');
  }
  prints.forEach((f, i) => {
    f.tabIndex = 0;
    f.setAttribute('role', 'button');
    f.setAttribute('aria-label', $('figcaption small', f).textContent + ' print');
    f.style.setProperty('--rot', [-5, 3, -2][i] + 'deg');
    let d;
    f.onpointerdown = e => {
      let r = board.getBoundingClientRect(),
        b = f.getBoundingClientRect();
      d = {
        x: e.clientX,
        y: e.clientY,
        ox: parseFloat(f.style.getPropertyValue('--px')) || 0,
        oy: parseFloat(f.style.getPropertyValue('--py')) || 0,
        b,
        r
      };
      f.classList.add('drag');
      f.setPointerCapture(e.pointerId);
      inspect(f);
    };
    f.onpointermove = e => {
      if (!d) return;
      const {
        x,
        y,
        ox,
        oy,
        b,
        r
      } = d;
      place(f, ox + clamp(e.clientX - x, r.left - b.left, r.right - b.right), oy + clamp(e.clientY - y, r.top - b.top, r.bottom - b.bottom));
    };
    f.onlostpointercapture = () => {
      d = null;
      f.classList.remove('drag');
    };
    f.onkeydown = e => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        inspect(f);
      }
    };
  });
  function reset() {
    prints.forEach(f => place(f, 0, 0));
    inspect(prints[0]);
  }
  $('.reset').onclick = reset;
  reset();
  let width = innerWidth;
  listen(window, 'resize', () => {
    if (width !== innerWidth) {
      width = innerWidth;
      reset();
    }
    sizes();
  });
  listen(window, 'keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || paper.closest("[inert]") || e.target.matches('input')) return;
    let rect = $('.keys47').getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    $$('.keys47 button').find(b => b.textContent === e.key.toUpperCase())?.click();
  });
  watch('.table47', p => $('.cup47').style.translate = '0 ' + (p - .5) * 7 + 'vw');
  schedule();
  return () => {
    clearTimeout(refreshTimer);
    events.abort();
    edgeObserver.disconnect();
    layoutObserver.disconnect();
    seen.disconnect();
    cancelAnimationFrame(scrollFrame);
    joins.forEach(item => item.canvas.remove());
    paper.getAnimations({
      subtree: true
    }).forEach(a => a.cancel());
    originals.forEach((str, node) => {
      node.textContent = str;
    });

  };
}
