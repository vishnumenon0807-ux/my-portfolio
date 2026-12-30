import { Reveal } from './motion.jsx';
import './BuildNotes.css';

// The diagram: each step in order, with a pulse travelling between them.
export function Flow({ steps, column = false }) {
  return (
    <ol className={`flow${column ? ' column' : ''}`}>
      {steps.map(([name, detail], i) => (
        <li key={name} style={{ '--i': i, '--n': steps.length }}>
          <b>{name}</b>
          <span>{detail}</span>
        </li>
      ))}
    </ol>
  );
}

// "How I built it" on a project page. `showFlow` is off when the diagram is
// already shown in the demo's place at the top of the page.
export default function BuildNotes({ built, showFlow = true }) {
  return (
    <section className="notes" aria-labelledby="built">
      <h2 id="built">How I built it</h2>
      {showFlow && <Reveal className="tile"><Flow steps={built.flow} /></Reveal>}
      <div className="grid">
        <Reveal className="tile hard" data-tilt="3">
          <h3 className="z2">The hard part</h3>
          <p>{built.problem}</p>
          <h3 className="z2 ok">What I did</h3>
          <p>{built.fix}</p>
        </Reveal>
        <Reveal className="tile also" index={1} data-tilt="4">
          <h3 className="z2">Worth knowing</h3>
          <p>{built.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
