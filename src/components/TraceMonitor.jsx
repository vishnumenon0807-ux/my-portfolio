import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { projects as all } from '../data/projects.js';
import { useReducedMotion } from '../hooks/motion.js';
import { CountUp } from './motion.jsx';
import { colour } from './fun.jsx';

const projects = all.slice(0, 6);

// One live trace for each of the first six projects, drawn on canvas. The Resource Monitor's trace
// throws an anomaly spike every few seconds, marked in the alert colour.
// Each trace is drawn in its project's colour and gets brighter when you point at it.
export default function TraceMonitor() {
  const reduce = useReducedMotion();
  const panel = useRef(null);
  const canvases = useRef([]);
  const hover = useRef(-1);
  const alertProbe = useRef(null);
  const accProbe = useRef(null);

  useEffect(() => {
    const colours = { ink: '#1C2522', alert: '#C85A32', acc: '#2D6A4F', rule: '#D5CEC0' };
    const readColours = () => {
      colours.alert = getComputedStyle(alertProbe.current).color;
      colours.acc = getComputedStyle(accProbe.current).color;
      colours.rule = getComputedStyle(panel.current.querySelector('.strip + .strip')).borderTopColor;
      strips.forEach((s) => { s.col = getComputedStyle(s.cv).color; });
    };

    const strips = projects.map((p, i) => ({
      i, cv: canvases.current[i], ctx: canvases.current[i].getContext('2d'), p: p.trace,
      vals: [], flags: [], v: p.trace.base, t: Math.floor(Math.random() * 60), spike: 0, n: 0, col: '#8E5CFF',
    }));

    const tick = (s) => {
      s.t++;
      let flag = false;
      if (s.p.spike && s.t % 110 === 0) s.spike = 4;
      if (s.spike > 0) { s.v = 0.9 + Math.random() * 0.06; s.spike--; flag = s.spike === 2; }
      else s.v += (s.p.base - s.v) * 0.08 + (Math.random() - 0.5) * s.p.vol;
      s.v = Math.min(0.97, Math.max(0.06, s.v));
      s.vals.push(s.v);
      s.flags.push(flag);
    };

    const size = (s) => {
      const dpr = window.devicePixelRatio || 1, w = s.cv.clientWidth, h = s.cv.clientHeight;
      if (!w || !h) return;
      s.cv.width = Math.round(w * dpr);
      s.cv.height = Math.round(h * dpr);
      s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.n = Math.max(24, Math.floor(w / 4));
      while (s.vals.length < s.n) tick(s);
    };

    const draw = (s) => {
      const w = s.cv.clientWidth, h = s.cv.clientHeight, c = s.ctx;
      if (!w || !h || !s.n) return;
      while (s.vals.length > s.n) { s.vals.shift(); s.flags.shift(); }
      c.clearRect(0, 0, w, h);
      c.strokeStyle = colours.rule; c.lineWidth = 1; c.setLineDash([2, 4]);
      c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.setLineDash([]);
      const dx = w / (s.n - 1), y = (v) => h - 3 - v * (h - 6);
      const hot = hover.current === s.i;
      c.beginPath();
      s.vals.forEach((v, i) => (i ? c.lineTo(i * dx, y(v)) : c.moveTo(0, y(v))));
      c.lineTo(w, h); c.lineTo(0, h); c.closePath();
      const col = s.col;
      c.globalAlpha = hot ? 0.38 : 0.16; c.fillStyle = col; c.fill(); c.globalAlpha = 1;
      c.beginPath();
      s.vals.forEach((v, i) => (i ? c.lineTo(i * dx, y(v)) : c.moveTo(0, y(v))));
      c.strokeStyle = col; c.lineWidth = hot ? 3 : 2; c.lineJoin = 'round';
      c.stroke();
      s.flags.forEach((f, i) => {
        if (!f) return;
        c.fillStyle = colours.alert; c.strokeStyle = colours.alert; c.lineWidth = 1;
        c.beginPath(); c.moveTo(i * dx, 0); c.lineTo(i * dx, h); c.stroke();
        c.beginPath(); c.arc(i * dx, y(s.vals[i]), 4, 0, Math.PI * 2); c.fill();
      });
    };
    const drawAll = () => strips.forEach(draw);

    readColours();
    strips.forEach(size);
    drawAll();

    const ro = new ResizeObserver(() => { strips.forEach(size); drawAll(); });
    strips.forEach((s) => ro.observe(s.cv));
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const retheme = () => { readColours(); drawAll(); };
    scheme.addEventListener('change', retheme);
    panel.current.__redraw = drawAll;

    let visible = true, last = 0, raf = 0;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(panel.current);
    if (!reduce) {
      const loop = (t) => {
        if (visible && !document.hidden && t - last > 70) {
          last = t;
          strips.forEach((s) => { tick(s); draw(s); });
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); scheme.removeEventListener('change', retheme); };
  }, [reduce]);

  const setHover = (i) => { hover.current = i; panel.current?.__redraw?.(); };

  return (
    <section className="tile mon" ref={panel} aria-label="Projects as live traces">
      <header>
        <strong>
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <i className="live" aria-hidden="true" />{all.length} projects running
        </strong>
        <span>Point at a line, click to open</span>
      </header>
      {projects.map((p, i) => (
        <Link
          key={p.slug}
          to={`/projects/${p.slug}`}
          className={`strip${p.trace.spike ? ' alarm' : ''}`}
          style={{ '--i': i, '--pc': colour(p.color) }}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(-1)}
          onFocus={() => setHover(i)}
          onBlur={() => setHover(-1)}
        >
          <div><b>{p.short}</b><small>{p.kind}</small></div>
          <canvas ref={(el) => { canvases.current[i] = el; }} aria-hidden="true" />
          <div className="ro">
            <b><CountUp text={p.metric.value} delay={600 + i * 90} enabled={p.metric.countUp !== false} /></b>
            <small>{p.metric.label}</small>
          </div>
        </Link>
      ))}
      <a href="#projects" className="mon-more">{all.length - projects.length} more below <span aria-hidden="true">↓</span></a>
      <i ref={alertProbe} className="probe-alert" />
      <i ref={accProbe} className="probe-acc" />
    </section>
  );
}
