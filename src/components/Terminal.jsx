import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { profile } from '../data/profile.js';
import { complete, run } from '../lib/terminal.js';
import './Terminal.css';

const PROMPT = 'vishnu@vit:~$';
const HELLO = [{ text: `Hi, I'm ${profile.firstName}. Type help, or pick one below.`, kind: 'dim' }];
const QUICK = ['help', 'projects', 'open wallet', 'skills', 'contact'];

// Anything on the site can open the terminal with openTerminal().
export const openTerminal = () => window.dispatchEvent(new Event('terminal:open'));

export default function Terminal() {
  const dialog = useRef(null);
  const input = useRef(null);
  const body = useRef(null);
  const past = useRef({ list: [], at: 0 });
  const [value, setValue] = useState('');
  const [log, setLog] = useState(HELLO);
  const navigate = useNavigate();

  useEffect(() => {
    const open = () => {
      if (!dialog.current.open) dialog.current.showModal();
      input.current.focus();
    };
    // The ` key opens it from anywhere, except while typing in a field.
    const key = (e) => {
      if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
      e.preventDefault();
      open();
    };
    window.addEventListener('terminal:open', open);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('terminal:open', open); window.removeEventListener('keydown', key); };
  }, []);

  useEffect(() => { body.current.scrollTop = body.current.scrollHeight; }, [log]);

  const close = () => dialog.current.close();
  const act = (a) => {
    if (!a) return;
    if (a.type === 'clear') setLog([]);
    if (a.type === 'close') close();
    if (a.type === 'open') window.open(a.href, '_blank', 'noopener');
    if (a.type === 'resume') {
      const link = document.createElement('a');
      link.href = import.meta.env.BASE_URL + profile.resume;
      link.download = '';
      link.click();
    }
    if (a.type === 'go') setTimeout(() => { close(); navigate(a.to); }, 350);
  };
  const submit = (text) => {
    const { lines, action } = run(text);
    if (text.trim()) past.current.list.push(text);
    past.current.at = past.current.list.length;
    setLog((l) => [...l, { text, kind: 'in' }, ...lines].slice(-200));
    setValue('');
    act(action);
  };
  const onKeyDown = (e) => {
    const h = past.current;
    if (e.key === 'Tab' && !e.shiftKey && value.trim()) { e.preventDefault(); setValue(complete(value)); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      h.at = Math.min(h.list.length, Math.max(0, h.at + (e.key === 'ArrowUp' ? -1 : 1)));
      setValue(h.list[h.at] || '');
    }
    if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLog([]); }
  };

  return (
    <dialog ref={dialog} className="term" aria-label="Terminal" onClick={(e) => { if (e.target === dialog.current) close(); }}>
      <div className="term-in">
        <header>
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <strong>vishnu@vit</strong>
          <button className="term-x" onClick={close} aria-label="Close terminal">Esc</button>
        </header>
        <div className="term-log" ref={body} role="log" aria-live="polite" onClick={() => { if (!String(window.getSelection())) input.current.focus(); }}>
          {log.map((l, i) => (
            <p key={i} className={l.kind}>
              {l.kind === 'in' && <span className="prompt">{PROMPT} </span>}
              {l.to ? <Link to={l.to} onClick={close}>{l.text}</Link>
                : l.href ? <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{l.text}</a>
                : l.text}
            </p>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); submit(value); }}>
          <label className="prompt" htmlFor="term-input">{PROMPT}</label>
          <input id="term-input" ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck="false" enterKeyHint="go" />
        </form>
        <div className="term-quick">{QUICK.map((q) => <button key={q} className="chip" onClick={() => submit(q)}>{q}</button>)}</div>
      </div>
    </dialog>
  );
}
