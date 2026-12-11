import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from '../AuthContext';

const CATEGORIES = ['Technology', 'Design', 'Languages', 'Music', 'Arts & Crafts', 'Business', 'Other'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const FORMATS = ['Online', 'In-Person', 'Both'];

export default function MySkillsPage() {
  const { user, setUser } = useAuth();
  const [skills, setSkills] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Technology');
  const [level, setLevel] = useState('Beginner');
  const [format, setFormat] = useState('Online');
  const [availability, setAvailability] = useState('');
  const [description, setDescription] = useState('');

  // Profile + Skills I Want to Learn
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');
  const [interestsText, setInterestsText] = useState((user?.interests || []).join(', '));
  const [bio, setBio] = useState(user?.bio || '');
  const [wantedList, setWantedList] = useState(user?.skillsWanted || []);
  const [newWanted, setNewWanted] = useState('');
  const [contactHandle, setContactHandle] = useState(user?.contactHandle || '');

  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  async function loadMySkills() {
    const data = await apiFetch('/api/member/my-skills');
    setSkills(data.skills);
  }

  useEffect(() => {
    loadMySkills();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setCategory('Technology');
    setLevel('Beginner');
    setFormat('Online');
    setAvailability('');
    setDescription('');
  }

  async function handleSkillSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    const payload = { title, category, level, format, availability, description };
    try {
      if (editingId) {
        await apiFetch(`/api/member/my-skills/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setStatusMsg('Skill updated!');
      } else {
        await apiFetch('/api/member/my-skills', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setStatusMsg('Your skill is now live in "Skills I Can Teach"!');
      }
      resetForm();
      await loadMySkills();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(skill) {
    setEditingId(skill.id);
    setTitle(skill.title);
    setCategory(skill.category);
    setLevel(skill.level);
    setFormat(skill.format);
    setAvailability(skill.availability || '');
    setDescription(skill.description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    await apiFetch(`/api/member/my-skills/${id}`, { method: 'DELETE' });
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }

  async function saveProfileAndWanted(nextWanted = wantedList) {
    setError('');
    setStatusMsg('');
    try {
      const interests = interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const data = await apiFetch('/api/member/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          department,
          photoUrl,
          interests,
          bio,
          skillsWanted: nextWanted,
          contactHandle
        })
      });
      setUser(data.user);
      setStatusMsg('Profile & learning wishlist saved!');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddWanted(e) {
    e.preventDefault();
    if (!newWanted.trim()) return;
    const next = Array.from(new Set([...wantedList, newWanted.trim()]));
    setWantedList(next);
    setNewWanted('');
    await saveProfileAndWanted(next);
  }

  async function handleRemoveWanted(item) {
    const next = wantedList.filter((w) => w !== item);
    setWantedList(next);
    await saveProfileAndWanted(next);
  }

  return (
    <main className="container section-pad">
      <h1>My Profile & Skill Management</h1>
      <p className="muted">
        Manage your profile, publish <strong>Skills I Can Teach</strong>, and list{' '}
        <strong>Skills I Want to Learn</strong> for personalized partner matches.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {statusMsg && <div className="alert alert-success">{statusMsg}</div>}

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {/* Section 1: Skills I Can Teach Form */}
        <section className="card">
          <h2>{editingId ? 'Edit Skill I Can Teach' : 'Add to "Skills I Can Teach"'}</h2>
          <form onSubmit={handleSkillSubmit}>
            <div className="form-group">
              <label className="form-label">Skill Name</label>
              <input
                className="input"
                required
                placeholder="e.g., Digital Illustration Basics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Proficiency Level</label>
                <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
                  {LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Format</label>
                <select className="select" value={format} onChange={(e) => setFormat(e.target.value)}>
                  {FORMATS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Availability</label>
              <input
                className="input"
                placeholder="e.g., Weekends or Tue/Thu evenings"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="textarea"
                rows={3}
                required
                placeholder="Describe what a partner will learn with you..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Publish Skill'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Section 2: User Profile */}
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {photoUrl ? (
              <img src={photoUrl} alt={name} className="avatar-circle" />
            ) : (
              <span className="avatar-circle">{(name || 'U')[0]}</span>
            )}
            <h2 style={{ margin: 0 }}>My Profile</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveProfileAndWanted();
            }}
          >
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Department / Field</label>
              <input
                className="input"
                placeholder="e.g., Computer Science, Design, Marketing"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Profile Photo URL (optional)</label>
              <input
                className="input"
                type="url"
                placeholder="https://..."
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Interests (comma-separated)</label>
              <input
                className="input"
                placeholder="e.g., Design, Guitar, Coding, Languages"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Welcoming Bio</label>
              <textarea
                className="textarea"
                rows={2}
                placeholder="Tell partners about your learning goals..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Optional Contact Handle (only shared if you choose)</label>
              <input
                className="input"
                placeholder="e.g., @yourhandle"
                value={contactHandle}
                onChange={(e) => setContactHandle(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-secondary">
              Save Profile
            </button>
          </form>
        </section>
      </div>

      {/* Separate Section: Skills I Can Teach */}
      <section style={{ marginTop: '36px' }}>
        <h2>Skills I Can Teach ({skills.length})</h2>
        {skills.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              You haven't published a skill yet. Add one above to start teaching!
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
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  Availability: {skill.availability}
                </span>
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button type="button" className="btn btn-outline" onClick={() => startEdit(skill)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => handleDelete(skill.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Separate Section: Skills I Want to Learn */}
      <section style={{ marginTop: '36px' }}>
        <h2>Skills I Want to Learn ({wantedList.length})</h2>
        <div className="card">
          <form onSubmit={handleAddWanted} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 240px' }}
              placeholder="Add a skill you want to learn (e.g., Acoustic Guitar, Figma)..."
              value={newWanted}
              onChange={(e) => setNewWanted(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add to Wishlist
            </button>
          </form>

          {wantedList.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Add skills you want to learn so our matching system can recommend the best partners!
            </p>
          ) : (
            <div className="badge-row">
              {wantedList.map((item) => (
                <span
                  key={item}
                  className="badge badge-teal"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => handleRemoveWanted(item)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'inherit',
                      cursor: 'pointer',
                      fontWeight: 700,
                      padding: 0
                    }}
                    aria-label={`Remove ${item}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
