import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { skillGroups } from '../data/skills.js';
import { DRAWN, LOGOS } from './SkillIcon.jsx';

it('every skill has a logo or a drawing, and every logo file exists', () => {
  skillGroups.flatMap((g) => g.items).forEach((s) => expect(LOGOS[s] || DRAWN[s], s).toBeTruthy());
  Object.values(LOGOS).forEach((f) => expect(existsSync(new URL(`../assets/logos/${f}.svg`, import.meta.url)), f).toBe(true));
});
