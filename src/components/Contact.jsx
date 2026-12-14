import { useState } from 'react';
import { education, profile } from '../data/profile.js';
import { Reveal } from './motion.jsx';
import { Typed, colour } from './fun.jsx';
import './Contact.css';

export default function Contact() {
  const [copied, setCopied] = useState('Copy email');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied('Copied');
    } catch {
      setCopied('Select the address to copy');
    }
    setTimeout(() => setCopied('Copy email'), 2000);
  };

  return (
    <footer className="band" id="contact" style={{ paddingTop: 0 }}>
      <div className="wrap grid endgrid">
        <Reveal className="tile edu" style={{ '--c': colour('grape') }}>
          <h2>Education</h2>
          {education.map((e) => (
            <div key={e.school}>
              <b>{e.school}</b>
              {e.detail}
              <br />
              <span>{e.meta}</span>
            </div>
          ))}
        </Reveal>
        <Reveal className="tile contact" delay={0.12} style={{ '--c': colour('sky') }}>
          <p className="cmd"><span className="prompt">vishnu@vit:~$</span> <Typed text="./contact --open-to internships" /></p>
          <h2>Let's talk</h2>
          <p>{profile.contactLine}</p>
          <div className="mail">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <button className="btn ghost" onClick={copy}>{copied}</button>
          </div>
          <div className="links">
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="btn ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </Reveal>
      </div>
      <p className="wrap foot">{profile.name}, {profile.location}</p>
    </footer>
  );
}
