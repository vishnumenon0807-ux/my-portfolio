import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="band">
      <div className="wrap tile" style={{ maxWidth: 720 }}>
        <h1 style={{ fontSize: 'clamp(36px, 6vw, 72px)' }}>Page not found</h1>
        <p>That address doesn't match any page on this site.</p>
        <Link className="btn" to="/">Go to the home page</Link>
      </div>
    </main>
  );
}
