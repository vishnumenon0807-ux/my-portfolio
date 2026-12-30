import { profile } from '../data/profile.js';
import { usePointerDepth, useScrollProgress } from '../hooks/motion.js';
import { useView } from '../hooks/view.js';
import TraceMonitor from './TraceMonitor.jsx';
import { Magnetic } from './motion.jsx';
import { Typed, useScramble } from './fun.jsx';
import { openTerminal } from './Terminal.jsx';
import './Hero.css';

// The name decodes from random glyphs, one character at a time.
function Name() {
  const first = useScramble(profile.firstName, { delay: 500, speed: 70 });
  const last = useScramble(profile.lastName, { delay: 800, speed: 70 });
  return (
    <h1 className="name" aria-label={profile.name}>
      <span aria-hidden="true">{first}</span>
      <br />
      <span aria-hidden="true" className="gtext last">{last}</span><i className="dot" aria-hidden="true" />
    </h1>
  );
}

export default function Hero() {
  const view = useView();
  const base = import.meta.env.BASE_URL;
  // --sp goes 0 to 1 as the hero scrolls away; Hero.css turns it into parallax and fade.
  const ref = useScrollProgress({ mode: 'leave' });
  // --px and --py follow the pointer; each layer moves by a different amount (3D parallax).
  const depth = usePointerDepth();
  return (
    <header className="hero band" ref={(el) => { ref.current = el; depth.current = el; }}>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="wrap grid">
        <div className="hname">
          <p className="cmd"><button type="button" className="term-open" onClick={openTerminal}><span className="prompt">vishnu@vit:~$</span> <Typed text="whoami" delay={150} /> <em>Try the terminal</em></button></p>
          <Name />
          <p className="lede">{profile.lede}</p>
          <div className="ctas">
            <Magnetic href="#projects" className="btn down">See projects <span className="arr" aria-hidden="true">↓</span></Magnetic>
            {profile.resume && <Magnetic href={`${base}${profile.resume}`} className="btn ghost" download strength={0.15}>Download resume</Magnetic>}
            <Magnetic href="#contact" className="btn ghost" strength={0.15}>Get in touch</Magnetic>
          </div>
          <p className="hint field-hint">{view === '2d' ? 'Scroll to look around' : 'Scroll to fly through'}, or press ` for the terminal</p>
        </div>
        <TraceMonitor />
        <div className="hfacts">
          <div className="fact">
            <p className="cap ok"><i className="pulse" aria-hidden="true" />Open to work</p>
            <p className="big">{profile.lookingFor}</p>
            <p className="small">Summer 2027 (May to July)</p>
          </div>
          <div className="fact">
            <p className="cap">Education</p>
            <p className="big">{profile.studying}</p>
            <p className="small mono">{profile.studyYears}, {profile.location}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
