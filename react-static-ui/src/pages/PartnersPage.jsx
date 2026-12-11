import { useState } from 'react';
import { useApp } from '../store/AppContext';

export default function PartnersPage() {
  const { skills, skillsWanted, reviews, sendConnectionRequest } = useApp();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [notice, setNotice] = useState('');

  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category)))];

  const wantedLower = skillsWanted.map((w) => w.toLowerCase());
  const matches = skills.filter((s) =>
    wantedLower.some((w) => s.title.toLowerCase().includes(w) || w.includes(s.title.toLowerCase()))
  );

  const filtered = skills.filter((s) => {
    const matchesQ =
      !q.trim() ||
      s.title.toLowerCase().includes(q.toLowerCase()) ||
      s.ownerName.toLowerCase().includes(q.toLowerCase()) ||
      s.description.toLowerCase().includes(q.toLowerCase());
    const matchesCat = category === 'All' || s.category === category;
    const matchesLvl = level === 'All' || s.level === level;
    return matchesQ && matchesCat && matchesLvl;
  });

  function handleConnect(skill) {
    sendConnectionRequest(
      skill.ownerName,
      skill.title,
      `Hi ${skill.ownerName.split(' ')[0]}! I'd love to exchange skills for "${skill.title}".`,
      skill.department
    );
    setNotice(`Connection request sent to ${skill.ownerName}!`);
  }

  function renderCard(s, isMatch = false) {
    const partnerReview = reviews.find((r) => r.partnerName === s.ownerName);
    return (
      <article key={`${s.id}-${isMatch ? 'm' : 'all'}`} className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="avatar-circle">{s.ownerName[0]}</span>
            <div>
              <strong>{s.ownerName}</strong>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                {s.department} · ★ {s.rating} ({s.reviewCount})
              </div>
            </div>
          </div>
          {isMatch && <span className="badge badge-teal">Wishlist Match</span>}
        </div>
        <div className="badge-row">
          <span className="badge badge-amber">{s.category}</span>
          <span className="badge">{s.level}</span>
          <span className="badge">{s.format}</span>
        </div>
        <h3 style={{ margin: 0 }}>{s.title}</h3>
        <p className="muted" style={{ margin: 0, flex: 1 }}>
          {s.description}
        </p>
        {partnerReview && (
          <div
            style={{
              fontSize: '0.8rem',
              padding: '8px 10px',
              borderRadius: '10px',
              background: 'var(--surface-warm)'
            }}
          >
            <strong>★ {partnerReview.rating}/5</strong> — "{partnerReview.comment}"
          </div>
        )}
        <button type="button" className="btn btn-primary" onClick={() => handleConnect(s)}>
          Connect
        </button>
      </article>
    );
  }

  return (
    <main className="container section-pad">
      <h1>Explore Skills & Matching Partners</h1>
      <p className="muted">
        Discover recommended mentors based on your learning wishlist, or filter by category and
        proficiency level.
      </p>

      {notice && <div className="alert">{notice}</div>}

      {matches.length > 0 && !q && category === 'All' && level === 'All' && (
        <section style={{ marginBottom: '32px' }}>
          <h2>Recommended Matches for You</h2>
          <div className="grid">{matches.map((s) => renderCard(s, true))}</div>
        </section>
      )}

      <h2>All Community Skills</h2>
      <div className="filter-bar">
        <input
          type="search"
          className="input"
          placeholder="Search skills or partners..."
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

      {filtered.length > 0 ? (
        <div className="grid">{filtered.map((s) => renderCard(s))}</div>
      ) : (
        <div className="card">
          <h3>No exact matches found</h3>
          <p className="muted" style={{ margin: 0 }}>
            Try clearing your filters or explore our recommended mentors above!
          </p>
        </div>
      )}
    </main>
  );
}
