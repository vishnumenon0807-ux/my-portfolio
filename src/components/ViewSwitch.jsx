import { useEffect, useState } from 'react';
import { hasChosen, setView, useView } from '../hooks/view.js';
import './ViewSwitch.css';

// The 3D | 2D switch in the header.
export function ViewSwitch() {
  const view = useView();
  return (
    <div className="vswitch" role="group" aria-label="Background">
      {['3d', '2d'].map((v) => (
        <button key={v} aria-pressed={view === v} onClick={() => setView(v)} title={v === '2d' ? 'Lighter version for slower laptops' : 'Full 3D background'}>{v.toUpperCase()}</button>
      ))}
    </div>
  );
}

// Offers 2D when World reports that the 3D is running slowly. Asks once, and never
// again after the visitor has picked either one.
export function LagPrompt() {
  const view = useView();
  const [lag, setLag] = useState(false);
  useEffect(() => {
    const on = () => { if (!hasChosen()) setLag(true); };
    window.addEventListener('view:lag', on);
    return () => window.removeEventListener('view:lag', on);
  }, []);
  const open = lag && view === '3d' && !hasChosen();
  return (
    <div role="status" className="lag-live">
      {open && (
        <div className="lag">
          <p><b>Is the page lagging?</b> The 3D background is running slowly on this device. The 2D version has the same content.</p>
          <div className="row">
            <button className="btn" onClick={() => setView('2d')}>Switch to 2D</button>
            <button className="btn ghost" onClick={() => setView('3d')}>Keep 3D</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Moving grid for 2D mode. One layer slides by exactly one square and repeats, so
// the browser never has to redraw it.
export const FlatBackground = () => <div className="flatbg" aria-hidden="true"><i /></div>;
