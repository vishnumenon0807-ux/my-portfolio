import { useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/motion.js';
import { Meter } from '../components/motion.jsx';

// A hand-written example of picking one pass at a time on three-address code.
// chg: lines the pass just changed. rm: lines the next pass will delete.
const steps = [
  { code: ['t1 = 4 * 2', 't2 = t1 + x', 't3 = 4 * 2', 'y = t2 + t3', 'z = y * 1'], chg: [], next: 'Constant folding' },
  { code: ['t1 = 8', 't2 = t1 + x', 't3 = 8', 'y = t2 + t3', 'z = y * 1'], chg: [0, 2], next: 'Constant propagation' },
  { code: ['t1 = 8', 't2 = 8 + x', 't3 = 8', 'y = t2 + 8', 'z = y * 1'], chg: [1, 3], next: 'Algebraic simplification' },
  { code: ['t1 = 8', 't2 = 8 + x', 't3 = 8', 'y = t2 + 8', 'z = y'], chg: [4], next: 'Dead code elimination', rm: [0, 2] },
  { code: ['t2 = 8 + x', 'y = t2 + 8', 'z = y'], chg: [], next: null },
];

export default function CompilerDemo() {
  const reduce = useReducedMotion();
  const [st, setSt] = useState(0);
  const [leaving, setLeaving] = useState([]);
  const busy = useRef(false);
  const s = steps[st];

  const next = () => {
    if (busy.current || !s.next) return;
    if (s.rm && !reduce) {
      busy.current = true;
      setLeaving(s.rm);
      setTimeout(() => { setLeaving([]); setSt((n) => n + 1); busy.current = false; }, 520);
    } else {
      setSt((n) => n + 1);
    }
  };

  return (
    <>
      <h4>One pass at a time</h4>
      <p className="sub">Instead of running all six passes in a fixed order, the selector looks at the code and picks the single most useful next one.</p>
      <div className="row">
        <button className="btn" onClick={next} disabled={!s.next}>Run next pass</button>
        <button className="chip" onClick={() => setSt(0)}>Reset</button>
      </div>
      <pre className="tac" aria-live="polite">
        {s.code.map((line, i) => (
          <span key={`${st}-${i}`} className={leaving.includes(i) ? 'gone' : s.chg.includes(i) ? 'chg' : undefined}>{line}</span>
        ))}
      </pre>
      <p style={{ margin: 0, fontSize: 15 }}>
        {s.next
          ? <>{s.code.length} instructions. Selector's pick: <b>{s.next}</b></>
          : <><b>3 instructions, down from 5.</b> No pass helps any more, so it stops.</>}
      </p>
      <Meter label="MLP selector" value="84.7%" pct={84.7} hot />
      <Meter label="Rule-based" value="58.3%" pct={58.3} />
      <p className="note">Worked example, written by hand. Bars are measured selection accuracy.</p>
    </>
  );
}
