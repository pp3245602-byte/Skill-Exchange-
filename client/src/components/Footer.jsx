import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="brand" style={{ marginBottom: '6px' }}>
            <span className="brand-mark">S</span>
            <span>Skill Exchange Platform</span>
          </div>
          <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
            Every skill shared gives someone the hope and confidence to learn something new.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.9rem' }}>
          <Link to="/" className="nav-link">
            Explore Skills
          </Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/partners" className="nav-link">
                Find Partners
              </Link>
              <Link to="/my-skills" className="nav-link">
                My Skills
              </Link>
              <Link to="/messages" className="nav-link">
                Messages
              </Link>
            </>
          ) : (
            <Link to="/login" className="nav-link">
              Log In / Join
            </Link>
          )}
        </div>

        <div className="muted" style={{ fontSize: '0.82rem' }}>
          © 2026 Skill Exchange Platform
        </div>
      </div>
    </footer>
  );
}
