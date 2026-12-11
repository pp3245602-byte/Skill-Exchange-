import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/member/dashboard')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="container section-pad">
        <p className="muted">Loading your learning space...</p>
      </main>
    );
  }

  const stats = [
    { label: 'Total Skills Shared', value: data?.mySkillsCount || 0, badge: 'Your Contribution', tone: 'badge-amber' },
    { label: 'Total Skills Learned', value: data?.skillsLearnedCount || 0, badge: 'Growth', tone: 'badge-teal' },
    { label: 'Active Connections', value: data?.activeConnections || 0, badge: 'In Progress', tone: 'badge-teal' },
    { label: 'Pending Requests', value: data?.pendingIncoming || 0, badge: 'Inbox', tone: 'badge-amber' },
    { label: 'Completed Exchanges', value: data?.completedExchanges || 0, badge: 'Milestones', tone: '' }
  ];

  return (
    <main className="container section-pad">
      <div className="hero-card" style={{ marginBottom: '28px' }}>
        <span className="hero-badge">You belong here — every skill counts</span>
        <h1>Welcome, {data?.user?.name}! Ready to learn something new today?</h1>
        <p>
          Whether you are teaching your first skill or taking your first step into a brand-new
          topic, you have a supportive community ready to learn alongside you.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/partners" className="btn btn-primary">
            Search Skill-Sharing Partners
          </Link>
          <Link to="/my-skills" className="btn btn-secondary">
            {data?.mySkillsCount > 0 ? 'Manage My Skills & Profile' : 'Share Your First Skill'}
          </Link>
          <Link to="/messages" className="btn btn-outline">
            Messages & Requests ({data?.pendingIncoming || 0} pending)
          </Link>
        </div>
      </div>

      {/* 5 Dashboard Metric Cards */}
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', marginBottom: '34px' }}
      >
        {stats.map((st) => (
          <div key={st.label} className="card">
            <span className={`badge ${st.tone}`} style={{ alignSelf: 'flex-start' }}>
              {st.badge}
            </span>
            <div style={{ fontSize: '1.85rem', fontWeight: 700 }}>{st.value}</div>
            <div className="muted" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Skill Matching Recommendations */}
      {data?.matches?.length > 0 && (
        <section style={{ marginBottom: '36px' }}>
          <h2>Recommended Skill Matches for You</h2>
          <p className="muted">
            People who can teach the skills you want to learn—or want to learn what you teach!
          </p>
          <div className="grid">
            {data.matches.map((m) => (
              <article key={m.id} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {m.photoUrl ? (
                    <img src={m.photoUrl} alt={m.name} className="avatar-circle" />
                  ) : (
                    <span className="avatar-circle">{m.name[0]}</span>
                  )}
                  <div>
                    <h3 style={{ margin: 0 }}>{m.name}</h3>
                    <span className="muted" style={{ fontSize: '0.82rem' }}>
                      {m.department} {m.avgRating ? `· ★ ${m.avgRating} (${m.reviewCount})` : ''}
                    </span>
                  </div>
                </div>
                {m.matchReasons?.length > 0 && (
                  <div className="badge-row">
                    {m.matchReasons.map((r) => (
                      <span key={r} className="badge badge-teal">
                        {r}
                      </span>
                    ))}
                  </div>
                )}
                <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                  {m.bio}
                </p>
                <Link
                  to={`/partners?q=${encodeURIComponent(m.name)}`}
                  className="btn btn-primary"
                  style={{ marginTop: 'auto' }}
                >
                  Connect with {m.name.split(' ')[0]}
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>Skills You Can Learn Today</h2>
        <p className="muted">Handpicked from verified members ready to share with you.</p>
        <div className="grid">
          {(data?.featuredSkills || []).map((skill) => (
            <article key={skill.id} className="card">
              <div className="badge-row">
                <span className="badge badge-amber">{skill.category}</span>
                <span className="badge badge-teal">{skill.level}</span>
              </div>
              <h3>{skill.title}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {skill.description}
              </p>
              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span className="muted" style={{ fontSize: '0.86rem' }}>
                  With {skill.partnerName} · {skill.partnerDepartment}
                </span>
                <Link
                  to={`/partners?q=${encodeURIComponent(skill.title)}`}
                  className="btn btn-outline"
                  style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                >
                  Connect
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
