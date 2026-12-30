import { useState } from 'react';
import { projects } from '../data/projects.js';
import { skillGroups } from '../data/skills.js';
import { Reveal } from './motion.jsx';
import { Title, colour } from './fun.jsx';
import SkillIcon from './SkillIcon.jsx';
import './Skills.css';

// Pick a project to light up its skills, or a skill to see which projects used it.
export default function Skills() {
  const [sel, setSel] = useState({ type: 'project', value: 0 });
  const activeSkills = sel.type === 'project' ? projects[sel.value].skills : [sel.value];
  const projectOn = (p, i) => (sel.type === 'project' ? i === sel.value : p.skills.includes(sel.value));

  let n = 0;
  return (
    <section className="band" id="skills" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Title path="~/vishnu/stack" color="mint" lead="What I work with, tied to where I used it.">Skills</Title>
        <div className="grid sk">
          <Reveal className="tile skintro" data-tilt="4">
            <p className="hint z2">Pick a project or a skill</p>
            <p>A project lights up the skills it used. A skill lights up the projects that used it.</p>
            <div className="plist z1" role="group" aria-label="Projects">
              {projects.map((p, i) => (
                <button key={p.slug} style={{ '--c': colour(p.color) }} aria-pressed={projectOn(p, i)} onClick={() => setSel({ type: 'project', value: i })}>{p.short}</button>
              ))}
            </div>
          </Reveal>
          <div className="groups">
            {skillGroups.map((g, gi) => (
              <Reveal key={g.name} className="tile grp" index={gi + 1} step={0.07} style={{ '--c': colour(g.color) }} data-tilt="7">
                <h3 className="z2">{g.name}</h3>
                <div className="tags z1">
                  {g.items.map((s) => {
                    const on = activeSkills.includes(s);
                    return (
                      <button
                        key={s}
                        className={on ? 'on' : 'dim'}
                        style={{ transitionDelay: `${n * 12}ms`, animationDelay: `${n++ * 12}ms` }}
                        aria-pressed={sel.type === 'skill' && sel.value === s}
                        onClick={() => setSel({ type: 'skill', value: s })}
                      >
                        <SkillIcon name={s} />{s}
                      </button>
                    );
                  })}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
