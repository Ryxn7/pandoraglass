import { useEffect, useRef } from "react";

/*
 * Ambient background: the light pattern sunlight makes after passing through glass
 * (caustics), tinted by the clear aqua of a low-iron glass edge and falling in soft shafts, the way
 * light comes through a window. Scrolling slides the shafts and drifts the pattern a
 * little slower than the page; the cursor bends the light like a lens.
 *
 * Rendered at half resolution and ~30fps, paused while the tab is hidden, drawn once
 * for reduced-motion users. If WebGL is unavailable the plain page background shows.
 */

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// Tileable caustic after Dave Hoskins' "Tileable Water Caustic" (Shadertoy MdlXz8).
const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll; // in viewport heights, smoothed
uniform vec2 uMouse;   // canvas pixels, origin bottom-left

#define TAU 6.28318530718

float caustic(vec2 uv, float time) {
  vec2 p = mod(uv * TAU, TAU) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 7.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 st = frag / uRes.y;
  vec2 uv = st * 1.35;
  uv.y -= uScroll * 0.22; // drifts slower than the page, so it reads as depth

  // the cursor works like a loupe
  vec2 d = frag - uMouse;
  float lens = exp(-dot(d, d) / (uRes.y * uRes.y * 0.03));
  uv += normalize(d + 0.0001) * lens * 0.025;

  float t = uTime * 0.12 + uScroll * 0.5 + 23.0;
  float r = caustic(uv + vec2(0.005, 0.0), t);
  float g = caustic(uv, t);
  float b = caustic(uv - vec2(0.005, 0.0), t);

  // sunlight arrives in wide diagonal shafts that slide as you scroll
  float shaft = 0.5 + 0.5 * sin((st.x * 0.8 + st.y * 1.3) * 2.6 - uScroll * 1.9 + uTime * 0.04);
  shaft = smoothstep(0.2, 1.0, shaft);
  float s = mix(0.08, 0.32, shaft) + lens * 0.25;

  vec3 base = vec3(0.910, 0.933, 0.961); // the page background, #e8eef5
  vec3 absorb = vec3(0.42, 0.14, 0.03); // what blue-edged low-iron glass takes out of white light
  vec3 col = base - absorb * vec3(r, g, b) * s;
  col += vec3(0.011, 0.014, 0.017) * shaft; // the shafts are a touch lighter
  gl_FragColor = vec4(col, 1.0);
}
`;

const SCALE = 0.5; // render at half resolution; the light is soft anyway

function setup(gl: WebGLRenderingContext) {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  return {
    uRes: gl.getUniformLocation(prog, "uRes"),
    uTime: gl.getUniformLocation(prog, "uTime"),
    uScroll: gl.getUniformLocation(prog, "uScroll"),
    uMouse: gl.getUniformLocation(prog, "uMouse"),
    dispose: () => {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

export function Caustics({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, depth: false });
    if (!canvas || !gl) return;

    let prog = setup(gl);
    if (!prog) return;

    let w = 1;
    let h = 1;
    const resize = () => {
      w = Math.max(1, Math.round(window.innerWidth * SCALE));
      h = Math.max(1, Math.round(window.innerHeight * SCALE));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();

    // smoothed inputs
    const vh = () => window.innerHeight || 1;
    let scroll = window.scrollY / vh();
    let mouseX = -9999;
    let mouseY = -9999;
    let targetX = mouseX;
    let targetY = mouseY;

    const draw = (time: number) => {
      if (!prog) return;
      scroll += (window.scrollY / vh() - scroll) * 0.1;
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;
      gl.uniform2f(prog.uRes, w, h);
      gl.uniform1f(prog.uTime, time / 1000);
      gl.uniform1f(prog.uScroll, scroll);
      gl.uniform2f(prog.uMouse, mouseX * SCALE, h - mouseY * SCALE);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30fps is plenty for drifting light
      last = now;
      draw(now);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw(8000);
      else if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (mouseX < -1000) {
        mouseX = targetX;
        mouseY = targetY;
      }
    };
    const onResize = () => {
      resize();
      if (reduced) draw(8000);
    };
    const onLost = (e: Event) => {
      e.preventDefault(); // allow the browser to restore it
      cancelAnimationFrame(raf);
      prog = null;
      canvas.dataset.ready = "false";
    };
    const onRestored = () => {
      prog = setup(gl);
      if (!prog) return;
      resize();
      start();
      canvas.dataset.ready = "true";
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", start);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    start();
    canvas.dataset.ready = "true";

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", start);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      prog?.dispose();
      canvas.dataset.ready = "false";
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100 ${className}`}
    />
  );
}
