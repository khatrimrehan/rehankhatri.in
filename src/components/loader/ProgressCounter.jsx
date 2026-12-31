import { STRIP } from "../../data/loader";

export default function ProgressCounter({ countRef }) {
  return (
    <div className="ui absolute inset-x-5 bottom-5 sm:inset-x-10 sm:bottom-8">
      {/* rolling digits */}
      <div
        ref={countRef}
        aria-hidden="true"
        className="mb-3 flex justify-end text-6xl leading-none tabular-nums sm:text-8xl"
      >
        {[100, 10, 1].map((place) => (
          <span
            key={place}
            className="col block h-[1em] overflow-hidden"
            style={{ opacity: place === 1 ? 1 : 0 }}
          >
            <span className="block">
              {STRIP.map((d, i) => (
                <span key={i} className="block h-[1em] text-white/95">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ))}
        <span className="text-white/55">%</span>
      </div>
      <div className="h-px bg-white/15">
        <div className="line h-full origin-left bg-white" />
      </div>
    </div>
  );
}
