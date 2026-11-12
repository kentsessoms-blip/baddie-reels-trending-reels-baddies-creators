import { useCallback, useRef } from "react";

// Samples a photo's average colour so the portfolio can wash itself in the tone
// of whichever project is hovered. The sample is taken from a SEPARATE request
// made with CORS, never from the image on screen: if the host refuses cross
// origin access only the hidden probe fails and the visible photo is untouched.
// A blocked sample resolves to null, and the caller keeps its resting surface
// instead of tinting to something arbitrary.
export default function useDominantColor() {
  const cache = useRef(new Map());

  return useCallback(
    (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        if (cache.current.has(src)) return resolve(cache.current.get(src));
        const probe = new window.Image();
        probe.crossOrigin = "anonymous";
        const settle = (color) => {
          cache.current.set(src, color);
          resolve(color);
        };
        probe.onload = () => {
          try {
            const size = 16;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(probe, 0, 0, size, size);
            const { data } = ctx.getImageData(0, 0, size, size);
            let r = 0;
            let g = 0;
            let b = 0;
            let n = 0;
            for (let i = 0; i < data.length; i += 4) {
              r += data[i];
              g += data[i + 1];
              b += data[i + 2];
              n += 1;
            }
            settle(n ? `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})` : null);
          } catch {
            settle(null);
          }
        };
        probe.onerror = () => settle(null);
        probe.src = src;
      }),
    []
  );
}