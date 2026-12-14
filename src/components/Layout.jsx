import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { profile } from '../data/profile.js';
import { PALETTE, colour } from './fun.jsx';
import './Layout.css';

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
      window.scrollTo(0, 0);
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

export default function Layout() {
  return (
    <>
      <ScrollManager />
      <ScrollProgress />
      <div className="top">
        <Link to="/" className="brand"><span>vm</span>{profile.name}</Link>
        <nav aria-label="Sections">
          {sections.map(([id, label], i) => (
            <Link key={id} to={{ pathname: '/', hash: `#${id}` }} style={{ '--c': colour(PALETTE[(i * 2 + 1) % PALETTE.length]) }}>{label}</Link>
          ))}
        </nav>
      </div>
      <Outlet />
    </>
  );
}
