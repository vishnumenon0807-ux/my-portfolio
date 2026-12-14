import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/motion.js';
import { checkQuery, RESTRICTED_TABLES } from '../lib/guardrail.js';

const PRESETS = [
  ['Allowed', "SELECT name, city\nFROM customers\nWHERE city = 'Chennai'\nLIMIT 50;"],
  ['Hidden DELETE', 'WITH gone AS (\n  DELETE FROM orders WHERE total < 100\n  RETURNING id\n)\nSELECT * FROM gone LIMIT 10;'],
  ['Restricted table', 'SELECT email, password_hash\nFROM user_credentials\nLIMIT 5;'],
  ['No LIMIT', 'SELECT * FROM orders;'],
  ['Not a SELECT', 'DROP TABLE orders;'],
];

export default function GuardrailDemo() {
  const reduce = useReducedMotion();
  const [sql, setSql] = useState(PRESETS[1][1]);
  const [preset, setPreset] = useState(1);
  const typing = useRef(0);
  const reasons = checkQuery(sql);

  useEffect(() => () => { typing.current++; }, []);

  // Types the preset into the box so it reads like the model writing it.
  const pickPreset = (i) => {
    const text = PRESETS[i][1], id = ++typing.current;
    setPreset(i);
    if (reduce) { setSql(text); return; }
    const per = Math.max(1, Math.ceil(text.length / 34));
    let n = 0;
    const step = () => {
      if (id !== typing.current) return;
      n = Math.min(text.length, n + per);
      setSql(text.slice(0, n));
      if (n < text.length) requestAnimationFrame(step);
    };
    step();
  };

  const verdictKey = reasons ? reasons.join('|') || 'ok' : 'empty';

  return (
    <>
      <h4>Try to get a query past it</h4>
      <p className="sub">Pick an example or write your own. Restricted tables here: {RESTRICTED_TABLES.join(', ')}.</p>
      <div className="row">
        {PRESETS.map(([label], i) => (
          <button key={label} className="chip" aria-pressed={preset === i} onClick={() => pickPreset(i)}>{label}</button>
        ))}
      </div>
      <label htmlFor="sql" className="note" style={{ display: 'block', margin: '12px 0 4px' }}>Query the model wrote</label>
      <textarea
        className="field"
        id="sql"
        spellCheck="false"
        value={sql}
        onChange={(e) => { typing.current++; setPreset(-1); setSql(e.target.value); }}
      />
      {/* key makes the verdict animate only when the result changes */}
      <div className="out" aria-live="polite" key={verdictKey}>
        {reasons === null && 'Write a query to check it.'}
        {reasons && reasons.length > 0 && (
          <>
            <div className="verdict bad anim">Blocked</div>
            <ul style={{ margin: '6px 0 4px', paddingLeft: '1.2em' }}>
              {reasons.map((r, i) => <li key={r} className="anim" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>{r}</li>)}
            </ul>
            <span style={{ color: 'var(--mute)' }}>These reasons go back to the model, which gets up to 3 retries.</span>
          </>
        )}
        {reasons && reasons.length === 0 && (
          <>
            <div className="verdict anim">Allowed</div>
            <span style={{ color: 'var(--mute)' }}>Runs read-only with a 5-second timeout.</span>
          </>
        )}
      </div>
      <p className="note">A simplified JavaScript copy of the rules. The real guardrail parses the query with sqlglot.</p>
    </>
  );
}
