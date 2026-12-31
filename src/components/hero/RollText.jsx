const ROLLS = 2; // how many times each letter rolls

export default function RollText({ text }) {
  return (
    <span className="flex h-[1.1em] overflow-hidden leading-[1.1]">
      <span className="sr-only">{text}</span>
      {[...text].map((char, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="flex h-[1.1em] flex-col whitespace-pre transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:[transform:translateY(var(--end))] group-focus-visible:[transform:translateY(var(--end))] motion-reduce:transition-none"
          style={{ "--end": `${-1.1 * ROLLS}em`, transitionDelay: `${i * 20}ms` }}
        >
          {Array.from({ length: ROLLS + 1 }, (_, n) => (
            <span key={n} className="block h-[1.1em] shrink-0">
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}