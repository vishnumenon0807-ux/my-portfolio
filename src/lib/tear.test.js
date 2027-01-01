import { expect, it } from 'vitest';
import { tearLine } from './tear.js';

it('the rip runs past both ends of the screen, only goes down, and stays near its start', () => {
  for (let k = 0; k < 50; k++) {
    const pts = tearLine(500, 900);
    expect(pts[0][1]).toBeLessThan(0);
    expect(pts.at(-1)[1]).toBeGreaterThan(900);
    pts.forEach(([x, y], i) => {
      expect(Math.abs(x - 500)).toBeLessThanOrEqual(30);
      if (i) expect(y).toBeGreaterThan(pts[i - 1][1]);
    });
  }
});
