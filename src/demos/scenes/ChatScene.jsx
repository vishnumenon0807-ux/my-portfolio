import { useRef } from 'react';
import { useCanvas } from './story.jsx';

const LINES = ['hey!', 'lunch at 1?', 'pushed the fix', 'on my way', 'nice one', 'who is free?', 'see you there', 'lgtm'];

// The chat app as a picture: messages go through the pod to everyone else in the
// room. When the pod dies the links break, clients knock again and again, and the
// links come back one by one. `users` and `podUp` come from ChatDemo.
export default function ChatScene({ users, podUp, story }) {
  const now = useRef({});
  now.current = { users, podUp };
  const m = useRef({ fly: [], say: {}, next: 0.4, from: 0, line: 0, tries: [], up: 1, link: [1, 1, 1, 1], shards: [] });

  const cv = useCanvas((ctx, w, h, t, dt, css) => {
    const s = m.current, { users: us, podUp: up } = now.current;
    const c = css('--pink'), sky = css('--sky'), red = css('--alert'), ink = css('--ink'), mute = css('--mute'), rule = css('--rule2'), panel = css('--panel'), mint = css('--mint');
    const pod = [w / 2, h / 2];
    const at = us.map((_, i) => [i % 2 ? w - Math.max(46, w * 0.13) : Math.max(46, w * 0.13), i < 2 ? h * 0.24 : h * 0.76]);
    const online = us.map((u) => !u.bad);

    s.up += ((up ? 1 : 0) - s.up) * Math.min(1, dt * 7);
    us.forEach((u, i) => {
      s.link[i] += ((online[i] ? 1 : 0) - s.link[i]) * Math.min(1, dt * 6);
      if ((s.tries[i] || 0) !== (u.tries || 0)) { // a new attempt: send a knock towards the pod
        if (u.tries) s.fly.push({ a: i, b: 'pod', p: 0, knock: true, ok: !u.bad });
        s.tries[i] = u.tries || 0;
      }
    });
    if (!up && !s.broken) { s.broken = true; s.fly = []; s.say = {}; s.shards = Array.from({ length: 16 }, (_, i) => ({ a: (i / 16) * 6.28, v: 40 + Math.random() * 70, life: 1 })); }
    if (up) s.broken = false;

    // someone sends a message every second or so
    s.next -= dt;
    if (s.next <= 0 && up) {
      s.next = 1.15;
      const list = us.map((_, i) => i).filter((i) => online[i]);
      if (list.length > 1) {
        s.from = list[(list.indexOf(s.from) + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length];
        s.line = (s.line + 1) % LINES.length;
        s.say[s.from] = { text: LINES[s.line], life: 1.5, mine: true };
        s.fly.push({ a: s.from, b: 'pod', p: 0, text: LINES[s.line] });
      }
    }
    s.fly.forEach((f) => { f.p += dt * (f.knock ? 1.6 : 2); });
    s.fly.filter((f) => f.p >= 1).forEach((f) => {
      if (f.knock || !up) return;
      if (f.b === 'pod') us.forEach((_, i) => { if (i !== f.a && online[i]) s.fly.push({ a: 'pod', b: i, p: 0, text: f.text }); });
      else s.say[f.b] = { text: f.text, life: 1.1 };
    });
    s.fly = s.fly.filter((f) => f.p < 1);

    // links
    at.forEach((p, i) => {
      const k = s.link[i];
      ctx.lineWidth = 1.5; ctx.strokeStyle = k > 0.5 ? c : red; ctx.globalAlpha = 0.25 + 0.4 * k;
      ctx.setLineDash(k > 0.5 ? [] : [3, 7]); ctx.lineDashOffset = -t * 14;
      ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...pod); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
    // heartbeats
    if (s.up > 0.6) for (let i = 0; i < 2; i++) { const k = (t * 0.45 + i / 2) % 1; ctx.globalAlpha = (1 - k) * 0.35; ctx.strokeStyle = sky; ctx.beginPath(); ctx.arc(...pod, 26 + k * Math.min(w, h) * 0.42, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // messages and knocks
    s.fly.forEach((f) => {
      const a = f.a === 'pod' ? pod : at[f.a], b = f.b === 'pod' ? pod : at[f.b];
      const e = f.p * f.p * (3 - 2 * f.p);
      const reach = f.knock && !f.ok ? 0.72 : 1;
      const x = a[0] + (b[0] - a[0]) * e * reach, y = a[1] + (b[1] - a[1]) * e * reach;
      const col = f.knock ? (f.ok ? mint : red) : c;
      ctx.globalAlpha = f.knock && !f.ok ? 1 - Math.max(0, f.p - 0.6) * 2.4 : 1;
      ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, f.knock ? 4 : 4.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    });
    // pod: a hexagon that falls apart and comes back
    s.shards.forEach((d) => { d.life -= dt * 0.8; if (d.life > 0) { const r = 20 + (1 - d.life) * d.v; ctx.globalAlpha = d.life; ctx.fillStyle = red; ctx.fillRect(pod[0] + Math.cos(d.a) * r - 3, pod[1] + Math.sin(d.a) * r - 3, 6, 6); } });
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(...pod); ctx.scale(0.75 + 0.25 * s.up, 0.75 + 0.25 * s.up); ctx.rotate((1 - s.up) * Math.sin(t * 9) * 0.12);
    ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos((i * Math.PI) / 3) * 32, Math.sin((i * Math.PI) / 3) * 32); ctx.closePath();
    ctx.fillStyle = panel; ctx.fill(); ctx.strokeStyle = s.up > 0.5 ? sky : red; ctx.lineWidth = 2; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16 * s.up; ctx.stroke(); ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 13px "Geist Mono", monospace'; ctx.fillStyle = s.up > 0.5 ? ink : red; ctx.fillText(up ? 'pod' : 'down', ...pod);
    // people
    at.forEach((p, i) => {
      const col = online[i] ? c : red;
      ctx.fillStyle = panel; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(...p, 19, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = online[i] ? ink : mute; ctx.font = '700 14px "Geist Mono", monospace'; ctx.fillText(us[i].n[0].toUpperCase(), p[0], p[1] + 1);
      ctx.fillStyle = mute; ctx.font = '500 11px "Geist Mono", monospace'; ctx.fillText(us[i].n, p[0], p[1] + 31);
      const b = s.say[i];
      if (b && b.life > 0) {
        b.life -= dt;
        ctx.font = '500 12px Geist, sans-serif';
        const tw = ctx.measureText(b.text).width + 18, x = Math.min(w - tw / 2 - 2, Math.max(tw / 2 + 2, p[0])), y = p[1] - 36;
        ctx.globalAlpha = Math.min(1, b.life * 4); ctx.fillStyle = b.mine ? c : rule; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 12, tw, 24, 12); ctx.fill();
        ctx.fillStyle = b.mine ? '#1A0610' : ink; ctx.fillText(b.text, x, y + 1); ctx.globalAlpha = 1;
      }
    });
  }, story);

  return <canvas ref={cv} className="scene-cv chat-cv" aria-hidden="true" />;
}
