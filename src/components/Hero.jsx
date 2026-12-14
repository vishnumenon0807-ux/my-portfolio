import { profile } from '../data/profile.js';
import TraceMonitor from './TraceMonitor.jsx';
import { Typed, colour, useScramble, useSpotlight } from './fun.jsx';
import './Hero.css';

// The name decodes from random glyphs, one character at a time.
function Name() {
  const first = useScramble(profile.firstName, { delay: 700, speed: 70 });
  const last = useScramble(profile.lastName, { delay: 1000, speed: 70 });
  return (
    <h1 className="name" aria-label={profile.name}>
      <span aria-hidden="true">{first}</span>
      <br />
      <span aria-hidden="true" className="last">{last}</span><i className="dot" aria-hidden="true" />
    </h1>
  );
}

export default function Hero() {
  const base = import.meta.env.BASE_URL;
  const spot = useSpotlight();
  return (
    <header className="hero band" ref={spot}>
      <div className="wrap grid">
        <div className="tile hname" style={{ '--c': colour('sky') }}>
          <p className="cmd"><span className="prompt">vishnu@vit:~$</span> <Typed text="whoami" delay={150} /></p>
          <Name />
          <p className="lede">{profile.lede}</p>
          <div className="ctas">
            <a className="btn" href="#projects">See projects</a>
            {profile.resume && <a className="btn ghost" href={`${base}${profile.resume}`} download>Download resume</a>}
            <a className="btn ghost" href="#contact">Get in touch</a>
          </div>
        </div>
        <div className="tile hlook" style={{ '--c': colour('mint') }}>
          <p className="cap"><i className="pulse" aria-hidden="true" />status: open</p>
          <p className="big">{profile.lookingFor}</p>
          <p className="small">Summer 2027 (May to July)</p>
        </div>
        <div className="tile hedu" style={{ '--c': colour('grape') }}>
          <p className="cap">education</p>
          <p className="big">{profile.studying}</p>
          <p className="small mono">{profile.studyYears}, {profile.location}</p>
        </div>
        <TraceMonitor />
      </div>
    </header>
  );
}
