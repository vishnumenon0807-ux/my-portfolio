import { useSyncExternalStore } from 'react';

// Small sounds for buttons and links, made with Web Audio, so there are no files to load.
// Pressing one makes a "ching", by mouse, touch or keyboard; hovering is silent.
// The choice to mute is remembered in this browser.
const ON_BY_DEFAULT = true; // false = silent until the visitor turns sound on
const VOLUME = 0.07;
const KEY = 'sound';
const TARGETS = 'button, .btn, .top a, .pcard';
const NOTES = [1568, 1760, 2093, 2349, 2637]; // G6 A6 C7 D7 E7: any order sounds fine together

const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let on = read() ? read() === 'on' : ON_BY_DEFAULT;
let ctx = null;
const subs = new Set();

export const useSound = () => useSyncExternalStore((fn) => { subs.add(fn); return () => subs.delete(fn); }, () => on, () => false);
export function setSound(next) {
  on = next;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private window */ }
  subs.forEach((fn) => fn());
  if (on) play(); // so the visitor hears what they turned on
}

// A coin-like ring: a short low note, then a higher one with bell overtones that fade out.
export function ching(ac, note, at = ac.currentTime) {
  const tone = (freq, start, length, level) => {
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level * VOLUME, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  };
  tone(note, at, 0.09, 0.7);
  tone(note * 1.5, at + 0.055, 0.42, 1);
  tone(note * 1.5 * 2.76, at + 0.055, 0.2, 0.22);
}

let last = 0, step = 0;
function play() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const now = performance.now();
  if (!on || !Audio || now - last < 70) return; // one press, one ring
  last = now;
  ctx ||= new Audio();
  step = (step + 2) % NOTES.length;
  const note = NOTES[step];
  // the browser starts sound asleep; the press that calls this is allowed to wake it
  if (ctx.state === 'running') ching(ctx, note);
  else ctx.resume().then(() => ching(ctx, note)).catch(() => {});
}

// Listens on the whole page, so new buttons get the sound without extra code.
export function startSounds() {
  const press = (e) => { if (e.target.closest?.(TARGETS)) play(); };
  document.addEventListener('click', press, true); // before React, so a button that removes itself still rings
  return () => document.removeEventListener('click', press, true);
}
