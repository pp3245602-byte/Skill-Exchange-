const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const SEED_DATA = {
  users: [
    {
      id: 'user-maya',
      name: 'Maya Lin',
      email: 'maya@example.com',
      passwordHash: null,
      provider: 'google',
      verified: true,
      department: 'Product Design',
      photoUrl: '',
      interests: ['UI/UX', 'Illustration', 'Acoustic Music'],
      bio: 'UI/UX designer who loves watercolor sketching and helping beginners build confidence in design.',
      skillsWanted: ['Acoustic Guitar', 'Conversational Spanish'],
      contactHandle: '@mayalin.design',
      createdAt: '2026-12-01T10:00:00.000Z'
    },
    {
      id: 'user-arjun',
      name: 'Arjun Patel',
      email: 'arjun@example.com',
      passwordHash: null,
      provider: 'google',
      verified: true,
      department: 'Computer Science',
      photoUrl: '',
      interests: ['Web Apps', 'Coffee', 'Public Speaking'],
      bio: 'Full-stack developer & home barista. Always excited to trade coding tips for creative hobbies!',
      skillsWanted: ['Watercolor Sketching', 'Public Speaking'],
      contactHandle: 'arjun.patel@example.com',
      createdAt: '2026-12-02T10:00:00.000Z'
    },
    {
      id: 'user-sofia',
      name: 'Sofia Alvarez',
      email: 'sofia@example.com',
      passwordHash: null,
      provider: 'google',
      verified: true,
      department: 'Arts & Humanities',
      photoUrl: '',
      interests: ['Languages', 'Guitar', 'Storytelling'],
      bio: 'Bilingual storyteller and acoustic guitarist. Every expert was once a curious beginner!',
      skillsWanted: ['UI Design & Figma Basics', 'Python for Everyday Automation'],
      contactHandle: '@sofia.strums',
      createdAt: '2026-12-03T10:00:00.000Z'
    },
    {
      id: 'user-noah',
      name: 'Noah Kim',
      email: 'noah@example.com',
      passwordHash: null,
      provider: 'google',
      verified: true,
      department: 'Data Analytics',
      photoUrl: '',
      interests: ['Automation', 'Baking', 'Photography'],
      bio: 'Data analyst & sourdough baker who believes learning is best when shared with a partner.',
      skillsWanted: ['Photography', 'UI Design & Figma Basics'],
      contactHandle: '@noahbakes',
      createdAt: '2026-12-04T10:00:00.000Z'
    }
  ],
  skills: [
    {
      id: 'skill-1',
      userId: 'user-maya',
      title: 'UI Design & Figma Basics',
      category: 'Design',
      level: 'Beginner',
      format: 'Online',
      availability: 'Weekends & Tue evenings',
      description: 'Learn layout fundamentals, color harmony, and interactive prototyping in Figma from scratch.',
      createdAt: '2026-12-01T11:00:00.000Z'
    },
    {
      id: 'skill-2',
      userId: 'user-maya',
      title: 'Expressive Watercolor Sketching',
      category: 'Arts & Crafts',
      level: 'Beginner',
      format: 'Online',
      availability: 'Sunday mornings',
      description: 'Relaxed, step-by-step watercolor sessions—no prior drawing experience required.',
      createdAt: '2026-12-01T11:30:00.000Z'
    },
    {
      id: 'skill-3',
      userId: 'user-arjun',
      title: 'JavaScript & React Foundations',
      category: 'Technology',
      level: 'Intermediate',
      format: 'Online',
      availability: 'Weekday evenings',
      description: 'Build your first interactive web app with clean components, state management, and API calls.',
      createdAt: '2026-12-02T11:00:00.000Z'
    },
    {
      id: 'skill-4',
      userId: 'user-sofia',
      title: 'Conversational Spanish',
      category: 'Languages',
      level: 'Beginner',
      format: 'Online',
      availability: 'Flexible afternoons',
      description: 'Practice everyday Spanish through friendly 30-minute conversations and real-life scenarios.',
      createdAt: '2026-12-03T11:00:00.000Z'
    },
    {
      id: 'skill-5',
      userId: 'user-sofia',
      title: 'Acoustic Guitar Chords & Rhythm',
      category: 'Music',
      level: 'Beginner',
      format: 'Both',
      availability: 'Saturdays',
      description: 'Master your first 6 chords and strum along to your favorite songs with confidence.',
      createdAt: '2026-12-03T12:00:00.000Z'
    },
    {
      id: 'skill-6',
      userId: 'user-noah',
      title: 'Python for Everyday Automation',
      category: 'Technology',
      level: 'Advanced',
      format: 'Online',
      availability: 'Wed & Thu evenings',
      description: 'Automate spreadsheets, file organization, and daily tasks using clear, readable Python.',
      createdAt: '2026-12-04T11:00:00.000Z'
    }
  ],
  requests: [],
  messages: [],
  reviews: [
    {
      id: 'rev-1',
      toUserId: 'user-maya',
      fromUserId: 'user-arjun',
      fromUserName: 'Arjun Patel',
      skillTitle: 'UI Design & Figma Basics',
      rating: 5,
      comment: 'Maya explains layout and spacing so clearly—I built my first clean wireframe in one session!',
      createdAt: '2026-12-05T15:00:00.000Z'
    },
    {
      id: 'rev-2',
      toUserId: 'user-sofia',
      fromUserId: 'user-maya',
      fromUserName: 'Maya Lin',
      skillTitle: 'Acoustic Guitar Chords & Rhythm',
      rating: 5,
      comment: 'Super patient and encouraging! Made learning my first chords feel fun and achievable.',
      createdAt: '2026-12-06T16:00:00.000Z'
    }
  ],
  revokedTokens: []
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function generateId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

module.exports = {
  readDb,
  writeDb,
  generateId
};
