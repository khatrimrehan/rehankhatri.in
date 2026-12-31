import gsap from "gsap";
import { STRIP } from "../../data/loader";

// moves the three digit columns to show value v (0 to 100)
export default function rollDigits(el, v) {
  el.querySelectorAll(".col").forEach((col, i) => {
    const place = [100, 10, 1][i];
    const digit = Math.floor(v / place) % 10;
    // a column only turns while the columns to its right go from 9 to 0
    const turning = Math.max(0, (v % place) - (place - 1));
    col.firstChild.style.transform = `translateY(${(-(digit + turning) / STRIP.length) * 100}%)`;
    // hide leading zeros
    col.style.opacity =
      place === 1 ? 1 : gsap.utils.clamp(0, 1, v - (place - 1));
  });
}
