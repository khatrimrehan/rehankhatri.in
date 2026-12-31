import { BG } from "../../data/loader";
export default function TileGrid({ cols, rows, size }) {
  return <canvas aria-hidden="true" className="pixel-wave absolute left-0 top-0" width={cols} height={rows} style={{width:cols*size,height:rows*size,imageRendering:"pixelated",background:BG}} />;
}
