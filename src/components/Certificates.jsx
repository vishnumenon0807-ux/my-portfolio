import { certificateGroups, featuredCertificate as f } from '../data/certificates.js';
import { useInView, useReducedMotion } from '../hooks/motion.js';
import { Reveal } from './motion.jsx';
import { PALETTE, Title, colour } from './fun.jsx';
import './Certificates.css';

export default function Certificates() {
  const reduce = useReducedMotion();
  const [segRef, segSeen] = useInView();
  return (
    <section className="band" id="certificates" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Title path="~/vishnu/certificates" color="grape">Certificates</Title>
        <div className="grid cg">
          <Reveal className="tile feat">
            <div>
              <p className="issuer">{f.issuer}, completed {f.completed}</p>
              <h3>{f.title}</h3>
              <p>{f.blurb}</p>
            </div>
            <div className="inner">
              <div className={`segs${segSeen || reduce ? ' in' : ''}`} ref={segRef} aria-hidden="true">
                {f.courses.map((c, i) => <i key={c} style={{ background: colour(PALETTE[(i * 2 + 1) % PALETTE.length]) }} />)}
              </div>
              <ol className="courses">{f.courses.map((c) => <li key={c}>{c}</li>)}</ol>
            </div>
            <div className="row">
              {f.links.map((l, i) => (
                <a key={l.href} className={`btn${i ? ' ghost' : ''}`} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              ))}
            </div>
          </Reveal>
          {certificateGroups.map((g, i) => (
            <Reveal key={g.issuer + i} className="tile ctile" delay={(i % 2) * 0.08} style={{ gridColumn: `span ${g.span}`, '--c': colour(g.color) }}>
              <p className="issuer">{g.issuer}</p>
              <ul>
                {g.items.map((c) => <li key={c.name}>{c.name}{c.date && <span>{c.date}</span>}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
