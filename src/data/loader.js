// ---- Change these ----
export const NAME = ["Rehan", "Khatri"];
export const GREETINGS = ["Hello", "Hi, I’m"];
export const BG = "#050507";
export const INK = "#F2F0EB";
export const ACCENT = "#F4F4F5";
export const SYMBOLS = ["<>", "{}", "()", '""', ";", "</>", "[]", "=>"];
export const SYMBOL_OPACITY = 0.09;

// digits for one rolling column (extra 0 at the end so 9 -> 0 rolls forward)
export const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

// phones: fewer symbols and less movement
export const MOBILE = typeof window !== "undefined" && window.innerWidth < 640;
export const GRID_X = MOBILE ? 3 : 6;
export const GRID_Y = MOBILE ? 6 : 7;

// random positions for the background symbols
export const FLOATS = Array.from({ length: GRID_X * GRID_Y }, (_, i) => ({
  text: SYMBOLS[i % SYMBOLS.length],
  // one per grid cell, so they don't bunch up
  left: (i % GRID_X) * (100 / GRID_X) + Math.random() * (MOBILE ? 20 : 11),
  top: Math.floor(i / GRID_X) * (100 / GRID_Y) + Math.random() * 9,
  size: MOBILE ? 12 + Math.random() * 8 : 14 + Math.random() * 16,
  turn: Math.random() * 40 - 20,
}));

// RK drawn on a grid: X = pixel
const R = ["XXXX.", "X...X", "X...X", "XXXX.", "X.X..", "X..X.", "X...X"];
const K = ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"];
export const DOTS = [R, K].flatMap((letter, n) =>
  letter.flatMap((row, y) =>
    [...row].flatMap((c, x) => (c === "X" ? [{ x: x + n * 6, y }] : [])),
  ),
);
