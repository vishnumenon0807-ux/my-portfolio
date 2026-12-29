import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/motion.js';

// WebGL background for the whole site: a moving grid, fixed behind every page.
// The grid drifts slowly and bends like cloth. Where it bends most, the lines
// glow in the brand gradient (cyan to violet to pink across the screen). The
// pointer bulges the grid like a lens, and scrolling slides it slower than the
// page (parallax). In the hero it stays calm behind the text on the left; below
// the hero it evens out and dims so text stays readable.
// To change it, edit CELL (square size), BEND and DRIFT in the shader below.
// Plain WebGL 1, no libraries. Without WebGL the page shows a still CSS grid.

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
#define UNIT 900.0              // CSS pixels per shader unit
#define CELL (56.0 / UNIT)      // size of one grid square
#define BEND 0.085              // how far the grid bends
#define DRIFT vec2(0.014, 0.009) // drift per second

uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;  // 0 at the top of the page, 1 once the hero is passed
uniform float uShift;   // scroll offset in shader units, for parallax
uniform vec3 uMouse;    // x, y in pixels, z = strength 0..1
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uDpr;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// How far the grid is pushed at a point, before scaling (each axis -1..1).
vec2 push(vec2 p) {
  return 2.0 * vec2(noise(p * 2.2 + vec2(uTime * 0.16, uTime * 0.05)),
                    noise(p * 2.2 + vec2(41.7 - uTime * 0.07, 17.3 + uTime * 0.14))) - 1.0;
}
// Screen point to grid coordinates (whole numbers are lines).
vec2 grid(vec2 p, vec2 m, float env) {
  vec2 r = p - m;
  float lens = uMouse.z * exp(-dot(r, r) / 0.022);
  vec2 q = p - r * lens * 0.42;
  q += push(p - vec2(0.0, uShift)) * BEND * env;
  q -= vec2(0.0, uShift);
  return (q + uTime * DRIFT) / CELL;
}

void main() {
  float toUnit = 1.0 / (UNIT * uDpr);
  vec2 p = gl_FragCoord.xy * toUnit;
  vec2 m = uMouse.xy * toUnit;
  vec2 uv = gl_FragCoord.xy / uRes;

  float env = mix(mix(0.35, 1.0, smoothstep(0.15, 0.7, uv.x)), 0.75, uScroll);
  vec2 g = grid(p, m, env);
  // change of the grid coordinate over one pixel, so lines keep an even width
  vec2 gx = grid(p + vec2(toUnit, 0.0), m, env) - g;
  vec2 gy = grid(p + vec2(0.0, toUnit), m, env) - g;
  vec2 perPx = max(sqrt(gx * gx + gy * gy), vec2(1e-5));
  vec2 dist = abs(fract(g - 0.5) - 0.5) / perPx;   // pixels to the nearest line
  vec2 l = 1.0 - smoothstep(vec2(0.2), vec2(1.3 * uDpr), dist);
  float line = max(l.x, l.y);
  float node = 1.0 - smoothstep(0.8 * uDpr, 2.6 * uDpr, length(dist));

  float bend = length(push(p - vec2(0.0, uShift))) * env;
  vec2 r = p - m;
  float near = uMouse.z * exp(-dot(r, r) / 0.045);
  float hot = clamp(smoothstep(0.32, 0.95, bend) * 0.8 + near, 0.0, 1.0);

  vec3 brand = uv.x < 0.5 ? mix(uA, uB, uv.x * 2.0) : mix(uB, uC, uv.x * 2.0 - 1.0);
  vec3 cool = mix(vec3(0.30, 0.34, 0.45), brand, 0.35) * 0.34;
  vec3 col = line * mix(cool, brand * 0.85, hot) + node * brand * (0.18 + 0.75 * hot);

  float fade = smoothstep(0.0, 0.10, uv.y) * smoothstep(1.0, 0.88, uv.y);
  col *= mix(0.35, 1.0, fade) * mix(1.0, 0.7, uScroll);
  // quieter behind the intro text: left side of the hero, or all of it on phones
  float calm = uRes.x / uDpr < 700.0 ? 0.5 : mix(0.5, 1.0, smoothstep(0.3, 0.6, uv.x));
  col *= mix(mix(calm, 1.0, near * 0.6), 1.0, uScroll);
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(min(col, vec3(1.0)), a);
}
`;

function hexToRgb(str) {
  const c = document.createElement('canvas').getContext('2d');
  c.fillStyle = str;
  const hex = c.fillStyle; // normalises any CSS colour to #rrggbb
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export default function GridField() {
  // Mounted once in Layout, so it stays alive while you move between pages.
  const canvas = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv?.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true });
    if (!gl) return undefined;

    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      console.warn('Grid background disabled:', err);
      return undefined;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'), uTime = u('uTime'), uScroll = u('uScroll'), uShift = u('uShift'), uMouse = u('uMouse'), uDpr = u('uDpr');

    const root = getComputedStyle(document.documentElement);
    [['uA', '--b1', '#22D3EE'], ['uB', '--b2', '#8B5CF6'], ['uC', '--b3', '#EC4899']].forEach(([name, v, fb]) => {
      const c = hexToRgb(root.getPropertyValue(v).trim() || fb);
      gl.uniform3f(u(name), c[0], c[1], c[2]);
    });
    cv.classList.add('on');
    document.documentElement.classList.add('gl'); // hides the still CSS grid

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uDpr, dpr);
    };
    resize();
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(12); });
    ro.observe(cv);

    // pointer, smoothed so the bulge glides
    const target = { x: 0, y: 0, z: 0 };
    const mouse = { x: 0, y: 0, z: 0 };
    const host = window;
    const move = (e) => {
      const r = cv.getBoundingClientRect();
      target.x = (e.clientX - r.left) * dpr;
      target.y = (r.bottom - e.clientY) * dpr;
      target.z = 1;
    };
    const leave = () => { target.z = 0; };
    host.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);

    let scroll = 0, shift = 0;
    const onScroll = () => {
      const vh = Math.max(1, window.innerHeight);
      scroll = Math.min(1, window.scrollY / (vh * 0.9));
      shift = (window.scrollY * 0.3) / 900; // 900 = UNIT in the shader
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function draw(t) {
      mouse.x += (target.x - mouse.x) * 0.08;
      mouse.y += (target.y - mouse.y) * 0.08;
      mouse.z += (target.z - mouse.z) * 0.05;
      gl.uniform1f(uTime, t);
      gl.uniform1f(uScroll, scroll);
      gl.uniform1f(uShift, shift);
      gl.uniform3f(uMouse, mouse.x, mouse.y, mouse.z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    let raf = 0, visible = true;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(cv);
    if (reduce) {
      draw(12);
    } else {
      const t0 = performance.now();
      const loop = (now) => {
        if (visible && !document.hidden) draw(12 + (now - t0) / 1000);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); cv.classList.remove('on'); document.documentElement.classList.remove('gl'); };
    cv.addEventListener('webglcontextlost', lost);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', onScroll);
      cv.removeEventListener('webglcontextlost', lost);
    };
  }, [reduce]);

  return <canvas ref={canvas} className="field" aria-hidden="true" />;
}
