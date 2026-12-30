import { Fragment, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion, useScrollCallback, useScrollProgress } from '../hooks/motion.js';
import { skillGroups } from '../data/skills.js';
import SkillIcon from './SkillIcon.jsx';
import './fun.css';

export const PALETTE = ['sky', 'grape', 'mint', 'sun', 'tang', 'pink', 'teal', 'coral'];
export const colour = (name) => `var(--${name})`;

const GLYPHS = '01<>/\\{}[]#$%&*+=_-:;';

// Text that decodes from random glyphs into the real string.
export function useScramble(text, { start = true, delay = 0, speed = 28 } = {}) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(reduce ? text : text.replace(/\S/g, ' '));
  useEffect(() => {
    if (reduce) { setOut(text); return; }
    if (!start) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const frame = (t) => {
      const done = Math.max(0, Math.floor((t - t0) / speed));
      let s = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') s += ' ';
        else if (i < done) s += text[i];
        else if (t < t0 + i * 6) s += ' ';
        else s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (done < text.length) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [text, start, delay, speed, reduce]);
  return out;
}

// Types `text` one character at a time, with a blinking caret.
export function Typed({ text, delay = 0, className = '' }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return;
    let i = 0, timer = setTimeout(function step() {
      i++; setN(i);
      if (i < text.length) timer = setTimeout(step, 45 + Math.random() * 40);
    }, delay);
    return () => clearTimeout(timer);
  }, [text, delay, reduce]);
  return <span className={`typed ${className}`}>{text.slice(0, n)}<i className="caret" aria-hidden="true" /></span>;
}

// Moves a soft light to follow the pointer inside an element (sets --x and --y).
export function useSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    el.addEventListener('mousemove', move);
    return () => el.removeEventListener('mousemove', move);
  }, []);
  return ref;
}

// Section heading: a path-style label, a heavy title whose words rise in one
// after another, an optional one-line intro, and a rule that draws across as
// you scroll through the section.
export function Title({ children, path, lead, color = 'sky' }) {
  const [ref, seen] = useInView();
  const scrollRef = useScrollProgress();
  const reduce = useReducedMotion();
  const label = useScramble(path || '', { start: seen, speed: 22 });
  const words = String(children).split(' ');
  return (
    <div className={`stitle${seen || reduce ? ' in' : ''}`} ref={scrollRef} style={{ '--c': colour(color) }}>
      <div ref={ref}>
        {path && <p className="spath" aria-hidden="true">{label}</p>}
        <h2 aria-label={String(children)}>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="w" aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span>
              {i < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </h2>
        {lead && <p className="slead">{lead}</p>}
      </div>
      <span className="srule" aria-hidden="true" />
    </div>
  );
}

// A slow ticker of the stack. It also moves with the page: scroll down and it
// runs faster to the left, scroll up and it runs back.
export function StackTicker() {
  const all = skillGroups.flatMap((g) => g.items.map((s) => ({ s, c: g.color })));
  const track = useRef(null);
  const reduce = useReducedMotion();
  useScrollCallback(() => {
    const el = track.current;
    if (!el || reduce) return;
    const half = el.scrollWidth / 2 || 1;
    el.style.setProperty('--shift', ((window.scrollY * 0.35) % half).toFixed(1));
  }, [reduce]);
  return (
    <div className="ticker" aria-label="Skills">
      <div className="ttrack" ref={track}>
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {all.map(({ s, c }) => <li key={s} style={{ '--c': colour(c) }}><SkillIcon name={s} />{s}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}
