import { useState } from 'react';
import { useApp } from '../store/AppContext';

const CATEGORIES = ['Technology', 'Design', 'Languages', 'Music', 'Arts & Crafts', 'Business', 'Other'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const FORMATS = ['Online', 'In-Person', 'Both'];

export default function MySkillsPage() {
  const {
    user,
    updateProfile,
    mySkills,
    addMySkill,
    updateMySkill,
    deleteMySkill,
    skillsWanted,
    addWantedSkill,
    removeWantedSkill
  } = useApp();

  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Technology');
  const [level, setLevel] = useState('Beginner');
  const [format, setFormat] = useState('Online');
  const [description, setDescription] = useState('');

  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');
  const [interestsText, setInterestsText] = useState((user?.interests || []).join(', '));
  const [bio, setBio] = useState(user?.bio || '');

  const [newWanted, setNewWanted] = useState('');
  const [notice, setNotice] = useState('');

  function resetSkillForm() {
    setEditingId(null);
    setTitle('');
    setCategory('Technology');
    setLevel('Beginner');
    setFormat('Online');
    setDescription('');
  }

  async function handleSkillSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    if (editingId) {
      updateMySkill(editingId, { title: title.trim(), category, level, format, description: description.trim() });
      setNotice('Skill updated!');
    } else {
      const created = await addMySkill({ title: title.trim(), category, level, format, description: description.trim() });
      setNotice(
        created?.apiId
          ? 'Added to "Skills I Can Teach" and saved to SQLite!'
          : 'Added to "Skills I Can Teach" (local mode).'
      );
    }
    resetSkillForm();
  }

  function handleProfileSubmit(e) {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      department: department.trim(),
      photoUrl: photoUrl.trim(),
      interests: interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      bio: bio.trim()
    });
    setNotice('Profile saved!');
  }

  function handleAddWanted(e) {
    e.preventDefault();
    if (!newWanted.trim()) return;
    addWantedSkill(newWanted.trim());
    setNewWanted('');
    setNotice('Added to "Skills I Want to Learn"!');
  }

  return (
    <main className="container section-pad">
      <h1>My Profile & Skill Management</h1>
      <p className="muted">
        Update your profile, manage <strong>Skills I Can Teach</strong>, and build your{' '}
        <strong>Skills I Want to Learn</strong> list.
      </p>

      {notice && <div className="alert">{notice}</div>}

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))' }}>
        <section className="card">
          <h2 style={{ margin: 0 }}>
            {editingId ? 'Edit Skill I Can Teach' : 'Add to "Skills I Can Teach"'}
          </h2>
          <form onSubmit={handleSkillSubmit}>
            <div className="form-group">
              <label className="form-label">Skill Name</label>
              <input
                className="input"
                required
                placeholder="e.g., Digital Illustration"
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
              <label className="form-label">Description</label>
              <textarea
                className="textarea"
                rows={3}
                required
                placeholder="How you will help learners..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Publish Skill'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetSkillForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {photoUrl ? (
              <img src={photoUrl} alt={name} className="avatar-circle" />
            ) : (
              <span className="avatar-circle">{(name || 'U')[0]}</span>
            )}
            <h2 style={{ margin: 0 }}>My Profile</h2>
          </div>
          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                className="input"
                placeholder="e.g., Computer Science"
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
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Short Bio</label>
              <textarea className="textarea" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-secondary">
              Save Profile
            </button>
          </form>
        </section>
      </div>

      <section style={{ marginTop: '34px' }}>
        <h2>Skills I Can Teach ({mySkills.length})</h2>
        {mySkills.length === 0 ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              No skills added yet. Use the form above to share your first skill!
            </p>
          </div>
        ) : (
          <div className="grid">
            {mySkills.map((s) => (
              <article key={s.id} className="card">
                <div className="badge-row">
                  <span className="badge badge-amber">{s.category}</span>
                  <span className="badge badge-teal">{s.level}</span>
                  <span className="badge">{s.format}</span>
                </div>
                <h3 style={{ margin: 0 }}>{s.title}</h3>
                <p className="muted" style={{ margin: 0 }}>
                  {s.description}
                </p>
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditingId(s.id);
                      setTitle(s.title);
                      setCategory(s.category);
                      setLevel(s.level);
                      setFormat(s.format);
                      setDescription(s.description);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={async () => {
                      await deleteMySkill(s.id);
                      setNotice('Skill deleted.');
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: '34px' }}>
        <h2>Skills I Want to Learn ({skillsWanted.length})</h2>
        <div className="card">
          <form onSubmit={handleAddWanted} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 240px' }}
              placeholder="Add a skill you want to learn..."
              value={newWanted}
              onChange={(e) => setNewWanted(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add to Wishlist
            </button>
          </form>
          <div className="badge-row">
            {skillsWanted.map((w) => (
              <span
                key={w}
                className="badge badge-teal"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
              >
                {w}
                <button
                  type="button"
                  onClick={() => removeWantedSkill(w)}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 700 }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
