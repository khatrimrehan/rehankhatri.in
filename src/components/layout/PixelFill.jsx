const COLS = 24;
const ROWS = 8;

// pixel background: fills from the left, and on leave clears from the left too,
// so it looks like it travels out to the right
import { memo } from "react";

function PixelFill() {
  return (
    <span className="pixel-bg" aria-hidden="true">
      {Array.from({ length: COLS * ROWS }, (_, i) => (
        <i key={i} style={{ "--d": `${(i % COLS) * 13 + ((i * 37) % 11) * 9}ms` }} />
      ))}
    </span>
  );
}

export default memo(PixelFill);
