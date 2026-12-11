const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for better concurrent read/write behavior
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    level TEXT NOT NULL DEFAULT 'Beginner',
    description TEXT NOT NULL DEFAULT '',
    mentor_name TEXT NOT NULL DEFAULT 'Community Member',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const rowCount = db.prepare('SELECT COUNT(*) AS count FROM items').get().count;

if (rowCount === 0) {
  const insertSeed = db.prepare(`
    INSERT INTO items (title, category, level, description, mentor_name)
    VALUES (@title, @category, @level, @description, @mentor_name)
  `);

  const seedItems = [
    {
      title: 'React Hooks & State Architecture',
      category: 'Tech',
      level: 'Intermediate',
      description: 'Learn custom hooks, Context API patterns, and component state design through live pair-coding sessions.',
      mentor_name: 'Aarav Sharma',
    },
    {
      title: 'UI/UX Wireframing & Figma Systems',
      category: 'Design',
      level: 'Beginner',
      description: 'Build clean design tokens, responsive auto-layout frames, and interactive prototypes from scratch.',
      mentor_name: 'Maya Lin',
    },
  ];

  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      insertSeed.run(row);
    }
  });

  insertMany(seedItems);
}

module.exports = db;
