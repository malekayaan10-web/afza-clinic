import { Link } from 'react-router-dom';

export function LogoMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 28S6 21.7 6 14.8C6 10.2 8.2 8 11 8c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 2.8 0 5 2.2 5 6.8C26 21.7 16 28 16 28Z"
        stroke="white"
        strokeWidth="1.8"
        fill="white"
        fillOpacity="0.18"
      />
      <path
        d="M3 16.5h5.5l2.5-5.5 3.6 11 3.2-7.5 2.2 2h8"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="brand" aria-label="Afza Clinic home">
      <span className="brand-icon">
        <LogoMark />
      </span>
      <span>
        <span className="brand-name" style={light ? { color: '#fff' } : undefined}>
          Afza Clinic
        </span>
        <span className="brand-tag" style={light ? { color: '#93c5fd' } : undefined}>
          Care you can trust
        </span>
      </span>
    </Link>
  );
}
