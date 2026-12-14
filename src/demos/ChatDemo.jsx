import { useEffect, useRef, useState } from 'react';

const PEOPLE = ['asha', 'ravi', 'meera', 'karthik'];
const fresh = () => PEOPLE.map((n) => ({ n, s: 'Connected', bad: false, flash: 0 }));

// Simulates a pod restart: every client retries with exponential backoff
// (1 s, 2 s, 4 s plus jitter) until the new pod is up.
export default function ChatDemo() {
  const [users, setUsers] = useState(fresh);
  const [podUp, setPodUp] = useState(true);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState('Press "Restart the pod" to watch the clients come back.\n');
  const timers = useRef([]);
  const state = useRef({ podUp: true, users: fresh(), t0: 0 });
  const logBox = useRef(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (logBox.current) logBox.current.scrollTop = logBox.current.scrollHeight; }, [log]);

  const write = (m) => setLog((l) => `${l}[${((performance.now() - state.current.t0) / 1000).toFixed(1)}s] ${m}\n`);
  const sync = () => setUsers(state.current.users.map((u) => ({ ...u })));
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const attempt = (u, k, wait) => later(() => {
    if (state.current.podUp) {
      Object.assign(u, { s: 'Rejoined', bad: false, flash: u.flash + 1 });
      write(`${u.n} reconnected on attempt ${k + 1}`);
      sync();
      if (state.current.users.every((x) => !x.bad)) { setRunning(false); write('everyone is back'); }
      return;
    }
    const next = 2 ** (k + 1) * 1000 + Math.random() * 300;
    u.s = `Retry in ${(next / 1000).toFixed(1)} s`;
    write(`${u.n} attempt ${k + 1} failed`);
    sync();
    attempt(u, k + 1, next);
  }, wait);

  const restart = () => {
    if (running) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    state.current = { podUp: false, users: fresh(), t0: performance.now() };
    setRunning(true);
    setPodUp(false);
    setLog('');
    write('pod killed, all sockets closed');
    state.current.users.forEach((u) => {
      const wait = 1000 + Math.random() * 300;
      Object.assign(u, { bad: true, s: `Retry in ${(wait / 1000).toFixed(1)} s` });
      attempt(u, 0, wait);
    });
    sync();
    later(() => { state.current.podUp = true; setPodUp(true); write('new pod ready'); }, 2400);
  };

  const online = users.filter((u) => !u.bad).length;
  return (
    <>
      <h4>Restart the pod</h4>
      <p className="sub">Each client waits 1 s, then 2 s, then 4 s between attempts, with a little jitter so they don't all hit the server at once.</p>
      <div className="pod">
        <span>
          {podUp
            ? <><i className="hb" />Pod running, <b>{online} of {users.length}</b> online</>
            : <b className="bad">Pod restarting</b>}
        </span>
        <button className="btn" onClick={restart} disabled={running}>Restart the pod</button>
      </div>
      <ul className="users">
        {users.map((u) => (
          <li key={`${u.n}-${u.flash}`} className={u.flash ? 'back' : undefined}>
            <b><i className={`dot${u.bad ? ' off' : ''}`} />{u.n}</b>
            <span className={u.bad ? 'bad' : undefined}>{u.s}</span>
          </li>
        ))}
      </ul>
      <pre className="log" ref={logBox} aria-live="polite">{log}</pre>
      <p className="note">Simulation with sample usernames.</p>
    </>
  );
}
