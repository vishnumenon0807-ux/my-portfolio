import { expect, it } from 'vitest';
import { lagMeter } from './view.js';

const play = (ms, seconds, meter = lagMeter()) => {
  let lag = false;
  for (let t = 0; t < seconds * 1000; t += ms) lag = meter(ms) || lag;
  return lag;
};

it('reports lag at 12 frames a second but not at 60 or 30', () => {
  expect(play(1000 / 12, 8)).toBe(true);
  expect(play(1000 / 60, 8)).toBe(false);
  expect(play(1000 / 30, 8)).toBe(false);
});
it('ignores slow loading and a tab left in the background', () => {
  const m = lagMeter();
  expect(play(200, 2.4, m)).toBe(false);
  expect(m(60000)).toBe(false);
  expect(play(1000 / 60, 6, m)).toBe(false);
});
