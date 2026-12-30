import { describe, expect, it } from 'vitest';
import { projects } from '../data/projects.js';
import { skillGroups } from '../data/skills.js';
import { ART } from '../components/ProjectArt.jsx';
import { COMMANDS, complete, matchProject, run } from './terminal.js';

describe('terminal', () => {
  it('has an answer for every listed command', () => {
    Object.keys(COMMANDS).forEach((c) => {
      const r = run(c);
      expect(r.lines.length > 0 || r.action, c).toBeTruthy();
      expect(r.lines.some((l) => /command not found/.test(l.text)), c).toBe(false);
    });
  });
  it('opens projects by slug or part of a name', () => {
    expect(run('open passvault').action).toEqual({ type: 'go', to: '/projects/passvault' });
    expect(matchProject('wallet').slug).toBe('agent-wallet');
    expect(matchProject('Genie').slug).toBe('twiggy-genie');
    expect(run('cat ~/projects/modelgate/').action.to).toBe('/projects/modelgate');
    expect(run('open nothing-like-this').lines[0].kind).toBe('err');
  });
  it('opens the code of a project', () => {
    expect(run('github modelgate').action.href).toMatch(/github\.com\/.+\/Modelgate$/);
  });
  it('jumps to sections', () => {
    expect(run('goto cert').action.to).toBe('/#certificates');
    expect(run('cd ..').action.to).toBe('/');
  });
  it('suggests a command after a typo', () => {
    expect(run('proejcts').lines[0].text).toMatch(/Did you mean projects/);
    expect(run('xyz').lines[0].text).toMatch(/Type help/);
  });
  it('completes with Tab', () => {
    expect(complete('proj')).toBe('projects ');
    expect(complete('open pass')).toBe('open passvault');
    expect(complete('zzz')).toBe('zzz');
  });
});

describe('project data', () => {
  it('has a repo, build notes and known skills for every project', () => {
    const known = skillGroups.flatMap((g) => g.items);
    projects.forEach((p) => {
      expect(p.repo, p.slug).toMatch(/^https:\/\/github\.com\//);
      expect(p.built.flow.length, p.slug).toBeGreaterThan(3);
      p.skills.forEach((s) => expect(known, `${p.slug}: ${s}`).toContain(s));
    });
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });
  it('fills whole rows on the home grid', () => {
    let row = 0;
    projects.forEach((p) => { row += p.span; expect(row).toBeLessThanOrEqual(12); if (row === 12) row = 0; });
    expect(row).toBe(0);
  });
});

it('every project has a drawing for 2D mode', () => {
  projects.forEach((p) => expect(ART[p.slug], p.slug).toBeTruthy());
});
