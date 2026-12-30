import { useEffect, useRef, useState } from 'react';
import { useView } from './view.js';

const query = '(prefers-reduced-motion: reduce)';

// True when the visitor has asked their system for less motion.
export function useReducedMotion() {
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

// Becomes true the first time the element scrolls into view, then stays true.
export function useInView(options = {}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const { threshold = 0, rootMargin = '0px 0px -8% 0px' } = options;
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold, rootMargin]);
  return [ref, seen];
}

// Width and height of an element, kept up to date with a ResizeObserver.
export function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

// True when depth effects (tilt, parallax, magnetic buttons) should be off:
// the visitor wants less motion, or is on the 2D version.
function useStill() {
  const reduce = useReducedMotion();
  return useView() === '2d' || reduce;
}

// One shared scroll listener for every scroll-linked element on the page.
const scrollSubs = new Set();
let scrollQueued = false;
function runScrollSubs() {
  scrollQueued = false;
  scrollSubs.forEach((fn) => fn());
}
function queueScroll() {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(runScrollSubs); }
}
function subscribeScroll(fn) {
  if (scrollSubs.size === 0) {
    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', queueScroll);
  }
  scrollSubs.add(fn);
  fn();
  return () => {
    scrollSubs.delete(fn);
    if (scrollSubs.size === 0) {
      window.removeEventListener('scroll', queueScroll);
      window.removeEventListener('resize', queueScroll);
    }
  };
}

// Scroll-linked motion: writes --sp on the element, 0 when its top reaches the
// bottom of the viewport and 1 when its bottom leaves the top. CSS does the rest.
// Pass `mode: 'leave'` for 0 at the page top and 1 once the element has scrolled away.
export function useScrollProgress({ mode = 'through' } = {}) {
  const ref = useRef(null);
  const still = useStill();
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return undefined;
    const stop = subscribeScroll(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = mode === 'leave'
        ? -r.top / Math.max(1, r.height)
        : (vh - r.top) / Math.max(1, vh + r.height);
      el.style.setProperty('--sp', Math.min(1, Math.max(0, p)).toFixed(4));
    });
    return () => { stop(); el.style.removeProperty('--sp'); };
  }, [still, mode]);
  return ref;
}

// Plain scroll listener with rAF batching, for code that needs the number itself.
export function useScrollCallback(fn, deps = []) {
  useEffect(() => subscribeScroll(fn), deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// Micro-interaction: the element leans toward the pointer while it hovers nearby.
export function useMagnetic(strength = 0.25) {
  const ref = useRef(null);
  const still = useStill();
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${(e.clientX - (r.left + r.width / 2)) * strength}px`);
      el.style.setProperty('--my', `${(e.clientY - (r.top + r.height / 2)) * strength}px`);
    };
    const leave = () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); };
  }, [still, strength]);
  return ref;
}

// 3D tilt for every element marked data-tilt (its value is the max angle in degrees).
// Writes an axis and angle (--ax, --ay, --ang) that CSS feeds to the `rotate`
// property, plus --gx, --gy for a glare. Using `rotate` instead of `transform`
// means tilt works on top of the scroll reveal and entrance animations.
// Also writes --mx, --my (-1 to 1, eased) on <html> so backgrounds and titles
// anywhere on the site can drift with the pointer. Mounted once, in Layout.
export function useTiltAll() {
  const still = useStill();
  useEffect(() => {
    if (still || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const root = document.documentElement;
    let current = null;
    const reset = (el) => {
      el.style.setProperty('--ang', '0deg');
      el.classList.remove('tilting');
    };
    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    let raf = 0;
    const step = () => {
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      root.style.setProperty('--mx', cur.x.toFixed(4));
      root.style.setProperty('--my', cur.y.toFixed(4));
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const move = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);

      const el = e.target.closest?.('[data-tilt]');
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const max = Number(el.dataset.tilt) || 6;
      const len = Math.hypot(x, y) || 1e-4;
      el.classList.add('tilting');
      el.style.setProperty('--ax', (-y / len).toFixed(3));
      el.style.setProperty('--ay', (x / len).toFixed(3));
      el.style.setProperty('--ang', `${(Math.min(len, 0.71) * 1.41 * max).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const out = () => {
      if (current) { reset(current); current = null; }
      target.x = 0; target.y = 0;
      if (!raf) raf = requestAnimationFrame(step);
    };
    document.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', out);
    window.addEventListener('blur', out);
    return () => {
      cancelAnimationFrame(raf);
      if (current) reset(current);
      ['--mx', '--my'].forEach((v) => root.style.removeProperty(v));
      document.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', out);
      window.removeEventListener('blur', out);
    };
  }, [still]);
}

// Pointer parallax for a whole section: writes --px and --py (-1 to 1), eased,
// so layers inside can move by different amounts and look like they sit at different depths.
export function usePointerDepth() {
  const ref = useRef(null);
  const still = useStill();
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    let raf = 0;
    const step = () => {
      cur.x += (target.x - cur.x) * 0.07;
      cur.y += (target.y - cur.y) * 0.07;
      el.style.setProperty('--px', cur.x.toFixed(4));
      el.style.setProperty('--py', cur.y.toFixed(4));
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      kick();
    };
    const leave = () => { target.x = 0; target.y = 0; kick(); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); ['--px', '--py'].forEach((v) => el.style.removeProperty(v)); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [still]);
  return ref;
}
