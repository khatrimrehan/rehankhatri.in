import { useRef } from "react";
import AnimatedName from "./AnimatedName";
import CodeSymbols from "./CodeSymbols";
import { INK } from "../../data/loader";
import Greetings from "./Greetings";
import PixelLogo from "./PixelLogo";
import ProgressCounter from "./ProgressCounter";
import TileGrid from "./TileGrid";
import TopBar from "./TopBar";
import useLoaderTimeline from "../../hooks/useLoaderTimeline";

export default function Loader({ onReveal, onDone }) {
  const root = useRef(null);
  const count = useRef(null);
  // Keep the centre-out tile wave within a similar render budget on larger screens.
  const size = Math.max(5, Math.ceil(Math.sqrt(window.innerWidth * window.innerHeight / 480)));
  const cols = Math.ceil(window.innerWidth / size);
  const rows = Math.ceil(window.innerHeight / size);

  useLoaderTimeline({ root, count, onReveal, onDone, rows, cols });

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[9999] overflow-hidden"
      style={{ color: INK, fontFamily: '"Inter Tight", sans-serif' }}
    >
      <TileGrid cols={cols} rows={rows} size={size} />
      <CodeSymbols />

      <div className="absolute inset-0 grid place-items-center [&>*]:[grid-area:1/1]">
        <Greetings />
        <AnimatedName />
        <PixelLogo />
      </div>

      <TopBar />
      <ProgressCounter countRef={count} />
    </div>
  );
}
