import { education, profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { skillGroups } from '../data/skills.js';
import { certificateGroups, featuredCertificate } from '../data/certificates.js';

// The terminal's commands. run(input) returns { lines, action }:
//   lines   what to print: { text, kind?, to?, href? } (to = page on this site, href = outside link)
//   action  what the page should do: { type: 'go', to } | { type: 'open', href } | { type: 'clear' } | { type: 'close' }
// No React in here, so it can be tested on its own (terminal.test.js).

const out = (text, extra) => ({ text, ...extra });
const err = (text) => ({ lines: [out(text, { kind: 'err' })] });

export const COMMANDS = {
  help: 'list the commands',
  whoami: 'who I am',
  projects: 'list my projects',
  open: 'open a project, e.g. open wallet',
  github: 'open my GitHub, or a project\'s code, e.g. github modelgate',
  skills: 'what I work with',
  certs: 'my certificates',
  education: 'where I study',
  contact: 'how to reach me',
  resume: 'download my resume',
  goto: 'jump to projects, skills, certificates or contact',
  clear: 'clear the screen',
  exit: 'close the terminal',
};
const HIDDEN = ['ls', 'cd', 'cat', 'pwd', 'date', 'echo', 'sudo', 'rm'];
const SECTIONS = ['projects', 'skills', 'certificates', 'contact'];
const ALIAS = { '?': 'help', man: 'help', about: 'whoami', certificates: 'certs', email: 'contact', hire: 'contact', cv: 'resume', quit: 'exit', close: 'exit', cls: 'clear' };

// Finds a project from its slug, or any part of its name.
export function matchProject(q) {
  const s = q.toLowerCase().replace(/^~?\/?(projects\/)?/, '').replace(/\/$/, '').trim();
  if (!s) return null;
  const words = (p) => `${p.slug} ${p.short} ${p.title}`.toLowerCase();
  return projects.find((p) => p.slug === s) || projects.find((p) => p.short.toLowerCase().startsWith(s)) || projects.find((p) => words(p).includes(s)) || null;
}

const list = () => projects.map((p) => out(`${p.slug.padEnd(25)}${p.kind}`, { to: `/projects/${p.slug}` }));
const openProject = (q, verb) => {
  if (!q) return { lines: [out(`Which one? Try: ${verb} ${projects[0].slug}`), ...list()] };
  const p = matchProject(q);
  if (!p) return err(`No project matches "${q}". Type projects to see them all.`);
  return { lines: [out(`Opening ${p.title}...`, { kind: 'ok' })], action: { type: 'go', to: `/projects/${p.slug}` } };
};

export function run(input, { now = new Date() } = {}) {
  const raw = input.trim();
  if (!raw) return { lines: [] };
  const [first, ...rest] = raw.split(/\s+/);
  const name = ALIAS[first.toLowerCase()] || first.toLowerCase();
  const arg = rest.join(' ');

  switch (name) {
    case 'help':
      return { lines: [...Object.entries(COMMANDS).map(([c, d]) => out(`${c.padEnd(12)}${d}`)), out('Tab completes, the up arrow brings back the last command.', { kind: 'dim' })] };
    case 'whoami':
      return { lines: [out(profile.name, { kind: 'ok' }), out(profile.lede), out(`Looking for: ${profile.lookingFor}, summer 2027.`)] };
    case 'projects': case 'ls':
      return { lines: list() };
    case 'open': case 'cat':
      return openProject(arg, 'open');
    case 'cd': {
      const t = arg.replace(/^~?\/?/, '').replace(/\/$/, '');
      if (!t || t === '..') return { lines: [], action: { type: 'go', to: '/' } };
      if (SECTIONS.includes(t)) return { lines: [], action: { type: 'go', to: `/#${t}` } };
      return openProject(arg, 'open');
    }
    case 'github': {
      if (!arg) return { lines: [out(profile.github, { href: profile.github })], action: { type: 'open', href: profile.github } };
      const p = matchProject(arg);
      if (!p) return err(`No project matches "${arg}".`);
      return p.repo ? { lines: [out(p.repo, { href: p.repo })], action: { type: 'open', href: p.repo } } : err(`${p.title} has no public code yet.`);
    }
    case 'skills':
      return { lines: skillGroups.flatMap((g) => [out(g.name, { kind: 'ok' }), out(`  ${g.items.join(', ')}`)]) };
    case 'certs':
      return { lines: [out(`${featuredCertificate.title}, ${featuredCertificate.issuer}`, { href: featuredCertificate.links[0].href }), ...certificateGroups.flatMap((g) => g.items.map((c) => out(`${c.name}, ${g.issuer}`)))] };
    case 'education':
      return { lines: education.map((e) => out(`${e.school}: ${e.detail} (${e.meta})`)) };
    case 'contact':
      return { lines: [out(profile.email, { href: `mailto:${profile.email}` }), out(profile.linkedin, { href: profile.linkedin }), out(profile.github, { href: profile.github })] };
    case 'resume':
      return profile.resume ? { lines: [out('Downloading my resume...', { kind: 'ok' })], action: { type: 'resume' } } : err('The resume is not available here. Type contact to ask me for it.');
    case 'goto': {
      const s = SECTIONS.find((x) => arg && x.startsWith(arg.toLowerCase()));
      return s ? { lines: [], action: { type: 'go', to: `/#${s}` } } : err(`Go where? ${SECTIONS.join(', ')}`);
    }
    case 'clear': return { lines: [], action: { type: 'clear' } };
    case 'exit': return { lines: [], action: { type: 'close' } };
    case 'pwd': return { lines: [out('/home/vishnu/portfolio')] };
    case 'date': return { lines: [out(now.toString())] };
    case 'echo': return { lines: [out(arg)] };
    case 'sudo':
      return /hire|vishnu/i.test(arg) ? { lines: [out('Permission granted. Here is how to reach me:', { kind: 'ok' }), ...run('contact').lines] } : err('vishnu is not in the sudoers file. Try: sudo hire vishnu');
    case 'rm': return err('Nice try. My guardrail blocks writes.');
    default: {
      const near = Object.keys(COMMANDS).find((c) => c.startsWith(name.slice(0, 3)));
      return err(`${first}: command not found.${near ? ` Did you mean ${near}?` : ' Type help to see what works.'}`);
    }
  }
}

// Tab completion: finishes the command, or the project name after open, cat, cd and github.
export function complete(input) {
  const [cmd, ...rest] = input.trimStart().split(/\s+/);
  const pick = (options, start) => {
    const hits = options.filter((o) => o.startsWith(start.toLowerCase()));
    if (!hits.length) return null;
    let same = hits[0];
    hits.forEach((h) => { while (!h.startsWith(same)) same = same.slice(0, -1); });
    return { same, only: hits.length === 1 };
  };
  if (!rest.length) {
    const hit = cmd && pick([...Object.keys(COMMANDS), ...HIDDEN], cmd);
    return hit ? hit.same + (hit.only ? ' ' : '') : input;
  }
  const options = cmd === 'goto' ? SECTIONS : ['open', 'cat', 'cd', 'github'].includes(cmd) ? projects.map((p) => p.slug) : [];
  const hit = pick(options, rest.join(' '));
  return hit ? `${cmd} ${hit.same}` : input;
}
