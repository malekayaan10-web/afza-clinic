import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="container" style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <div>
        <h1 style={{ fontSize: 100, color: 'var(--blue-200)' }}>404</h1>
        <h2 style={{ marginBottom: 10 }}>Page not found</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Looks like you took a wrong turn. Let's get you back to care.</p>
        <Link to="/" className="btn btn-primary"><ArrowLeft size={17} /> Back to home</Link>
      </div>
    </main>
  );
}
