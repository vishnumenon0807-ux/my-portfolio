import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { projects } from '../data/projects.js';
import { useReducedMotion } from '../hooks/motion.js';
import { lagMeter, setView } from '../hooks/view.js';
import { builders, fallback } from './objects.js';

// The 3D environment behind every page: a moving grid valley with hills on both
// sides, stars, and one floating object per project.
// Home: scrolling flies the camera down the valley, past each object in turn.
// Project page: the camera flies to that project's object and holds it in the
// open space at the top of the page.
// Layout loads this file after the page has painted, so three.js never delays it.

const FIRST = -13;     // z of the first object
const GAP = 10;        // distance between objects
const EYE = 2.3;       // camera height
const FOV = 55;
const TAN = Math.tan((FOV * Math.PI) / 360);

const FLOOR_VERT = `
uniform float uTime; uniform float uCam; uniform float uAspect;
uniform vec3 uPtr;                   // pointer on screen: x, y from -1 to 1, z = strength
varying vec2 vGrid; varying float vDist; varying float vHot; varying float vX;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
void main() {
  vec3 p = position;
  p.z += uCam;                       // the floor follows the camera...
  vec2 g = vec2(p.x, p.z - uTime * 0.7); // ...while the grid flows toward you
  float side = smoothstep(5.0, 26.0, abs(p.x));
  float h = side * (noise(g * 0.16) * 8.5 + noise(g * 0.42) * 2.0);
  h += (1.0 - side) * 0.5 * (noise(g * 0.3 + uTime * 0.12) - 0.5);
  p.y = h;
  // Lift whatever the pointer is over, floor or hill. Far away things rise more,
  // so the bulge looks the same size anywhere on the screen.
  vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vec2 r = (c.xy / max(c.w, 0.1) - uPtr.xy) * vec2(uAspect, 1.0);
  float bump = c.w > 0.1 ? uPtr.z * exp(-dot(r, r) / (0.055 + 0.45 / max(c.w, 1.5))) : 0.0;
  p.y += bump * clamp(c.w * 0.1, 0.55, 3.2);
  vGrid = g; vHot = clamp(bump + side * h * 0.075, 0.0, 1.0); vX = p.x;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FLOOR_FRAG = `
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uBg; uniform float uDim;
varying vec2 vGrid; varying float vDist; varying float vHot; varying float vX;
void main() {
  vec2 w = max(fwidth(vGrid), vec2(1e-4));
  vec2 d = abs(fract(vGrid - 0.5) - 0.5) / w;
  vec2 l = (1.0 - smoothstep(vec2(0.3), vec2(1.5), d)) * (1.0 - smoothstep(vec2(0.2), vec2(0.6), w));
  float line = max(l.x, l.y);
  float far = 1.0 - smoothstep(22.0, 62.0, vDist);
  float k = clamp(vX / 34.0 + 0.5, 0.0, 1.0);
  vec3 brand = k < 0.5 ? mix(uA, uB, k * 2.0) : mix(uB, uC, k * 2.0 - 1.0);
  vec3 col = uBg + brand * line * (0.24 + 0.76 * vHot) * uDim + brand * 0.05 * vHot * uDim;
  gl_FragColor = vec4(col, far * 0.94);
}`;

const STAR_VERT = `
uniform float uCam; uniform float uTime; uniform float uDpr; uniform float uAspect; uniform vec3 uPtr;
attribute float size; attribute vec3 tint; varying vec3 vTint; varying float vA;
void main() {
  vec3 p = position;
  p.z = uCam + 4.0 - mod(uCam + 4.0 - p.z - uTime * 0.35, 70.0); // stars recycle ahead of you
  p.y += 0.3 * sin(uTime * 0.4 + position.x);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float d = -mv.z;
  vTint = tint; vA = smoothstep(1.0, 6.0, d) * (1.0 - smoothstep(45.0, 66.0, d));
  gl_Position = projectionMatrix * mv;
  vec2 r = (gl_Position.xy / max(gl_Position.w, 0.1) - uPtr.xy) * vec2(uAspect, 1.0);
  float near = uPtr.z * exp(-dot(r, r) / 0.07);
  gl_Position.xy += normalize(r + 1e-4) / vec2(uAspect, 1.0) * near * 0.07 * gl_Position.w; // stars part around the pointer
  gl_PointSize = min(size * uDpr * 26.0 / max(d, 1.0) * (1.0 + near * 2.6), 11.0 * uDpr);
  vA = min(1.0, vA * (1.0 + near * 2.0));
}`;
const STAR_FRAG = `
varying vec3 vTint; varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vTint, vA * pow(max(0.0, 1.0 - r), 1.8));
}`;

export default function World() {
  const canvas = useRef(null);
  const { pathname } = useLocation();
  const path = useRef(pathname);
  const redraw = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    path.current = pathname;
    // wait for the new page to be laid out before drawing a still frame
    const id = setTimeout(() => redraw.current?.(), 60);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    const cv = canvas.current;
    const html = document.documentElement;
    const small = window.innerWidth < 700;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (err) {
      console.warn('3D background disabled:', err);
      setView('2d', { save: false }); // no WebGL here
      return undefined;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // use the CSS colours as they are
    THREE.ColorManagement.enabled = false;

    const css = getComputedStyle(html);
    const col = (name, fb) => new THREE.Color(css.getPropertyValue(name).trim() || fb);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 12, 44); // only the distances are used, see fading() in objects.js
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 90);

    // floor
    const floorU = {
      uTime: { value: 0 }, uCam: { value: 0 }, uPtr: { value: new THREE.Vector3() }, uAspect: { value: 1 }, uDim: { value: 1 },
      uA: { value: col('--b1', '#22D3EE') }, uB: { value: col('--b2', '#8B5CF6') }, uC: { value: col('--b3', '#EC4899') },
      uBg: { value: col('--bg', '#07090F') },
    };
    const floorGeo = new THREE.PlaneGeometry(84, 70, small ? 84 : 140, small ? 70 : 116).rotateX(-Math.PI / 2).translate(0, 0, -30);
    // pack more of the mesh near the middle and close to the camera, so bulges there are smooth
    const fp = floorGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i) / 42, z = (5 - fp.getZ(i)) / 70;
      fp.setX(i, Math.sign(x) * Math.abs(x) ** 1.6 * 42);
      fp.setZ(i, 5 - z ** 1.7 * 70);
    }
    const floor = new THREE.Mesh(floorGeo, new THREE.ShaderMaterial({ uniforms: floorU, vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG, transparent: true }));
    floor.frustumCulled = false;
    floor.renderOrder = 0;
    scene.add(floor);

    // stars
    const n = small ? 320 : 900;
    const pos = new Float32Array(n * 3), size = new Float32Array(n), tint = new Float32Array(n * 3);
    const tints = [floorU.uA.value, floorU.uB.value, floorU.uC.value, new THREE.Color('#ffffff')];
    for (let i = 0; i < n; i++) {
      pos.set([(Math.random() - 0.5) * 60, 0.5 + Math.random() * 22, -Math.random() * 70], i * 3);
      size[i] = 0.7 + Math.random() * 1.8;
      tints[i % 4].toArray(tint, i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('size', new THREE.BufferAttribute(size, 1));
    starGeo.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
    const starU = { uCam: floorU.uCam, uTime: floorU.uTime, uPtr: floorU.uPtr, uAspect: floorU.uAspect, uDpr: { value: 1 } };
    const stars = new THREE.Points(starGeo, new THREE.ShaderMaterial({ uniforms: starU, vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    stars.frustumCulled = false;
    stars.renderOrder = 1;
    scene.add(stars);

    // one object per project, right of the path so section titles on the left stay clear
    const objects = projects.map((p, i) => {
      const o = (builders[p.slug] || fallback)(col(`--${p.color}`, '#22D3EE').getStyle());
      const holder = new THREE.Group();
      holder.add(o);
      holder.position.set(i % 2 ? 3.4 : 7, 4.3, FIRST - i * GAP);
      holder.traverse((c) => { c.renderOrder = 2; });
      scene.add(holder);
      return { slug: p.slug, holder, update: o.update, seed: i * 7.3 };
    });
    const end = FIRST - (projects.length - 1) * GAP + 9;

    let dpr = 1, aspect = 1;
    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      starU.uDpr.value = dpr;
      aspect = w / h;
      camera.aspect = aspect;
      floorU.uAspect.value = aspect;
      camera.updateProjectionMatrix();
      if (reduce) redraw.current?.();
    };

    const ptr = { x: 0, y: 0, on: 0 };
    const eased = { x: 0, y: 0, on: 0 };
    const move = (e) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = 1 - (e.clientY / window.innerHeight) * 2;
      ptr.on = 1;
    };
    const mouse = (e) => { if (e.pointerType !== 'touch') move(e); };
    const leave = () => { ptr.x = 0; ptr.y = 0; ptr.on = 0; };
    // On a phone the grid follows your finger, also while you scroll, and settles when you let go.
    const touch = (e) => { const f = e.touches[0]; if (f) move(f); };

    // Where the camera wants to be for the current page and scroll position.
    const want = new THREE.Vector3();
    let focus = null; // the object a project page is showing
    const aim = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const slug = path.current.match(/^\/projects\/([^/]+)/)?.[1];
      const o = objects.find((x) => x.slug === slug);
      focus = o;
      if (o) {
        // Put the object in the page's .stage gap, and let it scroll away with the page.
        const st = document.querySelector('.stage')?.getBoundingClientRect();
        const cx = st ? ((st.left + st.width / 2) / window.innerWidth) * 2 - 1 : 0.4;
        const cy = st ? 1 - ((st.top + st.height / 2) / vh) * 2 : 0.6;
        const px = st ? st.height : 220;
        const d = Math.min(24, (4.3 * vh) / (2 * TAN * px)); // a 4.3-unit object fills the gap
        want.set(o.holder.position.x - cx * TAN * d * aspect, o.holder.position.y - cy * TAN * d, o.holder.position.z + d);
        want.y = Math.max(0.9, want.y);
        return 1;
      }
      const max = html.scrollHeight - vh;
      const f = max > 0 ? Math.min(1, y / max) : 0;
      want.set(Math.sin(f * Math.PI * 3) * 1.4, EYE + 0.5 * Math.sin(f * Math.PI * 2), f * end);
      return Math.min(1, y / (vh * 0.8));
    };

    const cam = new THREE.Vector3();
    aim();
    cam.copy(want);
    const spot = new THREE.Vector3();

    function draw(t, dt) {
      const past = aim();
      const k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      cam.lerp(want, k);
      const q = reduce ? 1 : 1 - Math.exp(-dt * 8); // how quickly the scene follows the pointer
      eased.x += (ptr.x - eased.x) * q;
      eased.y += (ptr.y - eased.y) * q;
      eased.on += (ptr.on - eased.on) * q;
      camera.position.set(cam.x + eased.x * 0.55, Math.max(0.8, cam.y + eased.y * 0.25), cam.z);
      camera.rotation.set(eased.y * 0.035, -eased.x * 0.06, 0);
      camera.updateMatrixWorld();

      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      floorU.uPtr.value.set(eased.x, eased.y, eased.on);
      floorU.uTime.value = t;
      floorU.uCam.value = cam.z;
      floorU.uDim.value = small ? 0.6 : 0.75 + 0.25 * past;
      objects.forEach((o) => {
        const d = cam.z - o.holder.position.z;
        o.holder.visible = d > -3 && d < 48;
        // once the camera has arrived, hide objects standing between it and the one on show
        if (focus && o.holder.position.z > focus.holder.position.z && cam.distanceTo(want) < 4) o.holder.visible = false;
        if (!o.holder.visible) return;
        // objects swell a little when the pointer comes near
        spot.copy(o.holder.position).project(camera);
        const near = eased.on * Math.exp(-(((spot.x - eased.x) * aspect) ** 2 + (spot.y - eased.y) ** 2) / 0.06);
        o.holder.scale.setScalar(1 + near * 0.28);
        o.update(t + o.seed);
      });
      renderer.render(scene, camera);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', mouse, { passive: true });
    html.addEventListener('pointerleave', leave);
    window.addEventListener('touchstart', touch, { passive: true });
    window.addEventListener('touchmove', touch, { passive: true });
    window.addEventListener('touchend', leave);
    window.addEventListener('touchcancel', leave);
    cv.classList.add('on');
    html.classList.add('gl'); // hides the still CSS grid

    let raf = 0, t = 4;
    // tear.js asks for a fresh frame right before it copies this canvas
    const frame = () => draw(t, 0);
    window.addEventListener('world:frame', frame);
    if (reduce) {
      redraw.current = () => draw(4, 1); // still picture, updated per page
      redraw.current();
    } else {
      let last = performance.now();
      const lagging = lagMeter();
      let told = false;
      const loop = (now) => {
        if (!told && lagging(now - last)) { told = true; window.dispatchEvent(new Event('view:lag')); }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!document.hidden) { t += dt; draw(t, dt); }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); cv.classList.remove('on'); html.classList.remove('gl'); };
    cv.addEventListener('webglcontextlost', lost);

    return () => {
      cancelAnimationFrame(raf);
      redraw.current = null;
      window.removeEventListener('resize', resize);
      window.removeEventListener('world:frame', frame);
      window.removeEventListener('pointermove', mouse);
      html.removeEventListener('pointerleave', leave);
      window.removeEventListener('touchstart', touch);
      window.removeEventListener('touchmove', touch);
      window.removeEventListener('touchend', leave);
      window.removeEventListener('touchcancel', leave);
      cv.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      html.classList.remove('gl');
    };
  }, [reduce]);

  return <canvas ref={canvas} className="world" aria-hidden="true" />;
}
