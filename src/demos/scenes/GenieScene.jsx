import { useEffect, useRef, useState } from 'react';
import { Icon, Scene, useStory } from './story.jsx';

const PANEER = [
  { n: 'Kaju paneer', p: 260, no: 'Has cashew' },
  { n: 'Paneer tikka roll', p: 220 },
  { n: 'Shahi paneer', p: 280, no: 'Has cashew' },
];
const CASES = [
  { name: 'Nut allergy', ask: "Paneer for dinner. I'm allergic to nuts.", dishes: PANEER, yes: true },
  { name: 'Veg, under ₹250', ask: 'Veg lunch, under ₹250', dishes: [{ n: 'Chicken biryani', p: 240, no: 'Not veg' }, { n: 'Masala dosa', p: 120 }, { n: 'Veg thali', p: 310, no: 'Over ₹250' }], yes: true },
  { name: 'Say no at the bill', ask: "Paneer for dinner. I'm allergic to nuts.", dishes: PANEER, yes: false },
];
const STEPS = ['Placed', 'Preparing', 'On the way', 'Delivered'];

export default function GenieScene() {
  const blank = { chat: [], tool: '', dishes: 0, checked: 0, stage: -1, say: 'Waiting for an order.' };
  const [s, set] = useState(blank);
  const chat = useRef(null);
  const story = useStory(CASES.length, async (i, wait) => {
    const c = CASES[i], pick = c.dishes.find((d) => !d.no);
    const add = (more) => set((x) => ({ ...x, ...more, chat: more.msg ? [...x.chat, more.msg] : x.chat }));
    set(blank);
    await wait(500);
    add({ msg: ['me', c.ask], say: 'You ask in your own words.' });
    await wait(1100);
    add({ tool: 'search_restaurants', say: 'Gemini picks a tool. Code runs it.' });
    for (let k = 1; k <= c.dishes.length; k++) { await wait(320); add({ dishes: k }); }
    await wait(700);
    for (let k = 1; k <= c.dishes.length; k++) { add({ checked: k, say: 'Code removes what you should not get. The model has no say in this.' }); await wait(650); }
    add({ tool: 'preview_order', msg: ['genie', `${pick.n}, ₹${pick.p} plus fees. Shall I place it?`], say: 'The bill comes first. Nothing is ordered yet.' });
    await wait(1700);
    if (!c.yes) {
      add({ msg: ['me', 'No, leave it.'] });
      await wait(900);
      add({ tool: '', msg: ['genie', 'Okay. Nothing was ordered.'], say: 'No clear yes, so no order.' });
      await wait(1600);
      return;
    }
    add({ msg: ['me', 'Yes, order it.'] });
    await wait(800);
    add({ tool: 'place_order', stage: 0, say: 'A clear yes, so the order goes in.' });
    await wait(1200);
    add({ tool: 'track_order', stage: 1, say: 'The status updates live.' });
    await wait(1500);
    add({ stage: 2, say: 'On the way.' });
    await wait(2600);
    add({ tool: '', stage: 3, msg: ['genie', 'Delivered. Enjoy!'], say: 'Delivered.' });
    await wait(1400);
  });
  useEffect(() => { chat.current.scrollTop = chat.current.scrollHeight; }, [s.chat]);
  const c = CASES[story.i];

  return (
    <Scene
      story={story} title="Watch an order happen" sub="The model talks. Code decides what is allowed."
      status={s.say} tone={s.stage === 3 ? 'good' : ''} options={CASES.map((x) => x.name)} label="Orders"
      note="A replay with sample dishes. The live app talks to the real agent."
    >
      <div className="genie">
        <div className="phone">
          <div className="phone-chat" ref={chat}>
            {s.chat.map(([who, text], k) => <p key={k} className={who}>{text}</p>)}
          </div>
          <div className={`tool${s.tool ? ' on' : ''}`}>{s.tool ? <><i />{s.tool}</> : 'idle'}</div>
        </div>
        <ul className="dishes">
          {c.dishes.map((d, k) => (
            <li key={`${story.i}-${d.n}`} className={`${k < s.dishes ? 'in' : ''} ${k < s.checked ? (d.no ? 'no' : 'yes') : ''}`}>
              <span className="plate" style={{ '--h': `${8 + k * 14}deg` }} aria-hidden="true" />
              <b>{d.n}</b><small>₹{d.p}</small>
              <em>{k < s.checked ? d.no || 'Safe to order' : ''}</em>
            </li>
          ))}
        </ul>
      </div>
      <div className={`road${s.stage >= 0 ? ' on' : ''}`} aria-hidden="true">
        <Icon name="shop" />
        <div className="lane"><span className={`rider${s.stage === 2 ? ' go' : ''}`} style={{ left: s.stage >= 2 ? '100%' : '0%' }}><Icon name="scooter" /></span></div>
        <Icon name="home" />
      </div>
      <ol className="stages">{STEPS.map((x, k) => <li key={x} className={k <= s.stage ? 'yes' : ''}>{x}</li>)}</ol>
    </Scene>
  );
}
