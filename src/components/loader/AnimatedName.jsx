import { NAME } from "../../data/loader";

export default function AnimatedName() {
  return (
    <h1 aria-label={NAME.join(" ")}
      className="loader-name flex flex-wrap justify-center gap-x-[0.25em] px-4 text-[clamp(3.5rem,12vw,11rem)] leading-none tracking-[-0.03em]"
      style={{fontFamily: '"Inter Tight", sans-serif', fontWeight: 400, visibility: "hidden"}}>
      {/* One span per word, so the font's own letter spacing is kept. */}
      {NAME.map(word => (
        <span key={word} aria-hidden="true" className="name-stroke inline-block py-1"
          style={{WebkitTextStroke: "0.009em currentColor", WebkitTextFillColor: "transparent", fontKerning: "normal"}}>
          {word}
        </span>
      ))}
    </h1>
  );
}
