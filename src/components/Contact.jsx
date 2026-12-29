import { useRef, useState } from 'react';
import { education, profile } from '../data/profile.js';
import { Magnetic, Reveal, Toast } from './motion.jsx';
import { Typed } from './fun.jsx';
import './Contact.css';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef(0);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setToast('Email copied');
    } catch {
      setToast('Copy blocked. Select the address instead.');
    }
    timer.current = setTimeout(() => { setCopied(false); setToast(''); }, 2200);
  };

  return (
    <footer className="band" id="contact" style={{ paddingTop: 0 }}>
      <div className="wrap grid endgrid">
        <Reveal className="tile edu" data-tilt="4">
          <h2 className="z2">Education</h2>
          {education.map((e, i) => (
            <div key={e.school} className="st" style={{ '--i': i }}>
              <b>{e.school}</b>
              {e.detail}
              <br />
              <span>{e.meta}</span>
            </div>
          ))}
        </Reveal>
        <Reveal className="tile contact" index={1} data-tilt="4">
          <p className="cmd"><span className="prompt">vishnu@vit:~$</span> <Typed text="./contact --open-to internships" /></p>
          <h2 className="z3">Let's <span className="gtext">talk</span></h2>
          <p>{profile.contactLine}</p>
          <div className="mail z1">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button className={`btn ghost copy${copied ? ' done' : ''}`} onClick={copy} aria-label="Copy email address">
              <span className="ic" aria-hidden="true" />{copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="links z2">
            <Magnetic className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span className="arr" aria-hidden="true">↗</span></Magnetic>
            <Magnetic className="btn ghost" href={profile.github} target="_blank" rel="noreferrer" strength={0.15}>GitHub <span className="arr" aria-hidden="true">↗</span></Magnetic>
          </div>
        </Reveal>
      </div>
      <p className="wrap foot">{profile.name}, {profile.location}</p>
      <Toast text={toast} />
    </footer>
  );
}
