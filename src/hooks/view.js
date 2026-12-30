import { useSyncExternalStore } from 'react';

// Which background the site uses: '3d' (three.js) or '2d' (plain CSS, for slower laptops).
// In 2D the 3D code is never downloaded, and tilt, parallax and blur are off.
// The visitor's choice is remembered in this browser.
const KEY = 'view';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

const subs = new Set();
let view = read() === '2d' ? '2d' : '3d';
const mark = () => { if (typeof document !== 'undefined') document.documentElement.classList.toggle('flat', view === '2d'); };
mark();

export const getView = () => view;
export const hasChosen = () => read() !== null;

// save: false is for when the site falls back by itself, so 3D is tried again next time.
export function setView(next, { save = true } = {}) {
  view = next === '2d' ? '2d' : '3d';
  if (save) { try { localStorage.setItem(KEY, view); } catch { /* private window: lasts until reload */ } }
  mark();
  subs.forEach((fn) => fn());
}

const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export const useView = () => useSyncExternalStore(subscribe, getView, () => '3d');

// Counts frames and says when the 3D is lagging: under `min` frames a second in
// two checks in a row. The first seconds are skipped, because loading is always slow.
export function lagMeter({ min = 24, warmup = 2500, span = 2000 } = {}) {
  let skip = warmup, time = 0, frames = 0, slow = 0;
  return (ms) => {
    if (ms > 1000) { time = 0; frames = 0; return false; } // the tab was in the background
    if (skip > 0) { skip -= ms; return false; }
    time += ms; frames += 1;
    if (time < span) return false;
    slow = (frames * 1000) / time < min ? slow + 1 : 0;
    time = 0; frames = 0;
    return slow >= 2;
  };
}
