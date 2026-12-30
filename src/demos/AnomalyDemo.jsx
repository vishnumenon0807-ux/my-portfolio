import { useState } from 'react';
import { useInView, useReducedMotion, useSize } from '../hooks/motion.js';

// Sample hour of CPU data with three flagged anomalies.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cpu = Array.from({ length: 61 }, (_, i) => 22 + 8 * Math.sin(i / 6) + rnd() * 9);
const anomalies = [
  { i: 14, v: 78, time: '14:14', proc: 'chrome.exe', what: 'CPU jumped to 55% with about 20 tabs open.', fix: 'Close or suspend tabs you are not using.' },
  { i: 33, v: 91, time: '14:33', proc: 'vmmem (Docker Desktop)', what: 'The Docker VM held 4.1 GB of RAM while idle.', fix: 'Lower the memory limit in Docker Desktop settings.' },
  { i: 49, v: 66, time: '14:49', proc: 'MsMpEng.exe', what: 'A Defender scan pushed disk use to 100% during a build.', fix: 'Schedule scans outside working hours.' },
];
anomalies.forEach((a) => { cpu[a.i] = a.v; });

export default function AnomalyDemo() {
  const reduce = useReducedMotion();
  const [box, { w: W, h: H }] = useSize();
  const [viewRef, seen] = useInView({ threshold: 0.35, rootMargin: '0px' });
  const [pick, setPick] = useState(0);
  const [swap, setSwap] = useState(0);
  const anim = seen && !reduce;

  const choose = (k) => { setPick(k); setSwap((s) => s + 1); };
  const a = anomalies[pick];

  const L = 40, R = 14, T = 14, B = 28;
  const x = (i) => L + (i * (W - L - R)) / 60;
  const y = (v) => T + ((100 - v) * (H - T - B)) / 100;
  const pts = cpu.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const ticks = W < 420 ? [0, 30, 60] : [0, 15, 30, 45, 60];

  return (
    <>
      <h4>How an advisory reads</h4>
      <p className="sub">CPU over one hour. Pick a flagged point to see the process behind it and the suggested fix.</p>
      <div className="fig" ref={(el) => { box.current = el; viewRef.current = el; }}>
        {W > 0 && (
          <svg role="img" aria-label="CPU usage line chart with three flagged anomalies">
            {[0, 50, 100].map((v) => (
              <g key={v}>
                <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--rule)" />
                <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="13" fill="var(--mute)">{v}%</text>
              </g>
            ))}
            {ticks.map((i) => (
              <text key={i} x={x(i)} y={H - 8} textAnchor={i === 60 ? 'end' : 'middle'} fontSize="13" fill="var(--mute)">
                {i === 60 ? '15:00' : `14:${String(i).padStart(2, '0')}`}
              </text>
            ))}
            {/* key changes once when the chart first scrolls into view, so the draw-in plays then */}
            <g key={anim ? 'in' : 'static'}>
              <polygon className={anim ? 'areain' : ''} points={`${x(0)},${y(0)} ${pts} ${x(60)},${y(0)}`} fill="var(--c)" opacity=".25" />
              <polyline className={anim ? 'drawline' : ''} pathLength="1" points={pts} fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
              {anomalies.map((an, k) => (
                <g
                  key={k}
                  className="an"
                  tabIndex={0}
                  role="button"
                  aria-label={`Anomaly at ${an.time}`}
                  aria-pressed={k === pick}
                  onClick={() => choose(k)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(k); } }}
                >
                  {k === pick && <circle className="ripple" cx={x(an.i)} cy={y(an.v)} r="8" fill="none" stroke="var(--alert)" strokeWidth="2" />}
                  <circle cx={x(an.i)} cy={y(an.v)} r="16" fill="transparent" />
                  <circle
                    className={anim ? 'popin' : ''}
                    style={{ animationDelay: `${1.1 + k * 0.3}s` }}
                    cx={x(an.i)} cy={y(an.v)} r={k === pick ? 8 : 6}
                    fill="var(--alert)" stroke="var(--card-solid)" strokeWidth="3"
                  />
                </g>
              ))}
            </g>
          </svg>
        )}
      </div>
      <div key={swap} className={`adv${swap && !reduce ? ' swap' : ''}`} aria-live="polite">
        <b>{a.time}, {a.proc}</b>
        {a.what}
        <br />
        <span>Suggested fix: {a.fix}</span>
      </div>
      <p className="note">Sample data, for illustration.</p>
    </>
  );
}

