import './tear.css';

// Torn paper page change. When a link to a project is pressed, the page on screen is
// copied onto two halves of a sheet. React then shows the new page underneath, and the
// halves rip apart from the top and fall away. Only transforms are animated.
const TIME = 1050;
const PROJECT = /\/projects\/[^/]+\/?$/;

// A jagged line from top to bottom: wanders slowly, with small rough teeth.
// Returns points [x, y]; `rand` can be swapped in tests.
export function tearLine(x, height, rand = Math.random) {
  const pts = [[x, -60]];
  let drift = 0;
  for (let y = 0; y < height + 60; y += 7 + rand() * 11) {
    drift = Math.max(-26, Math.min(26, drift + (rand() - 0.5) * 13));
    pts.push([x + drift + (rand() - 0.5) * 8, y]);
  }
  pts.push([x + drift, height + 60]);
  return pts;
}

const polygon = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
// Everything on one side of the line. side: -1 left, 1 right.
const half = (line, side, width) => {
  const out = side < 0 ? -60 : width + 60;
  return polygon([...line, [out, line[line.length - 1][1]], [out, line[0][1]]]);
};

// Copies an element as it looks now. Parts that are off screen become empty boxes of
// the same size, so a long page stays quick to copy.
function copy(el, vh) {
  const r = el.getBoundingClientRect();
  const fixed = el.matches('.top'); // the header stays in place, above the sheet
  if (fixed || (r.height > 40 && (r.bottom < -80 || r.top > vh + 80))) {
    const gap = el.cloneNode(false);
    gap.style.height = `${el.offsetHeight}px`;
    gap.style.visibility = 'hidden';
    return gap;
  }
  const twin = el.cloneNode(false);
  if (el instanceof HTMLCanvasElement) {
    if (el.width && el.height) twin.getContext('2d').drawImage(el, 0, 0);
    return twin;
  }
  if (el instanceof SVGElement) return el.cloneNode(true);
  const cs = getComputedStyle(el);
  if (cs.animationName !== 'none') { twin.style.transform = cs.transform; twin.style.opacity = cs.opacity; }
  if (el instanceof HTMLTextAreaElement) { twin.value = el.value; return twin; }
  el.childNodes.forEach((n) => twin.append(n.nodeType === 1 ? copy(n, vh) : n.cloneNode(false)));
  return twin;
}

const div = (cls, parent) => { const d = document.createElement('div'); d.className = cls; parent?.append(d); return d; };

let remove = null; // clears a tear that is still running

export function tearPage(clickX = window.innerWidth / 2) {
  const root = document.getElementById('root');
  if (!root || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  remove?.();
  const w = window.innerWidth, h = window.innerHeight;
  const x = Math.min(w * 0.66, Math.max(w * 0.34, clickX));
  const line = tearLine(x, h);

  // what is behind the page: a fresh 3D frame, or the flat grid
  window.dispatchEvent(new Event('world:frame'));
  const world = document.querySelector('canvas.world.on');
  const flow = [...root.children].filter((el) => !['fixed', 'absolute'].includes(getComputedStyle(el).position));

  const sheet = div('tear');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.inert = true;
  const halves = [-1, 1].map((side) => {
    const piece = div('tear-half', sheet);
    piece.style.transformOrigin = `${x}px 100%`;
    // the bare paper under the print shows more on one side, like a real rip
    const bare = side < 0 ? 15 : 5;
    const rough = line.map(([px, py], i) => [px - side * (bare + ((i * 7) % 5)), py]);
    const rim = div('tear-rim', piece);
    div('tear-shade', rim).style.clipPath = half(rough.map(([px, py]) => [px - side * 12, py + 8]), side, w);
    div('tear-edge', rim).style.clipPath = half(rough, side, w);
    const print = div('tear-print', piece);
    print.style.clipPath = half(line, side, w);
    if (world) {
      const c = document.createElement('canvas');
      c.width = world.width; c.height = world.height;
      c.getContext('2d').drawImage(world, 0, 0);
      print.append(c);
    } else if (document.querySelector('.flatbg')) print.append(document.querySelector('.flatbg').cloneNode(true));
    const page = div('tear-page', print);
    page.style.width = `${document.documentElement.clientWidth}px`;
    page.style.top = `${root.getBoundingClientRect().top}px`;
    flow.forEach((el) => page.append(copy(el, h)));
    return piece;
  });
  document.body.append(sheet);

  const clear = () => { sheet.remove(); clearTimeout(timer); if (remove === clear) remove = null; };
  const timer = setTimeout(clear, TIME + 1500); // in case the browser never runs the animation
  remove = clear;

  // two frames later the new page is drawn underneath, so the rip starts smoothly
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (remove !== clear) return;
    const runs = halves.map((el, i) => {
      const s = i ? 1 : -1;
      // the bare edge shows up from top to bottom, as the rip gets there
      el.firstChild.animate([{ clipPath: 'inset(-60px 0 100% 0)' }, { clipPath: 'inset(-60px 0 -60px 0)' }], { duration: TIME * 0.3, easing: 'ease-in', fill: 'both' });
      return el.animate([
        { transform: 'none', easing: 'cubic-bezier(.5, 0, .6, 1)' },
        { transform: `rotate(${s * 1.2}deg)`, offset: 0.16, easing: 'cubic-bezier(.3, 0, .5, 1)' },
        { transform: `translate(${s * 1.5}vw, 0) rotate(${s * 6}deg)`, offset: 0.48, easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { transform: `translate(${s * 88}vw, 24vh) rotate(${s * 19}deg)` },
      ], { duration: TIME, fill: 'forwards' }).finished;
    });
    Promise.all(runs).then(clear, clear);
  }));
}

// Runs before React handles the click, while the old page is still there to copy.
export function startTears() {
  const press = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    if (a.origin !== window.location.origin && a.protocol !== 'about:') return;
    if (!PROJECT.test(a.pathname) || a.pathname === window.location.pathname) return;
    tearPage(e.clientX || undefined); // a keyboard press has no position: rip down the middle
  };
  document.addEventListener('click', press, true);
  return () => { document.removeEventListener('click', press, true); remove?.(); };
}
