import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from '../AuthContext';

export default function MessagesPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [activeRequestId, setActiveRequestId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');

  async function loadRequests() {
    setLoading(true);
    try {
      const data = await apiFetch('/api/member/requests');
      setRequests(data.requests);
      const firstOpen = data.requests.find((r) => ['accepted', 'completed'].includes(r.status));
      if (firstOpen && !activeRequestId) {
        setActiveRequestId(firstOpen.id);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    if (!activeRequestId) {
      setMessages([]);
      return;
    }
    apiFetch(`/api/member/messages/${activeRequestId}`)
      .then((d) => setMessages(d.messages))
      .catch(() => setMessages([]));
  }, [activeRequestId]);

  async function handleRespond(id, status) {
    await apiFetch(`/api/member/requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    await loadRequests();
    if (['accepted', 'completed'].includes(status)) setActiveRequestId(id);
  }

  async function toggleShareContact(req) {
    await apiFetch(`/api/member/requests/${req.id}/share-contact`, {
      method: 'PATCH',
      body: JSON.stringify({ share: !req.iSharedContact })
    });
    await loadRequests();
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!text.trim() || !activeRequestId) return;
    const data = await apiFetch(`/api/member/messages/${activeRequestId}`, {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    setMessages((prev) => [...prev, data.message]);
    setText('');
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!activeRequestId) return;
    setReviewStatus('');
    try {
      await apiFetch('/api/member/reviews', {
        method: 'POST',
        body: JSON.stringify({
          requestId: activeRequestId,
          rating,
          comment: reviewComment
        })
      });
      setReviewStatus('Thank you! Your rating and feedback have been saved.');
      setReviewComment('');
    } catch (err) {
      setReviewStatus(err.message);
    }
  }

  const activeReq = requests.find((r) => r.id === activeRequestId);

  return (
    <main className="container section-pad">
      <h1>Connection Requests, Messages & Reviews</h1>
      <p className="muted">
        Accept requests, chat in-app, mark skill exchanges completed, and leave ratings & feedback.
      </p>

      {loading ? (
        <p className="muted">Loading your connections...</p>
      ) : requests.length === 0 ? (
        <div className="card">
          <h3>No connection requests yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            Visit "Find Partners" to send your first skill-exchange invitation!
          </p>
        </div>
      ) : (
        <div className="chat-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {requests.map((req) => (
              <div
                key={req.id}
                className="card"
                style={{
                  borderColor: req.id === activeRequestId ? 'var(--primary)' : 'var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <strong>{req.partner?.name || 'Partner'}</strong>
                  <span
                    className={`badge ${
                      req.status === 'accepted' || req.status === 'completed'
                        ? 'badge-teal'
                        : req.status === 'pending'
                          ? 'badge-amber'
                          : ''
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
                <span className="muted" style={{ fontSize: '0.86rem' }}>
                  Skill: {req.skillTitle} ({req.direction})
                </span>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>"{req.introMessage}"</p>

                {req.direction === 'incoming' && req.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                      onClick={() => handleRespond(req.id, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                      onClick={() => handleRespond(req.id, 'declined')}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {['accepted', 'completed'].includes(req.status) && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '6px 12px', fontSize: '0.84rem' }}
                    onClick={() => {
                      setActiveRequestId(req.id);
                      setReviewStatus('');
                    }}
                  >
                    {req.status === 'completed' ? 'View & Rate' : 'Open Chat'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="chat-box">
            {!activeReq ? (
              <div style={{ margin: 'auto', textAlign: 'center' }}>
                <h3>Select an accepted connection</h3>
                <p className="muted">
                  Once a request is accepted, you can chat here, mark it completed, and leave a review.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '1px solid var(--border)'
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0 }}>{activeReq.partner?.name}</h3>
                      <span className="muted" style={{ fontSize: '0.85rem' }}>
                        Topic: {activeReq.skillTitle} · Status: {activeReq.status}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {activeReq.status === 'accepted' && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                          onClick={() => handleRespond(activeReq.id, 'completed')}
                        >
                          Mark Completed
                        </button>
                      )}
                      <button
                        type="button"
                        className={`btn ${activeReq.iSharedContact ? 'btn-secondary' : 'btn-outline'}`}
                        style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        onClick={() => toggleShareContact(activeReq)}
                      >
                        {activeReq.iSharedContact ? 'Contact Shared (Hide)' : 'Share Contact Info'}
                      </button>
                    </div>
                  </div>

                  {activeReq.partner?.contactInfo && (
                    <div className="alert alert-info" style={{ marginTop: '12px' }}>
                      {activeReq.partner.name} shared their contact info:{' '}
                      <strong>{activeReq.partner.contactInfo}</strong>
                    </div>
                  )}

                  <div className="chat-messages">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`chat-bubble ${m.senderId === user.id ? 'mine' : 'theirs'}`}
                      >
                        <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '2px' }}>
                          {m.senderName}
                        </div>
                        <div>{m.text}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSendMessage}
                  style={{ display: 'flex', gap: '10px', marginTop: '14px' }}
                >
                  <input
                    className="input"
                    placeholder="Write an encouraging message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">
                    Send
                  </button>
                </form>

                {activeReq.status === 'completed' && (
                  <form
                    onSubmit={handleSubmitReview}
                    style={{
                      marginTop: '18px',
                      paddingTop: '14px',
                      borderTop: '1px solid var(--border)'
                    }}
                  >
                    <h4 style={{ margin: '0 0 8px' }}>Rate & Review {activeReq.partner?.name}</h4>
                    {reviewStatus && <div className="alert alert-info">{reviewStatus}</div>}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <select
                        className="select"
                        style={{ maxWidth: '160px' }}
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {'★'.repeat(n)} ({n}/5)
                          </option>
                        ))}
                      </select>
                      <input
                        className="input"
                        style={{ flex: '1 1 220px' }}
                        required
                        placeholder="Share feedback about this skill exchange..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary">
                        Submit Review
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
