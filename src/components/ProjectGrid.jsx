import { Link } from 'react-router-dom';
import { projects } from '../data/projects.js';
import { Reveal } from './motion.jsx';
import { Title, colour, useSpotlight } from './fun.jsx';
import SkillIcon from './SkillIcon.jsx';
import './ProjectGrid.css';

function Card({ p, lead }) {
  const spot = useSpotlight();
  return (
    <Link ref={spot} to={`/projects/${p.slug}`} className={`tile pcard${lead ? ' lead' : ''}`} style={{ '--c': colour(p.color) }} data-tilt={lead ? 5 : 8}>
      <span className="glare" aria-hidden="true" />
      <div className="ptop z2">
        <span className="path">~/projects/{p.slug}</span>
        <span className="kind">{p.kind}</span>
      </div>
      <div className="metric z3">
        <b>{p.metric.value}</b>
        <small>{p.metric.label}</small>
      </div>
      <h3 className="z2">{p.title}</h3>
      <p className="z1">{p.summary}</p>
      <ul className="stack z1">{p.stack.map((s, i) => <li key={s} className="st" style={{ '--i': i }}><SkillIcon name={s} />{s}</li>)}</ul>
      <span className="open z2">{p.live ? 'Open project and live app' : p.demo ? 'Open project and demo' : 'Open project'}<i aria-hidden="true">→</i></span>
    </Link>
  );
}

export default function ProjectGrid() {
  return (
    <section id="projects" className="band">
      <div className="wrap">
        <Title path="~/vishnu/projects" color="sky" lead="Eleven things I built, each with one number that sums it up. Open any of them to see how it works and what went wrong on the way.">Selected projects</Title>
        <div className="grid pgrid">
          {projects.map((p, i) => (
            <Reveal key={p.slug} className="pcard-wrap" index={i} style={{ gridColumn: `span ${p.span}` }}>
              <Card p={p} lead={i === 0} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
