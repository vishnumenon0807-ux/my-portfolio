import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/motion.js';

// Shared parts for the project animations ("scenes").
//
// useStory plays a scene step by step. `play(i, wait)` is an async function that
// changes state and awaits wait(ms) between steps. Without a click it moves on to
// the next case by itself; after a click it plays the chosen case once and stops.
// Time stands still while the scene is off screen, in a hidden tab or paused.
// With reduced motion there is no waiting: the scene jumps to its last step.
export function useStory(count, play, { gap = 2200 } = {}) {
  const reduce = useReducedMotion();
  const [run, setRun] = useState({ i: 0, n: 0, picked: false });
  const [paused, setPaused] = useState(false);
  const box = useRef(null);
  const on = useRef({ seen: false, paused: false });
  const latest = useRef(play);
  latest.current = play;
  on.current.paused = paused;

  useEffect(() => {
    const io = new IntersectionObserver((es) => { on.current.seen = es[es.length - 1].isIntersecting; }, { threshold: 0.2 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let dead = false;
    const wait = (ms) => new Promise((done) => {
      if (reduce) { done(); return; }
      let left = ms, last = performance.now();
      const tick = () => {
        if (dead) return; // the promise never settles, so an old story simply stops
        const now = performance.now();
        if (on.current.seen && !on.current.paused && !document.hidden) left -= Math.min(now - last, 120);
        last = now;
        if (left <= 0) done(); else setTimeout(tick, Math.max(12, Math.min(40, left)));
      };
      tick();
    });
    (async () => {
      await latest.current(run.i, wait);
      if (run.picked || reduce || dead) return;
      await wait(gap);
      setRun((r) => ({ i: (r.i + 1) % count, n: r.n + 1, picked: false }));
    })();
    return () => { dead = true; };
  }, [run, reduce, count, gap]);

  const pick = useCallback((i) => { setPaused(false); setRun((r) => ({ i, n: r.n + 1, picked: true })); }, []);
  return { box, i: run.i, picked: run.picked, pick, paused, setPaused, reduce, on };
}

// Canvas that redraws every frame while its scene is on screen.
// draw(ctx, w, h, t, dt, css) where css(name) reads a colour from the stylesheet.
export function useCanvas(draw, story) {
  const ref = useRef(null);
  const latest = useRef(draw);
  latest.current = draw;
  const { reduce, on } = story;
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const style = getComputedStyle(cv);
    const seen = {};
    const css = (n) => (seen[n] ||= style.getPropertyValue(n).trim() || '#888');
    let raf = 0, last = performance.now(), t = 0;
    const frame = (dt) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      t += dt;
      latest.current(ctx, w, h, t, dt, css);
    };
    if (reduce) {
      const ro = new ResizeObserver(() => frame(0));
      ro.observe(cv);
      const id = setInterval(() => frame(0), 400); // a still picture that follows state changes
      return () => { ro.disconnect(); clearInterval(id); };
    }
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (on.current.seen && !on.current.paused && !document.hidden) frame(dt);
      raf = requestAnimationFrame(loop);
    };
    frame(0);
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, on]);
  return ref;
}

// Frame around a scene: heading, pause button, the picture, what is happening, and buttons.
export function Scene({ story, title, sub, status, tone, options, label, note, children }) {
  return (
    <div className={`scene${story.paused ? ' paused' : ''}`} ref={story.box}>
      <div className="scene-top">
        <h4>{title}</h4>
        {!story.reduce && (
          <button className="scene-pause" onClick={() => story.setPaused(!story.paused)}>{story.paused ? 'Play' : 'Pause'}</button>
        )}
      </div>
      <p className="sub">{sub}</p>
      {children}
      {status !== undefined && <p className={`scene-say${tone ? ` ${tone}` : ''}`} role={story.picked ? 'status' : undefined}>{status}</p>}
      {options && (
        <div className="row" role="group" aria-label={label}>
          {options.map((o, i) => <button key={o} className="chip" aria-pressed={story.i === i} onClick={() => story.pick(i)}>{o}</button>)}
        </div>
      )}
      {note && <p className="note">{note}</p>}
    </div>
  );
}

// Line icons used in the scenes, drawn on a 24 x 24 grid.
const PATHS = {
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  bot: 'M5 9h14v10H5zM12 9V5M9 14h.01M15 14h.01M2 13v3M22 13v3M12 4h.01',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-7 8-7s8 3 8 7',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  shop: 'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5',
  scooter: 'M6 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 16.5h7L17 7h-3M3 7h7v5H3z',
};
export const Icon = ({ name }) => (
  <svg className="ic24" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
