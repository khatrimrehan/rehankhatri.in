import { DOTS, INK } from "../../data/loader";

export default function PixelLogo() {
  return (
    <svg
      viewBox="0 0 11 7"
      fill={INK}
      className="logo w-32 overflow-visible sm:w-44"
    >
      {DOTS.map((d) => (
        <rect
          key={`${d.x}-${d.y}`}
          className="dot"
          x={d.x}
          y={d.y}
          width="0.92"
          height="0.92"
        />
      ))}
    </svg>
  );
}
