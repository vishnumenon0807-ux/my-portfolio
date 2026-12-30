import { useEffect, useRef, useState } from 'react';
import { Scene, useStory } from './story.jsx';

const HEAD = ['customer', 'city', 'date', 'amount'];
const ROWS = [
  [['  Asha Rao ', 'Asha Rao'], ['Hyderabad', 'Hyderabad'], ['05/01/2026', '2026-01-05'], ['₹1,250', '1250']],
  [['Ravi  Kumar', 'Ravi Kumar'], ['Mumabi', 'Mumbai'], ['5 Jan 2026', '2026-01-05'], ['Rs 900', '900']],
  [['Meera Nair', 'Meera Nair'], ['Calcutta', 'Calcutta'], ['2026-01-06', '2026-01-06'], ['1,100.00', '1100']],
  [['Karthik S', 'Karthik S'], ['Chenai', 'Chennai'], ['6/1/2026', '2026-01-06'], ['640/-', '']],
  [['Asha Rao', 'Asha Rao'], ['Hyderabad', 'Hyderabad'], ['05/01/2026', '2026-01-05'], ['₹1,250', '1250']],
];
const OPS = [
  'Trim extra spaces.',
  'Merge misspelled cities.',
  'Write every date the same way.',
  'Turn amounts into plain numbers. "640/-" can\'t be read, so it goes to an issues file.',
];

export default function CleanerScene() {
  const blank = { col: -1, row: -1, done: {}, ask: false, wrong: false, drop: false, end: false, say: 'A messy file comes in.' };
  const [s, set] = useState(blank);
  const answer = useRef(null);
  useEffect(() => () => { answer.current = null; }, []);

  const story = useStory(1, async (_, wait) => {
    answer.current = null;
    set(blank);
    await wait(1500);
    for (let c = 0; c < HEAD.length; c++) {
      set((x) => ({ ...x, col: c, say: OPS[c] }));
      for (let r = 0; r < ROWS.length; r++) {
        set((x) => ({ ...x, row: r, done: { ...x.done, [`${r}-${c}`]: true } }));
        await wait(210);
      }
      if (c === 1) { // risky merge: wait for a person, or decide after a while
        set((x) => ({ ...x, row: 2, ask: true, say: 'The rest of the file mostly says "Calcuta", so the rule wants to copy that. It has to ask you first.' }));
        for (let k = 0; k < 60 && !answer.current; k++) await wait(100);
        const accept = answer.current === 'accept';
        set((x) => ({ ...x, ask: false, wrong: accept, say: accept ? 'Now a correct city is wrong. This is why a person checks.' : 'Rejected. Calcutta stays as it is.' }));
        await wait(1700);
      }
      await wait(350);
    }
    set((x) => ({ ...x, col: -1, row: -1, drop: true, say: 'Row 5 repeats row 1. It moves to the rejected file.' }));
    await wait(1500);
    set((x) => ({ ...x, end: true, say: x.wrong ? 'Clean, except for the city you let through.' : 'Clean. The steps are saved as a recipe for next month\'s file.' }));
    await wait(3200);
  });
  const reply = (a) => { answer.current = a; };

  return (
    <Scene
      story={story} title="Clean this file" sub="Each step is ordinary Python. Risky changes wait for a person."
      status={s.say} tone={s.wrong ? 'bad' : s.end ? 'good' : ''} options={['Clean it again']} label="File"
      note="Five sample rows. If you don't answer the question, the scene rejects it for you."
    >
      <div className={`sheet${s.end ? ' end' : ''}`}>
        <table>
          <thead><tr>{HEAD.map((h, c) => <th key={h} className={c === s.col ? 'on' : ''}>{h}</th>)}</tr></thead>
          <tbody>
            {ROWS.map((row, r) => (
              <tr key={r} className={s.drop && r === 4 ? 'drop' : ''}>
                {row.map(([messy, clean], c) => {
                  const done = s.done[`${r}-${c}`];
                  const oops = s.wrong && r === 2 && c === 1;
                  const dirty = messy !== clean;
                  const lost = done && !clean; // could not be converted
                  return (
                    <td key={c} className={`${done ? (dirty ? 'fixed' : 'ok') : dirty ? 'dirty' : ''}${s.col === c && s.row === r ? ' at' : ''}${oops ? ' oops' : ''}${lost ? ' lost' : ''}`}>
                      <span key={`${done}-${oops}`}>{oops ? 'Calcuta' : lost ? 'to issues' : done ? clean : messy}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {s.ask && (
          <div className="ask">
            <p>Change <b>Calcutta</b> to <b>Calcuta</b>?</p>
            <button className="chip" onClick={() => reply('reject')}>Reject</button>
            <button className="chip" onClick={() => reply('accept')}>Accept</button>
          </div>
        )}
      </div>
    </Scene>
  );
}
