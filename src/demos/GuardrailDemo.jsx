import { useState } from 'react';
import { checkQuery, RESTRICTED_TABLES } from '../lib/guardrail.js';
import GuardScene from './scenes/GuardScene.jsx';
import { Scene, useStory } from './scenes/story.jsx';

const PRESETS = [
  ['Hidden DELETE', 'WITH gone AS (\n  DELETE FROM orders WHERE total < 100\n  RETURNING id\n)\nSELECT * FROM gone LIMIT 10;'],
  ['Allowed', "SELECT name, city\nFROM customers\nWHERE city = 'Chennai'\nLIMIT 50;"],
  ['Restricted table', 'SELECT email, password_hash\nFROM user_credentials\nLIMIT 5;'],
  ['No LIMIT', 'SELECT * FROM orders;'],
  ['Not a SELECT', 'DROP TABLE orders;'],
];
const OWN = -1; // the visitor is writing their own query

export default function GuardrailDemo() {
  const [sql, setSql] = useState(PRESETS[0][1]);
  const [phase, setPhase] = useState('type');
  const [run, setRun] = useState(0);
  const reasons = checkQuery(sql);

  const story = useStory(PRESETS.length, async (i, wait) => {
    setPhase('type');
    if (i === OWN) await wait(600);
    else {
      const text = PRESETS[i][1], per = Math.ceil(text.length / 30);
      for (let n = per; n < text.length; n += per) { setSql(text.slice(0, n)); await wait(28); }
      setSql(text);
      await wait(400);
    }
    setRun((r) => r + 1);
    setPhase('scan');
    await wait(2100);
    setPhase('done');
    await wait(3200);
  });

  // Clicking into the box stops the example that is being typed, so the texts don't mix.
  const takeOver = () => {
    if (story.i === OWN) return;
    setSql(PRESETS[story.i][1]);
    story.pick(OWN);
  };

  const blocked = reasons && reasons.length > 0;
  return (
    <Scene
      story={story} title="Try to get a query past it"
      sub={`The guard reads the query as a tree, so a hidden command has nowhere to hide. Restricted tables here: ${RESTRICTED_TABLES.join(', ')}.`}
      options={PRESETS.map(([label]) => label)} label="Example queries"
      note="A simplified JavaScript copy of the rules. The real guardrail parses the query with sqlglot."
    >
      <GuardScene sql={sql} reasons={reasons} phase={phase} run={run} />
      <div className="out guard-out" aria-live={story.picked ? 'polite' : 'off'}>
        {phase !== 'done' && <div className="verdict">{phase === 'scan' ? 'Checking' : 'The model is writing'}</div>}
        {phase === 'done' && reasons === null && 'Write a query to check it.'}
        {phase === 'done' && blocked && (
          <>
            <div className="verdict bad anim">Blocked</div>
            <ul>{reasons.map((r, i) => <li key={r} className="anim" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>{r}</li>)}</ul>
            <span>The reasons go back to the model, which gets up to 3 tries.</span>
          </>
        )}
        {phase === 'done' && reasons && !blocked && (
          <>
            <div className="verdict anim">Allowed</div>
            <span>Runs read-only with a 5-second timeout.</span>
          </>
        )}
      </div>
      <label htmlFor="sql" className="note" style={{ display: 'block', margin: '12px 0 4px' }}>Query the model wrote (edit it, or try your own)</label>
      <textarea className="field" id="sql" spellCheck="false" value={sql} onFocus={takeOver} onChange={(e) => { setSql(e.target.value); story.pick(OWN); }} />
    </Scene>
  );
}
