import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { profile } from '../data/profile.js';
import { useTiltAll } from '../hooks/motion.js';
import { setView, useView } from '../hooks/view.js';
import { FlatBackground, LagPrompt, SoundButton, ViewSwitch } from './ViewSwitch.jsx';
import { startSounds } from '../lib/sound.js';
import { startTears } from '../lib/tear.js';
import Terminal from './Terminal.jsx';
import './Layout.css';

// The 3D background loads on its own after the page shows. If it can't load, the site uses the 2D one.
const World = lazy(() => import('../world/World.jsx').catch(() => ({ default: UseFlat })));
function UseFlat() {
  useEffect(() => setView('2d', { save: false }), []);
  return null;
}

const sections = [
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['certificates', 'Certificates'],
  ['contact', 'Contact'],
];

// Scrolls to #section links (also when coming from another page) and to the top on page change.
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const go = () => document.getElementById(id)?.scrollIntoView();
      requestAnimationFrame(() => requestAnimationFrame(go));
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); // no smooth scroll on a new page
    }
  }, [pathname, hash, key]);
  return null;
}

function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let queued = false;
    const update = () => {
      queued = false;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return <div id="prog" ref={bar} aria-hidden="true" />;
}

// Scroll-linked nav: works out which section is on screen and moves a pill under its link.
function useActiveSection() {
  const { pathname } = useLocation();
  const [active, setActive] = useState('');
  useEffect(() => {
    if (pathname !== '/') { setActive(''); return undefined; }
    const els = sections.map(([id]) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));
    const top = () => { if (window.scrollY < window.innerHeight * 0.4) setActive(''); };
    window.addEventListener('scroll', top, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', top); };
  }, [pathname]);
  return active;
}

function Nav() {
  const active = useActiveSection();
  const nav = useRef(null);
  const [pill, setPill] = useState(null);
  useEffect(() => {
    const place = () => {
      const a = nav.current?.querySelector(`[data-id="${active}"]`);
      setPill(a ? { left: a.offsetLeft, width: a.offsetWidth } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);
  return (
    <nav aria-label="Sections" ref={nav}>
      <span className={`pill${pill ? ' on' : ''}`} style={pill ? { transform: `translateX(${pill.left}px)`, width: pill.width } : undefined} aria-hidden="true" />
      {sections.map(([id, label]) => (
        <Link key={id} data-id={id} to={{ pathname: '/', hash: `#${id}` }} aria-current={active === id ? 'location' : undefined}>{label}</Link>
      ))}
    </nav>
  );
}

export default function Layout() {
  useTiltAll();
  const view = useView();
  useEffect(() => startSounds(), []);
  useEffect(() => startTears(), []);
  return (
    <>
      {view === '2d' ? <FlatBackground /> : <Suspense fallback={null}><World /></Suspense>}
      <ScrollManager />
      <ScrollProgress />
      <div className="top">
        <Link to="/" className="brand"><span>vm</span>{profile.name}</Link>
        <div className="top-end"><Nav /><ViewSwitch /><SoundButton /></div>
      </div>
      <Outlet />
      <LagPrompt />
      <Terminal />
    </>
  );
}
