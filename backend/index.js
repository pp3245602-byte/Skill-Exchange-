const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// GET /api/health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// GET /api/items (ordered by newest first)
app.get('/api/items', (_req, res) => {
  try {
    const items = db
      .prepare('SELECT id, title, category, level, description, mentor_name, created_at FROM items ORDER BY id DESC')
      .all();
    res.json(items);
  } catch (err) {
    console.error('Error fetching items:', err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

// POST /api/items
app.post('/api/items', (req, res) => {
  try {
    const { title, category, level, description, mentor_name } = req.body || {};

    if (typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: 'Validation failed: "title" is required and must be a non-empty string.' });
    }

    const cleanTitle = title.trim();
    const cleanCategory = typeof category === 'string' && category.trim() ? category.trim() : 'General';
    const cleanLevel = typeof level === 'string' && level.trim() ? level.trim() : 'Beginner';
    const cleanDescription = typeof description === 'string' ? description.trim() : '';
    const cleanMentor = typeof mentor_name === 'string' && mentor_name.trim() ? mentor_name.trim() : 'Community Member';

    const insertStmt = db.prepare(`
      INSERT INTO items (title, category, level, description, mentor_name)
      VALUES (?, ?, ?, ?, ?)
    `);

    const info = insertStmt.run(cleanTitle, cleanCategory, cleanLevel, cleanDescription, cleanMentor);
    const createdItem = db
      .prepare('SELECT id, title, category, level, description, mentor_name, created_at FROM items WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(createdItem);
  } catch (err) {
    console.error('Error creating item:', err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// DELETE /api/items/:id
app.delete('/api/items/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Validation failed: "id" must be a positive integer.' });
    }

    const info = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error('Error deleting item:', err);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

app.listen(PORT, () => {
  console.log(`Skill Exchange backend server listening on http://localhost:${PORT}`);
});
