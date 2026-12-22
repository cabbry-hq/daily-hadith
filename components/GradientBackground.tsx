import { useEffect, useMemo, useRef } from "react";
import { css, gradientFor } from "@/lib/gradient";

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float grain;
uniform vec3 colors[4];
uniform vec4 shape; // phase, arch width, tilt, swirl

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  // Wide screens show more waves instead of stretching one.
  float x = (uv.x - .5) * clamp(size.x / size.y, .65, 1.9);
  float y = uv.y;
  float t = time + shape.x;

  // Bend the plane, then bend it again, so bands curl like liquid.
  vec2 q = vec2(x, y);
  q.x += shape.w * sin(q.y * 3.1 + t * .9);
  q.y += shape.w * .55 * sin(q.x * 3.7 - t * .7);
  q.x += shape.w * .5 * sin(q.y * 5.3 + t * .5 + 1.7);

  // Overlapping arches rise from the bottom edge.
  float arch = .5 + .5 * cos(q.x * 4.4 / shape.y + shape.x * 2.);
  float level = 1.18 - q.y * 1.12 + shape.z * q.x - .42 * (1. - arch);

  vec3 c = toLinear(colors[0]);
  c = mix(c, toLinear(colors[1]), smoothstep(.12, .48, level));
  c = mix(c, toLinear(colors[2]), smoothstep(.42, .78, level));
  c = mix(c, toLinear(colors[3]), smoothstep(.74, 1.1, level));
  c = pow(c, vec3(1. / 2.2));

  // Grain sized in CSS pixels so it looks the same on dense screens.
  float n = hash(floor(gl_FragCoord.xy / grain)) - .5;
  gl_FragColor = vec4(c + n * .1, 1.);
}`;

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  return { gl, at: (name: string) => gl.getUniformLocation(program, name) };
}

/** A grainy, slowly drifting wave gradient, drawn on the fly from its seed. */
export function GradientBackground({ seed }: { seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gradient = useMemo(() => gradientFor(seed), [seed]);

  useEffect(() => {
    const canvas = ref.current!;
    const renderer = createRenderer(canvas);
    if (!renderer) return; // The CSS gradient behind the canvas stays visible.
    const { gl, at } = renderer;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const time = at("time");
    let frame = 0;
    let last = 0;

    function draw(ms: number) {
      gl.uniform1f(time, still.matches ? 0 : ms * 0.00016);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(ms: number) {
      frame = requestAnimationFrame(loop);
      // The drift is slow, so 30 frames a second looks the same for half the work.
      if (still.matches || ms - last < 32) return;
      last = ms;
      draw(ms);
    }
    function resize() {
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at("size"), canvas.width, canvas.height);
      gl.uniform1f(at("grain"), Math.max(1, scale * 0.75));
      draw(performance.now());
    }

    gl.uniform3fv(at("colors"), gradient.colors.flat());
    gl.uniform4fv(at("shape"), gradient.shape);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [gradient]);

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 size-full"
      style={{ background: `linear-gradient(${gradient.colors.map(css).join(", ")})` }}
    />
  );
}
