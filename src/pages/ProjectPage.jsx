import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { findProject, projects } from '../data/projects.js';
import { profile } from '../data/profile.js';
import { demos } from '../demos/index.js';
import { Reveal } from '../components/motion.jsx';
import { colour } from '../components/fun.jsx';
import BuildNotes, { Flow } from '../components/BuildNotes.jsx';
import ProjectArt from '../components/ProjectArt.jsx';
import { useView } from '../hooks/view.js';
import SkillIcon from '../components/SkillIcon.jsx';
import Contact from '../components/Contact.jsx';
import NotFound from './NotFound.jsx';
import './ProjectPage.css';

export default function ProjectPage() {
  const { slug } = useParams();
  const p = findProject(slug);
  const view = useView();

  useEffect(() => {
    if (p) document.title = `${p.title} | ${profile.name}`;
  }, [p]);

  if (!p) return <NotFound />;

  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const Demo = p.demo ? demos[p.demo] : null;

  return (
    <>
      <main className="band ppage" style={{ '--c': colour(p.color) }}>
        <div className="wrap">
          <Link to={{ pathname: '/', hash: '#projects' }} className="back">← cd ~/projects</Link>
          {/* open space where the 3D background shows this project's object (2D mode has a drawing) */}
          <div className="stage" aria-hidden="true">{view === '2d' && <ProjectArt slug={p.slug} key={p.slug} />}</div>
          <div className="grid phead">
            <div className="tile ptext" data-tilt="3" style={{ '--c': colour(p.color) }}>
              <p className="cap">{p.kind}</p>
              <h1 className="z2">{p.title}</h1>
              <div className={`pfig z3${p.trace.spike ? ' alarm' : ''}`}>
                <span>{p.metric.value}</span>
                <small>{p.metric.label}</small>
              </div>
              <ul className="stack">{p.stack.map((s) => <li key={s}><SkillIcon name={s} />{s}</li>)}</ul>
              <ul className="pts">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              <div className="row">
                {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Open the live app <span className="arr" aria-hidden="true">↗</span></a>}
                {p.repo && <a className={`btn${p.live ? ' ghost' : ''}`} href={p.repo} target="_blank" rel="noreferrer">Code on GitHub <span className="arr" aria-hidden="true">↗</span></a>}
              </div>
            </div>
            <div className="tile demo" key={p.slug} style={{ '--c': colour(p.color) }}>
              {Demo ? <Demo /> : (
                <>
                  <h2 className="flowhead">How it works</h2>
                  <Flow steps={p.built.flow} column />
                </>
              )}
            </div>
          </div>
          <BuildNotes built={p.built} showFlow={Boolean(Demo)} key={`${p.slug}-notes`} />
          <nav className="grid pnav" aria-label="More projects">
            <Reveal className="pn-wrap" style={{ gridColumn: 'span 6' }}>
              <Link to={`/projects/${prev.slug}`} className="tile pn" style={{ '--c': colour(prev.color) }} data-tilt="7">
                <span className="cap">Previous</span>
                <b className="z2">{prev.title}</b>
              </Link>
            </Reveal>
            <Reveal className="pn-wrap" delay={0.1} style={{ gridColumn: 'span 6' }}>
              <Link to={`/projects/${next.slug}`} className="tile pn next" style={{ '--c': colour(next.color) }} data-tilt="7">
                <span className="cap">Next</span>
                <b className="z2">{next.title}</b>
              </Link>
            </Reveal>
          </nav>
        </div>
      </main>
      <Contact />
    </>
  );
}
