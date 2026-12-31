import { GREETINGS } from "../../data/loader";

export default function Greetings() {
  return (
    <>
      {GREETINGS.map((g) => (
        <span
          key={g}
          className="greet text-5xl italic sm:text-7xl"
          style={{ fontFamily: '"Instrument Serif", serif' }}
        >
          {g}
        </span>
      ))}
    </>
  );
}
