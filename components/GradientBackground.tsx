import { useLayoutEffect, useMemo, useRef } from "react";
import { css, drawGradient, gradientFor } from "@/lib/gradient";

/** The canvas is tiny and the browser stretches it: a smooth gradient has no detail to lose. */
const SHORT_SIDE = 72;

/** A wave gradient under a layer of grain. Drawn once, so an open tab costs nothing. */
export function GradientBackground({ seed }: { seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gradient = useMemo(() => gradientFor(seed), [seed]);

  // A layout effect, so the gradient is already there in the first frame the user sees.
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d", { alpha: false })!;
    function draw() {
      const ratio = canvas.clientWidth / canvas.clientHeight || 1;
      canvas.width = Math.round(SHORT_SIDE * Math.max(1, ratio));
      canvas.height = Math.round(SHORT_SIDE * Math.max(1, 1 / ratio));
      const image = context.createImageData(canvas.width, canvas.height);
      drawGradient(image, gradient);
      context.putImageData(image, 0, 0);
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [gradient]);

  return (
    <>
      <canvas
        ref={ref}
        className="absolute inset-0 size-full"
        style={{ background: `linear-gradient(${gradient.colors.map(css).join(", ")})` }}
      />
      <div className="absolute inset-0 bg-[url(/grain.png)]" />
    </>
  );
}
