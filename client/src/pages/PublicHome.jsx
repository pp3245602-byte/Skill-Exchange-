import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../AuthContext';

export default function PublicHome() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category && category !== 'All') params.set('category', category);
        if (level && level !== 'All') params.set('level', level);
        const data = await apiFetch(`/api/public/skills?${params.toString()}`);
        if (active) {
          setSkills(data.skills);
          setCategories(data.categories);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [q, category, level]);

  return (
    <main className="container section-pad">
      <section className="hero">
        <div className="hero-card">
          <span className="hero-badge">Every skill shared sparks someone else's breakthrough</span>
          <h1>Share what you know. Learn something new with hope.</h1>
          <p>
            Explore real skills offered by our community before you even sign in. When you're ready
            to connect with a skill-sharing partner or share your own talent, log in to unlock your
            personal learning space.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Go to My Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Log In to Connect & Share
                </Link>
                <a href="#public-skills" className="btn btn-outline">
                  Browse Community Skills
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="public-skills">
        <h2>Skills Available on the Platform</h2>
        <p className="muted">
          Preview what our community is teaching. Private partner details and messaging stay
          protected until you log in.
        </p>

        <div className="filter-bar">
          <input
            type="search"
            className="input"
            placeholder="Search skills (e.g., Guitar, Figma, Python, Spanish)..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search public skills"
          />
          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by proficiency level"
          >
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
              <option key={lvl} value={lvl}>
                Level: {lvl}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="muted">Loading community skills...</p>
        ) : skills.length === 0 ? (
          <div className="card">
            <h3>No skills matched "{q}"</h3>
            <p className="muted">
              Try clearing your search, or log in to be the first person to share this skill with
              the community!
            </p>
          </div>
        ) : (
          <div className="grid">
            {skills.map((skill) => (
              <article key={skill.id} className="card">
                <div className="badge-row">
                  <span className="badge badge-amber">{skill.category}</span>
                  <span className="badge badge-teal">{skill.level}</span>
                  <span className="badge">{skill.format}</span>
                </div>
                <h3>{skill.title}</h3>
                <p className="muted" style={{ margin: 0 }}>
                  {skill.description}
                </p>
                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {skill.mentorPhotoUrl ? (
                      <img src={skill.mentorPhotoUrl} alt={skill.mentorFirstName} className="avatar-circle" />
                    ) : (
                      <span className="avatar-circle">{skill.mentorFirstName[0]}</span>
                    )}
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{skill.mentorFirstName}</div>
                      <div className="muted" style={{ fontSize: '0.76rem' }}>
                        {skill.mentorDepartment}
                        {skill.avgRating ? ` · ★ ${skill.avgRating}` : ''}
                      </div>
                    </div>
                  </div>
                  <Link
                    to={user ? `/partners?q=${encodeURIComponent(skill.title)}` : '/login'}
                    className="btn btn-primary"
                    style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                  >
                    {user ? 'Connect' : 'Log in to connect'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
