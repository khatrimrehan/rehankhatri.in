// fibrous dithered ink that rises over the page. p: 0 = clear, 1 = solid black
const CELL = 4;
// Vertical spread of the irregular ink flare. 0.12 keeps the edge compact.
const FLARE_HEIGHT = 0.12;
const DITHER_WIDTH = 0.014;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x, y) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = x - i;
  const h = y - j;
  const u = f * f * (3 - 2 * f);
  const v = h * h * (3 - 2 * h);
  return (
    (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) +
    (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
  );
};
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.3, y * 2.3) * 0.3 + noise(x * 5.1, y * 5.1) * 0.15;

export default function createInkTransition(canvas) {
  const ctx = canvas.getContext("2d");
  let field;
  let image;

  const resize = () => {
    const w = Math.max(1, Math.ceil(canvas.clientWidth / CELL));
    const h = Math.max(1, Math.ceil(canvas.clientHeight / CELL));
    if (image && canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    field = new Float32Array(w * h);
    image = ctx.createImageData(w, h);
    const aspect = w / h;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const texture = noise((u * w) / 5, v * 3) * 0.47 + fbm(u * aspect * 9, v * 30) * 0.53;
        const t = (1 - v) * (1 - FLARE_HEIGHT) + texture * FLARE_HEIGHT;
        // Precompute each pixel's threshold and its constant RGB channels.
        const i = y * w + x;
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        field[i] = (t + DITHER_WIDTH * (dither + 0.5)) / (1 + 2 * DITHER_WIDTH);
        image.data[i * 4] = 5;
        image.data[i * 4 + 1] = 5;
        image.data[i * 4 + 2] = 7;
      }
  };

  const draw = (p) => {
    const { width, height } = canvas;
    const data = image.data;
    let lastUncoveredRow = -1;
    for (let y = 0, i = 0; y < height; y++)
      for (let x = 0; x < width; x++, i++) {
        const on = p > field[i];
        if (!on) lastUncoveredRow = y;
        data[i * 4 + 3] = on ? 255 : 0;
      }
    ctx.putImageData(image, 0, 0);
    // Normalized top of the fully dark region, used by the intro mask.
    return (lastUncoveredRow + 1) / height;
  };

  resize();
  return { draw, resize };
}

// Reverse the hero's ink into paper. Keep a broken, feathered silhouette
// at the end of the scroll so the grid never meets a rectangular cut.
export function paperEdge(canvas) {
  const ctx = canvas.getContext("2d");
  let progress = 0, image, field;
  function draw(p) {
    progress = p;
    const t = Math.min(1, p / .76);
    const front = .105 + 1.04 * (1 - t) ** 2;
    const data = image.data;
    for (let i = 0; i < field.length; i++) {
      const a = Math.min(1, Math.max(0, .5 + (front - field[i]) / .065));
      data[i * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a));
    }
    ctx.putImageData(image, 0, 0);
  }
  function resize() {
    const size = canvas.clientWidth < 740 ? 3 : CELL;
    const w = Math.max(1, Math.ceil(canvas.clientWidth / size));
    const h = Math.max(1, Math.ceil(canvas.clientHeight / size));
    if (image && w === image.width && h === image.height) return;
    canvas.width = w;
    canvas.height = h;
    image = ctx.createImageData(w, h);
    field = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w, i = y * w + x;
        const swell = .031 * Math.sin(u * 9 + v * 7) + .016 * Math.sin(u * 21 - v * 15);
        const fiber = (fbm(x / 8, y / 18) - .5) * .088;
        const speck = (hash(x,y) - .5) * .079 + (BAYER[(y & 3)*4+(x & 3)] - 7.5) * .002;
        field[i] = v + (swell + fiber + speck) * Math.min(1, v * 10, (1-v) * 10);
        image.data[i*4] = image.data[i*4+1] = 5;
        image.data[i*4+2] = 7;
      }
    }
    draw(progress);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return { draw, destroy: () => observer.disconnect() };
}
