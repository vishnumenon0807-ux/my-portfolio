import { useEffect, useRef, useState } from 'react';
import ChatScene from './scenes/ChatScene.jsx';
import { Scene, useStory } from './scenes/story.jsx';

const PEOPLE = ['asha', 'ravi', 'meera', 'karthik'];
const fresh = () => PEOPLE.map((n) => ({ n, s: 'Connected', bad: false, tries: 0 }));
const POD_BACK = 2.4; // seconds until the new pod is ready
const NOW = 1; // case played when the visitor presses the button

// Simulates a pod restart: every client retries with exponential backoff
// (1 s, 2 s, 4 s plus jitter) until the new pod is up.
export default function ChatDemo() {
  const [users, setUsers] = useState(fresh);
  const [podUp, setPodUp] = useState(true);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState('');
  const logBox = useRef(null);
  useEffect(() => { logBox.current.scrollTop = logBox.current.scrollHeight; }, [log]);

  const story = useStory(1, async (i, wait) => {
    let up = true;
    const write = (at, m) => setLog((l) => `${l}[${at.toFixed(1)}s] ${m}\n`);
    const patch = (n, more) => setUsers((us) => us.map((u) => (u.n === n ? { ...u, ...more } : u)));
    setUsers(fresh()); setPodUp(true); setBusy(false);
    if (i !== NOW) { setLog('everyone is chatting\n'); await wait(6500); }

    up = false;
    setPodUp(false); setBusy(true); setLog('');
    write(0, 'pod killed, all sockets closed');
    const client = async (n) => {
      let at = 0;
      for (let k = 0; ; k++) {
        const gap = 2 ** k + Math.random() * 0.3;
        patch(n, { bad: true, s: `Retry in ${gap.toFixed(1)} s` });
        await wait(gap * 1000);
        at += gap;
        if (up) {
          patch(n, { bad: false, s: 'Rejoined', tries: k + 1 });
          write(at, `${n} reconnected on attempt ${k + 1}`);
          return;
        }
        patch(n, { tries: k + 1 });
        write(at, `${n} attempt ${k + 1} failed`);
      }
    };
    const pod = async () => { await wait(POD_BACK * 1000); up = true; setPodUp(true); write(POD_BACK, 'new pod ready'); };
    await Promise.all([...PEOPLE.map(client), pod()]);
    setBusy(false);
    setLog((l) => `${l}everyone is back\n`);
    await wait(3500);
  });

  const online = users.filter((u) => !u.bad).length;
  return (
    <Scene
      story={story} title="Restart the pod"
      sub="Messages go through the pod to everyone in the room. Kill it, and each client waits 1 s, then 2 s, then 4 s between attempts, with a little jitter."
      note="Simulation with sample usernames and messages."
    >
      <ChatScene users={users} podUp={podUp} story={story} />
      <div className="pod">
        <span>
          {podUp
            ? <><i className="hb" />Pod running, <b>{online} of {users.length}</b> online</>
            : <b className="bad">Pod restarting</b>}
        </span>
        <button className="btn" onClick={() => story.pick(NOW)} disabled={busy}>Restart the pod</button>
      </div>
      <ul className="users">
        {users.map((u) => (
          <li key={`${u.n}-${u.s === 'Rejoined'}`} className={u.s === 'Rejoined' ? 'rejoined' : undefined}>
            <b><i className={`dot${u.bad ? ' off' : ''}`} />{u.n}</b>
            <span className={u.bad ? 'bad' : undefined}>{u.s}</span>
          </li>
        ))}
      </ul>
      <pre className="log" ref={logBox} aria-live={story.picked ? 'polite' : 'off'}>{log}</pre>
    </Scene>
  );
}
