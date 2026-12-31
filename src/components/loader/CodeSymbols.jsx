import { FLOATS, SYMBOL_OPACITY } from "../../data/loader";

export default function CodeSymbols() {
  return (
    <div
      className="ui pointer-events-none absolute inset-0 select-none font-mono"
      style={{ opacity: SYMBOL_OPACITY }}
    >
      {FLOATS.map((f, i) => (
        <span
          key={i}
          className="sym absolute inline-block"
          style={{
            left: `${f.left}%`,
            top: `${f.top}%`,
            fontSize: f.size,
            rotate: `${f.turn}deg`,
          }}
        >
          {f.text}
        </span>
      ))}
    </div>
  );
}
