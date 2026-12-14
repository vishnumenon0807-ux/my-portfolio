import { Link } from 'react-router-dom';
import { projects } from '../data/projects.js';
import { Reveal } from './motion.jsx';
import { Title, colour, useSpotlight } from './fun.jsx';
import './ProjectGrid.css';

function Card({ p }) {
  const spot = useSpotlight();
  return (
    <Link ref={spot} to={`/projects/${p.slug}`} className="tile pcard" style={{ '--c': colour(p.color) }}>
      <div className="ptop">
        <span className="path">~/projects/{p.slug}</span>
        <span className="kind">{p.kind}</span>
      </div>
      <div className="metric">
        <b className={p.trace.spike ? 'alarm' : undefined}>{p.metric.value}</b>
        <small>{p.metric.label}</small>
      </div>
      <h3>{p.title}</h3>
      <p>{p.summary}</p>
      <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      <span className="open">{p.demo ? 'open project + live demo' : 'open project'}<i aria-hidden="true">→</i></span>
    </Link>
  );
}

export default function ProjectGrid() {
  return (
    <section id="projects" className="band">
      <div className="wrap">
        <Title path="~/vishnu/projects" color="sky">Selected projects</Title>
        <div className="grid pgrid">
          {projects.map((p, i) => (
            <Reveal key={p.slug} className="pcard-wrap" delay={(i % 2) * 0.1} style={{ gridColumn: `span ${p.span}` }}>
              <Card p={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
