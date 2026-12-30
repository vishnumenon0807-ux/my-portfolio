import { useRef, useState } from 'react';
import { Scene, useCanvas, useStory } from './story.jsx';

const pct = (n) => `${Math.round(n * 100)}%`;
const START = { weight: 0, live: 'v1', next: 'v2', bad: false, prod: 0.86, canary: null, gone: false, say: 'Version 1 answers every request.' };

export default function ModelgateScene() {
  const [s, set] = useState(START);
  const now = useRef(s);
  now.current = s;
  const sim = useRef({ dots: [], batch: 0, next: 0, flash: 0, hit: { p: 0, c: 0 } });

  // Canary steps are 10%, 25%, 50%, then full traffic, as in Modelgate's settings.
  const story = useStory(2, async (i, wait) => {
    const bad = i === 1;
    set({ ...START, bad });
    await wait(1800);
    set((x) => ({ ...x, weight: 0.1, canary: bad ? 0.63 : 0.88, say: 'Version 2 is released as a canary. It gets 10% of the traffic.' }));
    await wait(3400);
    if (bad) {
      set((x) => ({ ...x, say: 'The monitor compares them: 63% correct against 86%. That is worse.' }));
      await wait(2200);
      set((x) => ({ ...x, weight: 0, gone: true, say: 'Rolled back on its own. All traffic is on version 1 again.' }));
      await wait(3000);
      return;
    }
    for (const w of [0.25, 0.5]) {
      set((x) => ({ ...x, weight: w, say: `No check failed, so it moves up to ${pct(w)}.` }));
      await wait(2800);
    }
    set((x) => ({ ...x, weight: 1, live: 'v2', say: 'Version 2 is the new production version. Version 1 is kept, ready to come back.' }));
    await wait(3000);
  });

  const cv = useCanvas((ctx, w, h, t, dt, css) => {
    const m = sim.current, st = now.current;
    const c = css('--blue'), y = css('--sun'), red = css('--alert'), ink = css('--ink'), mute = css('--mute'), rule = css('--rule2'), panel = css('--panel');
    const X = { in: w * 0.02, batch: w * 0.27, route: w * 0.53, model: w * 0.86 };
    const mid = h * 0.5, top = h * 0.25, low = h * 0.76, bw = Math.min(110, w * 0.22);
    const canaryOn = st.weight > 0 && st.weight < 1;

    // requests arrive, fill a batch, and the batch goes on as one
    m.next -= dt;
    if (m.next <= 0) { m.next = 0.075 + Math.random() * 0.07; m.dots.push({ k: 'req', p: 0, y: (Math.random() - 0.5) * h * 0.5, v: 0.9 + Math.random() * 0.5 }); }
    m.dots.forEach((d) => { d.p += dt * d.v; });
    m.dots.forEach((d) => {
      if (d.p < 1 || d.done) return;
      d.done = true;
      if (d.k === 'req') {
        m.batch += 1;
        if (m.batch >= 8) { m.batch = 0; m.flash = 1; m.dots.push({ k: 'pack', p: 0, v: 1.7 }); }
      } else if (d.k === 'pack') {
        for (let i = 0; i < 8; i++) {
          const toCanary = canaryOn && Math.random() < st.weight;
          m.dots.push({ k: 'out', p: -i * 0.05, v: 1.35, c: toCanary, wrong: toCanary && st.bad && Math.random() < 0.37 });
        }
      } else m.hit[d.c ? 'c' : 'p'] = 1;
    });
    m.dots = m.dots.filter((d) => !d.done).slice(-160);
    m.flash = Math.max(0, m.flash - dt * 3);
    m.hit.p = Math.max(0, m.hit.p - dt * 4); m.hit.c = Math.max(0, m.hit.c - dt * 4);

    const path = (a, b, col, dash) => { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo((a[0] + b[0]) / 2, a[1], (a[0] + b[0]) / 2, b[1], ...b); ctx.stroke(); ctx.setLineDash([]); };
    path([X.batch + 22, mid], [X.route, mid], rule);
    path([X.route, mid], [X.model - bw / 2, top], rule);
    path([X.route, mid], [X.model - bw / 2, low], canaryOn ? y : rule, canaryOn ? null : [4, 5]);

    const dot = (x, yy, r, col, glow = 8) => { ctx.shadowColor = col; ctx.shadowBlur = glow; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, yy, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; };
    m.dots.forEach((d) => {
      if (d.p < 0) return;
      const e = d.p * d.p * (3 - 2 * d.p);
      if (d.k === 'req') dot(X.in + (X.batch - 24 - X.in) * d.p, mid + d.y * (1 - e), 2.6, c);
      if (d.k === 'pack') { ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 16; for (let i = 0; i < 8; i++) ctx.fillRect(X.batch + 22 + (X.route - X.batch - 34) * e + (i % 2) * 8, mid - 15 + Math.floor(i / 2) * 8, 6, 6); ctx.shadowBlur = 0; }
      if (d.k === 'out') dot(X.route + (X.model - bw / 2 - X.route) * d.p, mid + ((d.c ? low : top) - mid) * e, 2.8, d.wrong ? red : d.c ? y : c);
    });

    // batcher: eight slots that fill up
    const box = (x, yy, bw2, bh, col, a) => { ctx.fillStyle = panel; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.globalAlpha = a; ctx.beginPath(); ctx.roundRect(x - bw2 / 2, yy - bh / 2, bw2, bh, 8); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; };
    box(X.batch, mid, 44, 62, c, 1);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i < m.batch ? c : rule; ctx.globalAlpha = i < m.batch ? 1 : 0.6; ctx.fillRect(X.batch - 13 + (i % 2) * 14, mid - 25 + Math.floor(i / 2) * 13, 11, 10); }
    ctx.globalAlpha = 1;
    if (m.flash > 0) { ctx.strokeStyle = c; ctx.globalAlpha = m.flash; ctx.beginPath(); ctx.roundRect(X.batch - 22 - (1 - m.flash) * 12, mid - 31 - (1 - m.flash) * 12, 44 + (1 - m.flash) * 24, 62 + (1 - m.flash) * 24, 12); ctx.stroke(); ctx.globalAlpha = 1; }
    // router
    ctx.save(); ctx.translate(X.route, mid); ctx.rotate(Math.PI / 4 + t * 0.6); ctx.fillStyle = panel; ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
    // models
    const shake = st.gone ? Math.sin(t * 40) * Math.max(0, m.hit.c) * 3 : 0;
    box(X.model, top, bw, 48 + m.hit.p * 3, c, 1);
    const lowCol = st.gone ? red : canaryOn ? y : rule;
    box(X.model + shake, low, bw * (canaryOn ? 1 : 0.9), 48 + m.hit.c * 3, lowCol, st.gone || !canaryOn ? 0.55 : 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const text = (s1, x, yy, col, size, bold) => { ctx.fillStyle = col; ctx.font = `${bold ? 700 : 500} ${size}px "Geist Mono", monospace`; ctx.fillText(s1, x, yy); };
    const small = w < 420 ? 10 : 12;
    text(st.live, X.model, top - 8, ink, 16, true); text('production', X.model, top + 11, mute, small);
    const lowName = st.live === 'v2' ? 'v1' : 'v2';
    text(lowName, X.model + shake, low - 8, canaryOn ? ink : mute, 16, true);
    text(st.gone ? 'rolled back' : canaryOn ? 'canary' : st.live === 'v2' ? 'archived' : 'waiting', X.model + shake, low + 11, st.gone ? red : mute, small);
    text('requests', Math.max(X.in + 30, w * 0.08), h - 12, mute, small); text('batch', X.batch, h - 12, mute, small); text('router', X.route, h - 12, mute, small);
  }, story);

  const share = s.weight >= 1 ? 0 : s.weight;
  return (
    <Scene
      story={story} title="Release a new model" sub="Requests are grouped into batches, then a small share goes to the new version."
      status={s.say} tone={s.gone ? 'bad' : s.weight === 1 ? 'good' : ''} options={['Release a good version', 'Release a bad version']} label="Releases"
      note="Simulation. Real batches hold up to 64 requests; eight are drawn here."
    >
      <canvas ref={cv} className="scene-cv" aria-hidden="true" />
      <div className="split"><i style={{ width: pct(1 - share) }}>{s.live} {pct(1 - share)}</i><i className="can" style={{ width: pct(share) }}>{share ? pct(share) : ''}</i></div>
      <div className="acc">
        <div className="meter"><span>v1 correct</span><div className="tr"><i className="hot" style={{ width: pct(s.prod) }} /></div><b>{pct(s.prod)}</b></div>
        <div className="meter"><span>v2 correct</span><div className="tr"><i className={s.bad ? 'wrong' : 'sun'} style={{ width: s.canary ? pct(s.canary) : 0 }} /></div><b>{s.canary ? pct(s.canary) : 'none yet'}</b></div>
      </div>
    </Scene>
  );
}
