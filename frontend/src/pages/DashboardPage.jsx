import { Link } from 'react-router-dom';
import { useApp } from '../store/AppContext';

export default function DashboardPage() {
  const { user, mySkills, skills, skillsWanted, requests } = useApp();

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const activeCount = requests.filter((r) => r.status === 'accepted').length;
  const completedCount = requests.filter((r) => r.status === 'completed').length;

  const stats = [
    { label: 'Total Skills Shared', value: mySkills.length, badge: 'Teaching', tone: 'badge-amber' },
    { label: 'Total Skills Learned', value: completedCount, badge: 'Growth', tone: 'badge-teal' },
    { label: 'Active Connections', value: activeCount, badge: 'In Progress', tone: 'badge-teal' },
    { label: 'Pending Requests', value: pendingCount, badge: 'Inbox', tone: 'badge-amber' },
    { label: 'Completed Exchanges', value: completedCount, badge: 'Milestones', tone: '' }
  ];

  const wantedLower = skillsWanted.map((w) => w.toLowerCase());
  const matches = skills.filter((s) =>
    wantedLower.some((w) => s.title.toLowerCase().includes(w) || w.includes(s.title.toLowerCase()))
  );

  return (
    <main className="container section-pad">
      <section className="hero-card" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <span className="badge badge-amber">{user.department || 'Verified Member'}</span>
          <h1 style={{ margin: '10px 0' }}>
            Welcome, {user.name}! Ready to learn something new today?
          </h1>
          <p className="muted" style={{ maxWidth: '650px' }}>
            Every skill you share helps someone else grow—and every exchange brings you closer to
            mastering something new.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/partners" className="btn btn-primary">
              Explore & Match Partners
            </Link>
            <Link to="/my-skills" className="btn btn-secondary">
              {mySkills.length > 0 ? 'Manage Profile & Skills' : 'Share Your First Skill'}
            </Link>
            <Link to="/messages" className="btn btn-outline">
              Messages ({pendingCount} pending)
            </Link>
          </div>
        </div>
      </section>

      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '32px' }}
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

      <h2>Recommended Skill Matches for You</h2>
      <p className="muted">Mentors who can teach what is on your "Skills I Want to Learn" list.</p>
      <div className="grid">
        {(matches.length > 0 ? matches : skills.slice(0, 3)).map((s) => (
          <article key={s.id} className="card">
            <span className="badge badge-teal" style={{ alignSelf: 'flex-start' }}>
              Matches your wishlist
            </span>
            <h3 style={{ margin: 0 }}>{s.title}</h3>
            <p className="muted" style={{ margin: 0 }}>
              With {s.ownerName} ({s.department}) · ★ {s.rating}
            </p>
            <Link to="/partners" className="btn btn-primary" style={{ marginTop: 'auto' }}>
              Connect with {s.ownerName.split(' ')[0]}
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
