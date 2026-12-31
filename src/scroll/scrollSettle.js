// How long the desktop wheel glides. Higher = longer, softer settle.
export const SETTLE_STRENGTH = 1.05;
const RATE = 14;

// Frame-rate independent damping: identical feel at 60, 90 or 144 Hz.
export const settle = (from, to, seconds) =>
  from + (to - from) * (1 - Math.exp(-RATE / SETTLE_STRENGTH * seconds));
