import { useState } from 'react';
import { useInView, useReducedMotion, useSize } from '../hooks/motion.js';
import { Meter } from '../components/motion.jsx';

// BM25 finds s.135 for a CSR question, but the answer lives in Schedule VII,
// which only s.135 points to. Following one hop of references pulls it in.
export default function GraphDemo() {
  const reduce = useReducedMotion();
  const [box, { w: W, h: H }] = useSize();
  const [viewRef, seen] = useInView({ threshold: 0.35, rootMargin: '0px' });
  const [hop, setHop] = useState(true);
  const [run, setRun] = useState(0);
  const anim = seen && !reduce;

  const toggle = (v) => { setHop(v); setRun((r) => r + 1); };

  const nw = Math.min(180, W * 0.42), nh = 50, narrow = W < 440;
  const lx = 8, rx = W - nw - 8;
  const nodes = {
    s135: { x: lx, y: H * 0.22, t: 's.135', d: 'CSR duty', hit: true },
    s134: { x: lx, y: H * 0.66, t: 's.134(3)', d: narrow ? 'Board report' : "Board's report", hit: true },
    sch7: { x: rx, y: H * 0.08, t: 'Schedule VII', d: narrow ? 'Activities' : 'Activity list', gold: true },
    s198: { x: rx, y: H * 0.52, t: 's.198', d: 'Net profit' },
  };
  const edges = [['s135', 'sch7'], ['s135', 's198']];
  const goldId = 'gold-edge';

  return (
    <>
      <h4>"Which activities count towards a company's CSR spend?"</h4>
      <p className="sub">BM25 finds Section 135, but the list of activities sits in Schedule VII, which only Section 135 points to.</p>
      <div className="row" role="group" aria-label="Retrieval mode">
        <button className="chip" aria-pressed={!hop} onClick={() => toggle(false)}>BM25 only</button>
        <button className="chip" aria-pressed={hop} onClick={() => toggle(true)}>Follow one hop</button>
      </div>
      <div className="fig" ref={(el) => { box.current = el; viewRef.current = el; }}>
        {W > 0 && (
          <svg role="img" aria-label="Clauses retrieved by BM25 and the clauses their references point to">
            <g key={`${anim}-${run}`}>
              {edges.map(([a, b]) => {
                const A = nodes[a], N = nodes[b];
                const x1 = A.x + nw, y1 = A.y + nh / 2, x2 = N.x, y2 = N.y + nh / 2, mx = (x1 + x2) / 2;
                const gold = N.gold;
                const drawIn = hop && anim;
                return (
                  <path
                    key={b}
                    id={gold ? goldId : undefined}
                    d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
                    fill="none"
                    stroke={gold && hop ? "var(--c)" : "var(--mute)"}
                    strokeWidth={gold && hop ? 2.5 : 1.5}
                    strokeDasharray={hop ? undefined : '4 5'}
                    className={drawIn ? 'drawline' : undefined}
                    pathLength={drawIn ? 1 : undefined}
                    style={drawIn ? { animationDelay: `${gold ? 0.2 : 0.45}s` } : undefined}
                  />
                );
              })}
              {Object.entries(nodes).map(([id, n]) => {
                const shown = n.hit || hop;
                const lit = n.gold && hop;
                return (
                  <g key={id} className={!n.hit && anim && hop ? 'nodein' : undefined} style={{ animationDelay: `${n.gold ? 0.9 : 1.1}s` }} opacity={shown ? 1 : 0.35}>
                    <rect x={n.x} y={n.y} width={nw} height={nh} rx="4" fill="var(--card-solid)" stroke={lit ? 'var(--c)' : 'var(--ink)'} strokeWidth={lit ? 2.5 : 1.5} strokeDasharray={shown ? undefined : '4 4'} />
                    <text x={n.x + 10} y={n.y + 21} fontSize="14" fontWeight="600" fill={lit ? 'var(--c)' : 'var(--ink)'}>{n.t}</text>
                    <text x={n.x + 10} y={n.y + 39} fontSize="13" fill="var(--mute)">{n.d}</text>
                  </g>
                );
              })}
              <text x={lx} y={H - 6} fontSize="13" fill="var(--mute)">BM25 results</text>
              <text x={rx} y={H - 6} fontSize="13" fill="var(--mute)">{hop ? 'Pulled in by reference' : 'Not retrieved'}</text>
              {hop && !reduce && (
                <circle r="5" fill="var(--c)" stroke="var(--card-solid)" strokeWidth="2">
                  <animateMotion dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1">
                    <mpath href={`#${goldId}`} />
                  </animateMotion>
                </circle>
              )}
            </g>
          </svg>
        )}
      </div>
      <Meter label="Tuned BM25" value="78%" pct={78} />
      <Meter label="BM25 + one hop" value="92%" pct={92} hot />
      <p className="note">Bars: share of the 51 held-out questions with every needed section in the top 10.</p>
    </>
  );
}
