import { treeOf } from '../../lib/guardrail.js';
import { Icon } from './story.jsx';

// The query as a tree, which is how sqlglot sees it. A laser reads it from the
// top; a bad part turns red, and the query is sent back or on to the database.
export default function GuardScene({ sql, reasons, phase, run }) {
  const nodes = treeOf(sql);
  const depth = Math.max(0, ...nodes.map((n) => n.depth));
  const at = {};
  for (let d = 0; d <= depth; d++) {
    const row = nodes.filter((n) => n.depth === d);
    row.forEach((n, i) => {
      const parent = at[n.parent];
      const x = row.length === 1 && parent ? parent.x : ((i + 1) / (row.length + 1)) * 100;
      at[n.id] = { x, y: 34 + d * (depth > 1 ? 52 : 74) };
    });
  }
  const scanned = phase === 'scan' || phase === 'done';
  const bad = reasons && reasons.length > 0;
  const where = phase === 'done' ? (bad ? 'returned' : 'through') : phase === 'scan' ? 'scan' : 'model';
  const X = { model: 11, scan: 50, returned: 11, through: 89 }[where];
  return (
    <div className={`guard ${phase}${phase === 'done' ? (bad ? ' blocked' : ' passed') : ''}`} aria-hidden="true">
      <div className={`stop${where === 'model' || where === 'returned' ? ' here' : ''}`} style={{ left: '11%' }}><Icon name="bot" /><span>LLM</span></div>
      <div className={`stop${where === 'through' ? ' yes here' : ''}`} style={{ left: '89%' }}><Icon name="db" /><span>Postgres</span></div>
      <div className="tree" key={run}>
        <svg>
          {nodes.filter((n) => at[n.parent]).map((n) => (
            <line key={n.id} x1={`${at[n.parent].x}%`} y1={at[n.parent].y + 13} x2={`${at[n.id].x}%`} y2={at[n.id].y - 13} className={scanned && n.bad ? 'no' : ''} />
          ))}
        </svg>
        {nodes.map((n) => (
          <span key={n.id} className={`node${n.bad ? ' bad-node' : ''}`} style={{ left: `${at[n.id].x}%`, top: at[n.id].y, '--k': `${0.15 + n.depth * 0.42}s` }}>{n.label}</span>
        ))}
        {phase === 'scan' && <i className="laser" />}
      </div>
      <i className="gate" />
      {phase !== 'type' && phase !== 'scan' && <b key={`${run}-${where}`} className={`packet sql ${where}`} style={{ '--to': `${X}%` }}>{bad ? 'no' : 'ok'}</b>}
      {phase === 'done' && !bad && <div className="rows">{[0, 1, 2, 3].map((k) => <i key={k} style={{ '--k': k }} />)}</div>}
    </div>
  );
}
