import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/motion.js';

const COMMON = ['password', 'password1', 'password123', '123456', '12345678', 'qwerty', 'iloveyou', 'admin', 'welcome', 'letmein'];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const b64 = (u) => btoa(String.fromCharCode(...u));

function strength(v) {
  const why = [];
  if (!v) return { why: ['empty'], score: 0 };
  const common = COMMON.includes(v.toLowerCase());
  if (common) why.push('a very common password');
  if (v.length < 10) why.push('shorter than 10 characters');
  if (!/[^A-Za-z]/.test(v)) why.push('letters only');
  const score = common ? 0 : (v.length >= 10) + (v.length >= 14) + /[0-9]/.test(v) + /[^A-Za-z0-9]/.test(v);
  return { why, score };
}

// Shows random base64 characters that settle into `text` from left to right.
function useScramble(text, reduce) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (reduce || !text) { setShown(text); return; }
    let raf = 0;
    const t0 = performance.now();
    const frame = (t) => {
      const p = Math.min(1, (t - t0) / 650), k = Math.floor(p * text.length);
      let out = text.slice(0, k);
      for (let i = k; i < text.length; i++) out += text[i] === '=' ? '=' : ALPHABET[Math.floor(Math.random() * 64)];
      setShown(out);
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [text, reduce]);
  return shown;
}

export default function VaultDemo() {
  const reduce = useReducedMotion();
  const [pw, setPw] = useState('password123');
  const [enc, setEnc] = useState({ iv: '', ct: '', error: '' });
  const run = useRef(0);

  useEffect(() => {
    const n = ++run.current;
    if (!pw) { setEnc({ iv: '', ct: '', error: '' }); return; }
    (async () => {
      try {
        const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(pw)));
        if (n === run.current) setEnc({ iv: b64(iv), ct: b64(ct), error: '' });
      } catch {
        if (n === run.current) setEnc({ iv: '', ct: '', error: 'This browser blocked Web Crypto here, so the demo cannot encrypt.' });
      }
    })();
  }, [pw]);

  const iv = useScramble(enc.iv, reduce);
  const ct = useScramble(enc.ct, reduce);
  const { why, score } = strength(pw);

  return (
    <>
      <h4>What the database sees</h4>
      <p className="sub">Type a password. It is encrypted with AES-256-GCM right here in your browser, with a fresh key and IV each time.</p>
      <label htmlFor="pw" style={{ fontSize: 14, fontWeight: 500 }}>Password</label>
      <input className="field" id="pw" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" spellCheck="false" />
      <div className="out" aria-live="polite">
        <div className="verdict">{why.length ? <span className="bad">Weak: {why.join(', ')}</span> : 'Strength looks fine'}</div>
        <div className="sbar" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? (score <= 1 ? 'weak' : 'ok') : undefined} />)}
        </div>
        <div style={{ marginTop: 8 }}>IV</div>
        <code>{iv}</code>
        <div style={{ marginTop: 6 }}>Ciphertext + tag</div>
        <code>{enc.error || ct}</code>
      </div>
      <p className="note">Nothing you type is sent or stored.</p>
    </>
  );
}
