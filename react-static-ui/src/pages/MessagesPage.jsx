import { useState } from 'react';
import { useApp } from '../store/AppContext';

export default function MessagesPage() {
  const {
    requests,
    updateRequestStatus,
    toggleShareContact,
    sendMessage,
    submitReview
  } = useApp();

  const [activeId, setActiveId] = useState(requests[0]?.id || null);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');

  const activeReq = requests.find((r) => r.id === activeId);

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim() || !activeReq) return;
    sendMessage(activeReq.id, text.trim());
    setText('');
  }

  function handleReview(e) {
    e.preventDefault();
    if (!comment.trim() || !activeReq) return;
    submitReview(activeReq.id, rating, comment.trim());
    setComment('');
    setNotice('Thank you! Your star rating and review have been saved.');
  }

  return (
    <main className="container section-pad">
      <h1>Connection Requests, Chat & Reviews</h1>
      <p className="muted">
        Accept or reject requests, message connected partners, mark exchanges completed, and leave
        ratings.
      </p>

      {notice && <div className="alert">{notice}</div>}

      <div className="chat-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {requests.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{ borderColor: r.id === activeId ? 'var(--primary)' : 'var(--border)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <strong>{r.partnerName}</strong>
                <span className="badge badge-teal">{r.status}</span>
              </div>
              <span className="muted" style={{ fontSize: '0.84rem' }}>
                {r.skillTitle} ({r.direction})
              </span>
              {r.status === 'pending' && r.direction === 'incoming' ? (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => {
                      updateRequestStatus(r.id, 'accepted');
                      setActiveId(r.id);
                    }}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => updateRequestStatus(r.id, 'declined')}
                  >
                    Reject
                  </button>
                </div>
              ) : ['accepted', 'completed'].includes(r.status) ? (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                  onClick={() => setActiveId(r.id)}
                >
                  {r.status === 'completed' ? 'View & Rate' : 'Open Chat'}
                </button>
              ) : null}
            </div>
          ))}
        </div>

        <div className="card" style={{ minHeight: '360px', justifyContent: 'space-between' }}>
          {!activeReq || !['accepted', 'completed'].includes(activeReq.status) ? (
            <div style={{ margin: 'auto', textAlign: 'center' }}>
              <h3>Select an accepted connection</h3>
              <p className="muted">
                Accept a connection request to start chatting, mark it completed, and leave a review.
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
                    borderBottom: '1px solid var(--border)',
                    marginBottom: '12px'
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0 }}>{activeReq.partnerName}</h3>
                    <span className="muted" style={{ fontSize: '0.84rem' }}>
                      {activeReq.skillTitle} · Status: {activeReq.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {activeReq.status === 'accepted' && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                        onClick={() => updateRequestStatus(activeReq.id, 'completed')}
                      >
                        Mark Completed
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                      onClick={() => toggleShareContact(activeReq.id)}
                    >
                      {activeReq.iSharedContact ? 'Contact Shared (Hide)' : 'Share Contact Info'}
                    </button>
                  </div>
                </div>

                {activeReq.partnerSharedContact && (
                  <div className="alert">
                    {activeReq.partnerName} shared contact info:{' '}
                    <strong>{activeReq.partnerContact}</strong>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activeReq.messages.map((m) => (
                    <div key={m.id} className={`chat-bubble ${m.mine ? 'mine' : 'theirs'}`}>
                      <div style={{ fontSize: '0.74rem', opacity: 0.8 }}>{m.sender}</div>
                      <div>{m.text}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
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

                {activeReq.status === 'completed' && !activeReq.review && (
                  <form
                    onSubmit={handleReview}
                    style={{
                      marginTop: '14px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border)',
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <select
                      className="select"
                      style={{ maxWidth: '140px' }}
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
                      style={{ flex: '1 1 200px' }}
                      required
                      placeholder="Leave feedback for this skill exchange..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                      Submit Review
                    </button>
                  </form>
                )}

                {activeReq.review && (
                  <div className="alert" style={{ marginTop: '12px', marginBottom: 0 }}>
                    Your review: <strong>★ {activeReq.review.rating}/5</strong> — "
                    {activeReq.review.comment}"
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
