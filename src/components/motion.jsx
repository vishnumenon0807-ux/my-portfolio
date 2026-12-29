import { useEffect, useState } from 'react';
import { useInView, useMagnetic, useReducedMotion } from '../hooks/motion.js';
import { splitNumber } from '../lib/numbers.js';

// Slides its children up and fades them in the first time they scroll into view.
// `index` staggers siblings: each one waits `step` seconds longer than the one before.
export function Reveal({ as: Tag = 'div', delay = 0, index = 0, step = 0.08, className = '', style, children, ...rest }) {
  const reduce = useReducedMotion();
  const [ref, seen] = useInView();
  const d = delay + Math.min(index, 8) * step;
  return (
    <Tag ref={ref} className={`rv${seen || reduce ? ' in' : ''} ${className}`} style={{ ...style, '--d': `${d}s` }} {...rest}>
      {children}
    </Tag>
  );
}

// Counts the last number in `text` up from zero once `start` is true.
export function CountUp({ text, start = true, delay = 0, enabled = true }) {
  const reduce = useReducedMotion();
  const parts = enabled && !reduce ? splitNumber(text) : null;
  const [shown, setShown] = useState(parts ? `${parts.pre}${(0).toFixed(parts.dec)}${parts.suf}` : text);

  useEffect(() => {
    if (!parts) { setShown(text); return; }
    if (!start) return;
    let raf = 0;
    const timer = setTimeout(() => {
      const t0 = performance.now();
      const frame = (t) => {
        const p = Math.min(1, (t - t0) / 1400);
        const e = 1 - (1 - p) ** 3;
        setShown(`${parts.pre}${(parts.num * e).toFixed(parts.dec)}${parts.suf}`);
        if (p < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, start, delay, reduce]);

  return shown;
}

// A labelled bar that fills to `pct` and counts its figure up when it scrolls into view.
export function Meter({ label, value, pct, hot = false }) {
  const reduce = useReducedMotion();
  const [ref, seen] = useInView({ rootMargin: '0px 0px -10% 0px' });
  const on = seen || reduce;
  return (
    <div className="meter" ref={ref}>
      <span>{label}</span>
      <div className="tr"><i className={hot ? 'hot' : ''} style={{ width: on ? `${pct}%` : '0%' }} /></div>
      <b><CountUp text={value} start={on} /></b>
    </div>
  );
}

// A link or button that leans toward the pointer and presses in when clicked.
export function Magnetic({ as: Tag = 'a', strength = 0.25, className = 'btn', children, ...rest }) {
  const ref = useMagnetic(strength);
  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>;
}

// Status message at the bottom of the screen; screen readers hear it too.
export function Toast({ text }) {
  return (
    <div className={`toast${text ? ' show' : ''}`} role="status" aria-live="polite">
      {text && <><i aria-hidden="true" />{text}</>}
    </div>
  );
}
