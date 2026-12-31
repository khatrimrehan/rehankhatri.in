const symbols = ["<>", "{}", "()", "</>", "[]", "=>", ";", '""'];

const columns = 3;
const rows = 4;

const positions = Array.from(
  { length: columns * rows },
  (_, i) => ({
    symbol: symbols[Math.floor(Math.random() * symbols.length)],

    x: ((i % columns + 0.25 + Math.random() * 0.5) / columns) * 100,

    y: ((Math.floor(i / columns) + 0.25 + Math.random() * 0.5) / rows) * 100,

    size: 16 + Math.random() * 12,
    rotation: -20 + Math.random() * 40,
    opacity: 0.015 + Math.random() * 0.015,
  })
);

export default function NavBackground() {
  return (
    <div className="nav-symbols" aria-hidden="true">
      {positions.map((item, i) => (
        <span
          key={i}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}px`,
            opacity: item.opacity,
            transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}