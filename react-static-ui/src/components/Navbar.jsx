import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export default function Navbar() {
  const { user, logout, theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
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
              >
                {theme === 'light' ? 'Dark' : 'Light'}
              </button>
              <NavLink to="/login" className="btn btn-primary">
                Log In / Sign Up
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
                Explore & Match
              </NavLink>
              <NavLink
                to="/my-skills"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Profile & Skills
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
              >
                {theme === 'light' ? 'Dark' : 'Light'}
              </button>
              <span className="badge badge-teal">Hi, {user.name.split(' ')[0]}</span>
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
