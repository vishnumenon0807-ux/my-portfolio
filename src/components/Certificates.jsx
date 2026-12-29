import { certificateGroups, featuredCertificate as f } from '../data/certificates.js';
import { useInView, useReducedMotion } from '../hooks/motion.js';
import { Magnetic, Reveal } from './motion.jsx';
import { PALETTE, Title, colour } from './fun.jsx';
import './Certificates.css';

export default function Certificates() {
  const reduce = useReducedMotion();
  const [segRef, segSeen] = useInView();
  return (
    <section className="band" id="certificates" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Title path="~/vishnu/certificates" color="grape" lead="Courses I finished alongside my degree, each one with a link you can check.">Certificates</Title>
        <div className="grid cg">
          <Reveal className="tile feat" data-tilt="4">
            <div>
              <p className="issuer">{f.issuer}, completed {f.completed}</p>
              <h3 className="z2">{f.title}</h3>
              <p>{f.blurb}</p>
            </div>
            <div className="inner z1">
              <div className={`segs${segSeen || reduce ? ' in' : ''}`} ref={segRef} aria-hidden="true">
                {f.courses.map((c, i) => <i key={c} style={{ background: colour(PALETTE[(i * 2 + 1) % PALETTE.length]), color: colour(PALETTE[(i * 2 + 1) % PALETTE.length]) }} />)}
              </div>
              <ol className="courses">{f.courses.map((c, i) => <li key={c} className="st" style={{ '--i': i }}>{c}</li>)}</ol>
            </div>
            <div className="row">
              {f.links.map((l, i) => (
                <Magnetic key={l.href} className={`btn${i ? ' ghost' : ''}`} href={l.href} target="_blank" rel="noreferrer" strength={i ? 0.15 : 0.25}>{l.label}{i ? null : <span className="arr" aria-hidden="true">↗</span>}</Magnetic>
              ))}
            </div>
          </Reveal>
          {certificateGroups.map((g, i) => (
            <Reveal key={g.issuer + i} className="tile ctile" index={i + 1} style={{ gridColumn: `span ${g.span}`, '--c': colour(g.color) }} data-tilt="6">
              <p className="issuer z2">{g.issuer}</p>
              <ul className="z1">
                {g.items.map((c, j) => <li key={c.name} className="st" style={{ '--i': j }}>{c.name}{c.date && <span>{c.date}</span>}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
