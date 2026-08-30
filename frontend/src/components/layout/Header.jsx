import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import { useToast } from '../../context/toast';
import { logout } from '../../api/neurocare';
import './Header.css';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { success } = useToast();
  const [navOpen, setNavOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNavOpen(false);
    success('Logged out successfully. See you soon!');
    navigate('/login');
  };

  const closeNav = () => setNavOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" onClick={closeNav}>
          <svg className="logo-svg" viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="15" fill="url(#logoGrad)" opacity="0.12"/>
            <path d="M16 6C10.48 6 6 10.48 6 16s4.48 10 10 10 10-4.48 10-10S21.52 6 16 6z" fill="none" stroke="url(#logoGrad)" strokeWidth="1.5"/>
            <path d="M11 18c0-2.76 2.24-5 5-5s5 2.24 5 5" fill="none" stroke="url(#logoGrad)" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M13 14v-2c0-1.66 1.34-3 3-3s3 1.34 3 3v2" fill="none" stroke="url(#logoGrad)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="16" cy="10" r="1.5" fill="url(#logoGrad)"/>
            <path d="M12 21c1-1.5 2.5-2 4-2s3 .5 4 2" fill="none" stroke="url(#logoGrad)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="10.5" cy="16" r="0.8" fill="url(#logoGrad)" opacity="0.6"/>
            <circle cx="21.5" cy="16" r="0.8" fill="url(#logoGrad)" opacity="0.6"/>
            <path d="M16 6v2M16 24v2M6 16h2M24 16h2" stroke="url(#logoGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
            <defs>
              <linearGradient id="logoGrad" x1="6" y1="6" x2="26" y2="26">
                <stop stopColor="#5f8f8a"/>
                <stop offset="1" stopColor="#9b8ec4"/>
              </linearGradient>
            </defs>
          </svg>
          <span className="logo-text">NeuroCare</span>
        </Link>

        <button className="nav-toggle" onClick={() => setNavOpen(!navOpen)}>
          {navOpen ? '\u2715' : '\u2630'}
        </button>

        <nav className={`nav ${navOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={closeNav}>
            Home
          </Link>
          {user ? (
            <>
              <Link to="/checkin" className={`nav-link ${location.pathname === '/checkin' ? 'active' : ''}`} onClick={closeNav}>
                Check-In
              </Link>
              <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`} onClick={closeNav}>
                Dashboard
              </Link>
              <Link to="/wellness" className={`nav-link ${location.pathname === '/wellness' ? 'active' : ''}`} onClick={closeNav}>
                Wellness
              </Link>
              <span className="nav-user">{user.display_name || user.username}</span>
              <button className="nav-logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/wellness" className={`nav-link ${location.pathname === '/wellness' ? 'active' : ''}`} onClick={closeNav}>
                Wellness
              </Link>
              <Link to="/login" className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`} onClick={closeNav}>
                Sign In
              </Link>
              <Link to="/signup" className="nav-link nav-cta" onClick={closeNav}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
