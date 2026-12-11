import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../AuthContext';

export default function AuthPage() {
  const { user, login, register, verifyEmail, googleDemoLogin } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'verify'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [googleConfigured, setGoogleConfigured] = useState(false);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    apiFetch('/api/auth/google/status')
      .then((d) => setGoogleConfigured(Boolean(d.configured)))
      .catch(() => setGoogleConfigured(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        navigate('/dashboard');
      } else if (mode === 'register') {
        const data = await register(name, email, password);
        setInfo(
          'Account created! Verify your email below to activate your session and start learning.'
        );
        if (data.devVerificationToken) {
          setVerifyToken(data.devVerificationToken);
        }
        setMode('verify');
      } else if (mode === 'verify') {
        await verifyEmail(verifyToken);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
      if (err.data?.requiresVerification) {
        if (err.data.devVerificationToken) {
          setVerifyToken(err.data.devVerificationToken);
        }
        setMode('verify');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    if (googleConfigured) {
      window.location.href = '/api/auth/google';
      return;
    }
    setSubmitting(true);
    try {
      await googleDemoLogin(name || 'Alex Rivera', email || 'alex.learner@gmail.com');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container section-pad" style={{ maxWidth: '500px' }}>
      <div className="card">
        <span className="hero-badge" style={{ alignSelf: 'flex-start' }}>
          Verified Member Access
        </span>
        <h2>
          {mode === 'login' && 'Welcome back, learner'}
          {mode === 'register' && 'Join the Skill Exchange'}
          {mode === 'verify' && 'Verify your email'}
        </h2>
        <p className="muted" style={{ marginTop: 0 }}>
          {mode === 'verify'
            ? 'Confirm your email token to complete your secure sign-in.'
            : 'Log in to share your skills, search for partners, and start learning something new.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-info">{info}</div>}

        {mode !== 'verify' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Log In
            </button>
            <button
              type="button"
              className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                className="input"
                type="text"
                required
                placeholder="e.g., Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {mode !== 'verify' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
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
          )}

          {mode === 'verify' && (
            <div className="form-group">
              <label className="form-label" htmlFor="token">
                Verification Token
              </label>
              <input
                id="token"
                className="input"
                type="text"
                required
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '6px' }}
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log In'
                : mode === 'register'
                  ? 'Sign Up & Verify'
                  : 'Verify & Enter Platform'}
          </button>
        </form>

        {mode !== 'verify' && (
          <>
            <div
              style={{
                textAlign: 'center',
                margin: '14px 0 6px',
                color: 'var(--muted)',
                fontSize: '0.85rem'
              }}
            >
              or
            </div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={handleGoogleLogin}
              disabled={submitting}
            >
              {googleConfigured ? 'Continue with Google' : 'Continue with Google (Local Demo)'}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
