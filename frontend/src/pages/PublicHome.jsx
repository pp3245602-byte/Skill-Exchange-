import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export default function PublicHome() {
  const { user, skills, sendConnectionRequest, apiStatus, loadingSkills, refreshSkills } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [notice, setNotice] = useState('');

  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category)))];

  const filtered = skills.filter((s) => {
    const matchesQ =
      !q.trim() ||
      s.title.toLowerCase().includes(q.toLowerCase()) ||
      s.description.toLowerCase().includes(q.toLowerCase()) ||
      s.category.toLowerCase().includes(q.toLowerCase());
    const matchesCat = category === 'All' || s.category === category;
    const matchesLvl = level === 'All' || s.level === level;
    return matchesQ && matchesCat && matchesLvl;
  });

  function handleConnect(skill) {
    if (!user) {
      navigate('/login');
      return;
    }
    sendConnectionRequest(
      skill.ownerName,
      skill.title,
      `Hi ${skill.ownerName.split(' ')[0]}! I'd love to learn ${skill.title}.`,
      skill.department
    );
    setNotice(`Connection request sent to ${skill.ownerName}!`);
  }

  return (
    <main className="container section-pad">
      <section className="hero-card">
        <div>
          <span className="badge badge-amber">Every skill shared sparks someone else's breakthrough</span>
          <h1 style={{ margin: '12px 0' }}>Share what you know. Learn something new with hope.</h1>
          <p className="muted" style={{ maxWidth: '620px' }}>
            Explore skills offered by our community before you even log in. Private partner details
            and messaging stay protected until you sign in.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Go to My Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Log In to Connect & Share
              </Link>
            )}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '18px',
            padding: '16px'
          }}
        >
          <svg viewBox="0 0 360 210" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <rect width="360" height="210" rx="16" fill="#fdf0e2" />
            <circle cx="72" cy="52" r="26" fill="#f6c79c" opacity="0.65" />
            <circle cx="294" cy="162" r="34" fill="#9fd3c7" opacity="0.55" />
            <rect x="28" y="84" width="92" height="92" rx="14" fill="#fff" stroke="#e6ddd0" />
            <circle cx="74" cy="120" r="18" fill="#fdf0e2" />
            <circle cx="68" cy="128" r="6" fill="#d96b43" />
            <path d="M68 128 L84 108" stroke="#d96b43" strokeWidth="3" strokeLinecap="round" />
            <text x="74" y="160" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f2421">
              Music
            </text>
            <rect x="134" y="38" width="94" height="104" rx="14" fill="#fff" stroke="#e6ddd0" />
            <rect x="150" y="56" width="62" height="38" rx="6" fill="#2e6f65" />
            <rect x="157" y="65" width="28" height="5" rx="2" fill="#9fd3c7" />
            <rect x="145" y="98" width="72" height="5" rx="2.5" fill="#d96b43" />
            <text x="181" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f2421">
              Code & Design
            </text>
            <rect x="242" y="82" width="90" height="92" rx="14" fill="#fff" stroke="#e6ddd0" />
            <circle cx="287" cy="118" r="18" fill="#e6f2ef" />
            <circle cx="281" cy="114" r="4.5" fill="#d96b43" />
            <circle cx="293" cy="114" r="4.5" fill="#f0a15e" />
            <circle cx="287" cy="124" r="4.5" fill="#2e6f65" />
            <text x="287" y="158" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f2421">
              Arts
            </text>
          </svg>
        </div>
      </section>

      {notice && <div className="alert">{notice}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
        <h2 style={{ margin: 0 }}>Explore Skills</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`badge ${apiStatus === 'online' ? 'badge-teal' : 'badge-amber'}`}>
            {apiStatus === 'online'
              ? `Backend API: Connected (${skills.length} DB items)`
              : apiStatus === 'checking'
                ? 'Backend API: Checking...'
                : 'Backend API: Offline'}
          </span>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
            onClick={refreshSkills}
          >
            Refresh
          </button>
        </div>
      </div>
      <div className="filter-bar">
        <input
          type="search"
          className="input"
          placeholder="Search skills (e.g., Guitar, Figma, Python, Spanish)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>
        <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => (
            <option key={l} value={l}>
              Level: {l}
            </option>
          ))}
        </select>
      </div>

      {loadingSkills ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            Loading skills from database...
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            {apiStatus === 'offline'
              ? 'Backend server is offline. Start backend on port 5000 and click Refresh.'
              : 'No matching skills found in the database.'}
          </p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((skill) => (
            <article key={skill.id} className="card">
              <div className="badge-row">
                <span className="badge badge-amber">{skill.category}</span>
                <span className="badge badge-teal">{skill.level}</span>
                <span className="badge">{skill.format}</span>
              </div>
              <h3 style={{ margin: 0 }}>{skill.title}</h3>
              <p className="muted" style={{ margin: 0, flex: 1 }}>
                {skill.description}
              </p>
              <div
                style={{
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="avatar-circle">{skill.ownerName[0]}</span>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {skill.ownerName.split(' ')[0]}
                    </div>
                    <div className="muted" style={{ fontSize: '0.75rem' }}>
                      {skill.department} · ★ {skill.rating}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                  onClick={() => handleConnect(skill)}
                >
                  {user ? 'Connect' : 'Log in to connect'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
