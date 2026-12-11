import { Link } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export default function Footer() {
  const { user } = useApp();

  return (
    <footer className="footer">
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}
      >
        <div>
          <div className="brand" style={{ marginBottom: '4px' }}>
            <span className="brand-mark">S</span>
            <span>Skill Exchange Platform</span>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>
            Share what you know. Learn something new with hope.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.88rem' }}>
          <Link to="/" className="nav-link">
            Explore Skills
          </Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/partners" className="nav-link">
                Explore & Match
              </Link>
              <Link to="/my-skills" className="nav-link">
                Profile & Skills
              </Link>
              <Link to="/messages" className="nav-link">
                Messages
              </Link>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              Log In / Sign Up
            </Link>
          )}
        </div>

        <span className="muted" style={{ fontSize: '0.82rem' }}>
          © 2026 Skill Exchange Platform
        </span>
      </div>
    </footer>
  );
}
