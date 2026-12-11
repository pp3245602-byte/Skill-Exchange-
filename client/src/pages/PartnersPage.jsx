import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api';

const CATEGORIES = ['All', 'Technology', 'Design', 'Languages', 'Music', 'Arts & Crafts', 'Business', 'Other'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const FORMATS = ['All', 'Online', 'In-Person', 'Both'];

export default function PartnersPage() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [format, setFormat] = useState('All');

  const [matches, setMatches] = useState([]);
  const [partners, setPartners] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [requestSkill, setRequestSkill] = useState('');
  const [introMessage, setIntroMessage] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    apiFetch('/api/member/matches')
      .then((d) => setMatches((d.matches || []).filter((m) => m.matchScore > 0)))
      .catch(() => setMatches([]));
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category !== 'All') params.set('category', category);
        if (level !== 'All') params.set('level', level);
        if (format !== 'All') params.set('format', format);

        const data = await apiFetch(`/api/member/partners?${params.toString()}`);
        if (active) {
          setPartners(data.partners);
          setSuggestions(data.suggestions || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [q, category, level, format]);

  async function sendRequest(e) {
    e.preventDefault();
    if (!selectedPartner) return;
    setFeedback({ type: '', text: '' });

    try {
      await apiFetch('/api/member/requests', {
        method: 'POST',
        body: JSON.stringify({
          toUserId: selectedPartner.id,
          skillTitle: requestSkill || selectedPartner.skillsOffered[0]?.title || 'Skill Exchange',
          message: introMessage
        })
      });
      setFeedback({
        type: 'success',
        text: `Exchange request sent to ${selectedPartner.name}! Check Messages once they accept.`
      });
      setSelectedPartner(null);
      setIntroMessage('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  function renderPartnerCard(partner, matchReasons = []) {
    return (
      <article key={partner.id} className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {partner.photoUrl ? (
              <img src={partner.photoUrl} alt={partner.name} className="avatar-circle" />
            ) : (
              <span className="avatar-circle">{partner.name[0]}</span>
            )}
            <div>
              <h3 style={{ margin: 0 }}>{partner.name}</h3>
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                {partner.department || 'Community'}
                {partner.avgRating ? ` · ★ ${partner.avgRating} (${partner.reviewCount})` : ''}
              </span>
            </div>
          </div>
          <span className="badge badge-teal">{partner.skillsOffered.length} skills</span>
        </div>

        {matchReasons.length > 0 && (
          <div className="badge-row">
            {matchReasons.map((r) => (
              <span key={r} className="badge badge-teal">
                {r}
              </span>
            ))}
          </div>
        )}

        <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
          {partner.bio}
        </p>

        <div>
          <strong style={{ fontSize: '0.84rem' }}>Can teach:</strong>
          <div className="badge-row" style={{ marginTop: '6px' }}>
            {partner.skillsOffered.map((s) => (
              <span key={s.id} className="badge badge-amber">
                {s.title} ({s.level})
              </span>
            ))}
          </div>
        </div>

        {partner.skillsWanted?.length > 0 && (
          <div>
            <strong style={{ fontSize: '0.84rem' }}>Wants to learn:</strong>
            <div className="badge-row" style={{ marginTop: '6px' }}>
              {partner.skillsWanted.map((w) => (
                <span key={w} className="badge">
                  {w}
                </span>
              ))}
            </div>
          </div>
        )}

        {partner.reviews?.length > 0 && (
          <div
            style={{
              fontSize: '0.82rem',
              padding: '8px 10px',
              borderRadius: '10px',
              background: 'var(--surface-warm)'
            }}
          >
            <strong>★ {partner.reviews[0].rating}/5</strong> — "{partner.reviews[0].comment}"
            <div className="muted">— {partner.reviews[0].fromUserName}</div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary"
          style={{ marginTop: 'auto' }}
          onClick={() => {
            setSelectedPartner(partner);
            setRequestSkill(partner.skillsOffered[0]?.title || '');
            setFeedback({ type: '', text: '' });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          Connect & Request Exchange
        </button>
      </article>
    );
  }

  return (
    <main className="container section-pad">
      <h1>Find a Skill-Sharing Partner</h1>
      <p className="muted">
        Search by skill, topic, or partner name and connect with someone excited to learn with you.
      </p>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {feedback.text}
        </div>
      )}

      {selectedPartner && (
        <div className="card" style={{ marginBottom: '28px', borderColor: 'var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Send Connection Request to {selectedPartner.name}</h2>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setSelectedPartner(null)}
            >
              Close
            </button>
          </div>
          <form onSubmit={sendRequest}>
            <div className="form-group">
              <label className="form-label">Which skill would you like to learn?</label>
              <select
                className="select"
                value={requestSkill}
                onChange={(e) => setRequestSkill(e.target.value)}
              >
                {selectedPartner.skillsOffered.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title} ({s.format} · {s.availability})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Introduce yourself</label>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Say hi and share what you'd love to learn or trade!"
                value={introMessage}
                onChange={(e) => setIntroMessage(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Send Connection Request
            </button>
          </form>
        </div>
      )}

      {/* Skill Matching Recommendations */}
      {matches.length > 0 && !q && category === 'All' && level === 'All' && (
        <section style={{ marginBottom: '34px' }}>
          <h2>Recommended Matches for Your Wishlist</h2>
          <p className="muted">Partners who can teach what you want to learn.</p>
          <div className="grid">{matches.map((m) => renderPartnerCard(m, m.matchReasons))}</div>
        </section>
      )}

      <h2>Explore All Partners</h2>
      <div className="filter-bar">
        <input
          type="search"
          className="input"
          placeholder="Search skills or partners (e.g., Guitar, Figma, Python)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>
        <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              Level: {l}
            </option>
          ))}
        </select>
        <select className="select" value={format} onChange={(e) => setFormat(e.target.value)}>
          {FORMATS.map((f) => (
            <option key={f} value={f}>
              Mode: {f}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="muted">Searching partners...</p>
      ) : partners.length > 0 ? (
        <div className="grid">{partners.map((p) => renderPartnerCard(p))}</div>
      ) : (
        <div>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3>No exact matches right now</h3>
            <p className="muted" style={{ margin: 0 }}>
              Try broadening your filters, or explore these inspiring community mentors below!
            </p>
          </div>
          {suggestions.length > 0 && (
            <>
              <h2>Suggested Partners to Explore</h2>
              <div className="grid">{suggestions.map((p) => renderPartnerCard(p))}</div>
            </>
          )}
        </div>
      )}
    </main>
  );
}
