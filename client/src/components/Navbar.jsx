import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, CalendarPlus, LayoutDashboard, LogOut } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import InstallButton from './InstallButton';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const doLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  const dashboardPath = user?.role === 'doctor' ? '/doctor' : '/patient';

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Logo />

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/#doctors" onClick={() => setOpen(false)}>Our Doctors</NavLink>
          <NavLink to="/#how-it-works" onClick={() => setOpen(false)}>How it works</NavLink>
          {user && <NavLink to={dashboardPath} onClick={() => setOpen(false)}>Dashboard</NavLink>}
        </nav>

        <div className="nav-actions">
          <InstallButton />
          {user ? (
            <>
              <NotificationBell />
              <Link to={dashboardPath} className="user-chip">
                <span className="avatar-chip">{user.name?.charAt(0).toUpperCase()}</span>
                <span className="name">{user.name?.split(' ')[0]}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={doLogout} title="Log out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <CalendarPlus size={16} /> Book appointment
              </Link>
            </>
          )}
          <button className="mobile-menu-btn" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}
