import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('sep_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sep_theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <NavLink to={user ? '/dashboard' : '/'} className="brand">
          <span className="brand-mark">S</span>
          <span>Skill Exchange Platform</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          {!user ? (
            <>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Explore Skills
              </NavLink>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn btn-outline"
                style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                aria-label="Toggle color theme"
              >
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
              <NavLink to="/login" className="btn btn-primary">
                Log In / Join
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/partners"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Find Partners
              </NavLink>
              <NavLink
                to="/my-skills"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                My Skills
              </NavLink>
              <NavLink
                to="/messages"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Messages
              </NavLink>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn btn-outline"
                style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                aria-label="Toggle color theme"
              >
                {theme === 'light' ? 'Dark' : 'Light'}
              </button>
              <span className="badge badge-teal" title={user.email}>
                Hi, {user.name.split(' ')[0]}
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-danger-outline">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
