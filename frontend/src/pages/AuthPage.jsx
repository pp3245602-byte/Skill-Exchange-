import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export default function AuthPage() {
  const { user, login } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'verify'
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('VERIFY-2026');

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  function handleSubmit(e) {
    e.preventDefault();
    if (mode === 'register') {
      setMode('verify');
      return;
    }
    login({
      name: name.trim() || 'Priya Sharma',
      email: email.trim() || 'priya@example.com',
      department: department.trim() || 'Computer Science',
      provider: 'email'
    });
    navigate('/dashboard');
  }

  function handleGoogle() {
    login({
      name: 'Alex Rivera',
      email: 'alex.learner@gmail.com',
      department: 'Product Design',
      provider: 'google'
    });
    navigate('/dashboard');
  }

  return (
    <main className="container section-pad" style={{ maxWidth: '480px' }}>
      <div className="card">
        <span className="badge badge-amber" style={{ alignSelf: 'flex-start' }}>
          Verified Member Access
        </span>
        <h2 style={{ margin: '4px 0' }}>
          {mode === 'login' && 'Welcome back, learner'}
          {mode === 'register' && 'Create Your Account'}
          {mode === 'verify' && 'Verify your email'}
        </h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Sign in to share your skills, match with partners, and track your learning journey.
        </p>

        {mode !== 'verify' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setMode('register')}
            >
              Sign Up
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department / Field</label>
                <input
                  className="input"
                  placeholder="e.g., Computer Science, Design"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </>
          )}

          {mode !== 'verify' ? (
            <>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </>
          ) : (
            <div className="form-group">
              <label className="form-label">Verification Code</label>
              <input
                className="input"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {mode === 'login' ? 'Log In' : mode === 'register' ? 'Sign Up & Verify' : 'Verify & Enter'}
          </button>
        </form>

        {mode !== 'verify' && (
          <>
            <div className="muted" style={{ textAlign: 'center', fontSize: '0.85rem' }}>
              or
            </div>
            <button type="button" className="btn btn-outline" onClick={handleGoogle}>
              Continue with Google
            </button>
          </>
        )}
      </div>
    </main>
  );
}
