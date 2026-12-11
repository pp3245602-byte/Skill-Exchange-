require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const { readDb, writeDb, generateId } = require('./store');
const {
  COOKIE_NAME,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  revokeToken,
  requireAuth,
  sanitizeUser
} = require('./auth');

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

// ---------------------------------------------------------------------------
// 1. PUBLIC ENDPOINTS (Pre-Login Skill Discovery - NO private data exposed)
// ---------------------------------------------------------------------------

app.get('/api/public/skills', (req, res) => {
  const db = readDb();
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString().trim();
  const level = (req.query.level || '').toString().trim();

  const publicSkills = db.skills
    .map((skill) => {
      const owner = db.users.find((u) => u.id === skill.userId);
      const firstName = owner ? owner.name.split(' ')[0] : 'Community Member';
      const userReviews = (db.reviews || []).filter((r) => r.toUserId === skill.userId);
      const avgRating = userReviews.length
        ? Number((userReviews.reduce((a, b) => a + b.rating, 0) / userReviews.length).toFixed(1))
        : null;
      return {
        id: skill.id,
        title: skill.title,
        category: skill.category,
        level: skill.level,
        format: skill.format,
        description: skill.description,
        mentorFirstName: firstName,
        mentorDepartment: owner?.department || 'Community',
        mentorPhotoUrl: owner?.photoUrl || '',
        avgRating,
        reviewCount: userReviews.length
      };
    })
    .filter((skill) => {
      const matchesQ =
        !q ||
        skill.title.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        skill.category.toLowerCase().includes(q);
      const matchesCat = !category || category === 'All' || skill.category === category;
      const matchesLevel =
        !level || level === 'All' || skill.level.toLowerCase().includes(level.toLowerCase());
      return matchesQ && matchesCat && matchesLevel;
    });

  const categories = ['All', ...Array.from(new Set(db.skills.map((s) => s.category)))];

  res.json({
    skills: publicSkills,
    categories,
    totalCount: db.skills.length
  });
});

// ---------------------------------------------------------------------------
// 2. AUTHENTICATION ENDPOINTS (Email+Password + Verification & Google OAuth)
// ---------------------------------------------------------------------------

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({
      error: 'Please provide your name, a valid email, and a password of at least 6 characters.'
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const verificationToken = crypto.randomBytes(20).toString('hex');

  const newUser = {
    id: generateId('user'),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    provider: 'email',
    verified: false,
    verificationToken,
    bio: '',
    skillsWanted: [],
    contactHandle: '',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({
    message: 'Account created! Please verify your email to activate your session.',
    requiresVerification: true,
    // Provided in local/dev mode so you can test verification without an SMTP server
    devVerificationToken: verificationToken
  });
});

app.post('/api/auth/verify-email', (req, res) => {
  const { token } = req.body || {};
  if (!token) {
    return res.status(400).json({ error: 'Verification token is required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.verificationToken === token);
  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired verification token.' });
  }

  user.verified = true;
  delete user.verificationToken;
  writeDb(db);

  const sessionToken = signSessionToken(user);
  setSessionCookie(res, sessionToken);

  res.json({
    message: 'Email verified! Welcome to Skill Exchange Platform.',
    user: sanitizeUser(user)
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (!user.verified) {
    return res.status(403).json({
      error: 'Your email is not verified yet. Please verify your email first.',
      requiresVerification: true,
      devVerificationToken: user.verificationToken
    });
  }

  const token = signSessionToken(user);
  setSessionCookie(res, token);

  res.json({ user: sanitizeUser(user) });
});

app.get('/api/auth/google/status', (req, res) => {
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  res.json({ configured });
});

app.get('/api/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/auth/google/callback';

  if (!clientId) {
    return res.status(501).json({
      error: 'Google OAuth credentials are not configured in .env. Use Demo Google Sign-In in development.'
    });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account'
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/auth/google/callback';

  if (!code || !clientId || !clientSecret) {
    return res.redirect(`${CLIENT_URL}/login?error=google_oauth_failed`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code.toString(),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return res.redirect(`${CLIENT_URL}/login?error=google_token_failed`);
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileRes.json();
    if (!profile.email) {
      return res.redirect(`${CLIENT_URL}/login?error=google_email_missing`);
    }

    const db = readDb();
    const normalizedEmail = profile.email.toLowerCase();
    let user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      user = {
        id: generateId('user'),
        name: profile.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        passwordHash: null,
        provider: 'google',
        verified: true,
        bio: '',
        skillsWanted: [],
        contactHandle: '',
        createdAt: new Date().toISOString()
      };
      db.users.push(user);
      writeDb(db);
    } else if (!user.verified) {
      user.verified = true;
      writeDb(db);
    }

    const sessionToken = signSessionToken(user);
    setSessionCookie(res, sessionToken);
    res.redirect(`${CLIENT_URL}/dashboard`);
  } catch {
    res.redirect(`${CLIENT_URL}/login?error=google_oauth_error`);
  }
});

// Local development Google sign-in fallback when GOOGLE_CLIENT_ID is not set
app.post('/api/auth/google/demo', (req, res) => {
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(400).json({ error: 'Use live Google OAuth endpoint when configured.' });
  }

  const { name, email } = req.body || {};
  const demoEmail = (email || 'alex.learner@gmail.com').trim().toLowerCase();
  const demoName = (name || 'Alex Rivera').trim();

  const db = readDb();
  let user = db.users.find((u) => u.email.toLowerCase() === demoEmail);

  if (!user) {
    user = {
      id: generateId('user'),
      name: demoName,
      email: demoEmail,
      passwordHash: null,
      provider: 'google',
      verified: true,
      bio: 'Curious learner excited to share what I know and pick up new skills!',
      skillsWanted: ['UI Design & Figma Basics'],
      contactHandle: '',
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    writeDb(db);
  }

  const token = signSessionToken(user);
  setSessionCookie(res, token);
  res.json({ user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    revokeToken(token);
  }
  clearSessionCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

// ---------------------------------------------------------------------------
// 3. PROTECTED MEMBER ENDPOINTS (Strict requireAuth Guard)
// ---------------------------------------------------------------------------

function computeSkillMatches(db, currentUser) {
  const wanted = (currentUser.skillsWanted || []).map((s) => s.toLowerCase());
  const interests = (currentUser.interests || []).map((s) => s.toLowerCase());
  const myOffered = db.skills
    .filter((s) => s.userId === currentUser.id)
    .map((s) => s.title.toLowerCase());

  const otherUsers = db.users.filter((u) => u.id !== currentUser.id && u.verified);

  return otherUsers
    .map((u) => {
      const offered = db.skills.filter((s) => s.userId === u.id);
      const uWanted = (u.skillsWanted || []).map((s) => s.toLowerCase());
      const reasons = [];
      let score = 0;

      offered.forEach((s) => {
        const titleLow = s.title.toLowerCase();
        const catLow = s.category.toLowerCase();
        if (wanted.some((w) => titleLow.includes(w) || w.includes(titleLow))) {
          score += 3;
          reasons.push(`Teaches "${s.title}" (on your wishlist)`);
        } else if (interests.some((i) => titleLow.includes(i) || catLow.includes(i))) {
          score += 1;
          reasons.push(`Matches your interest in ${s.category}`);
        }
      });

      myOffered.forEach((mine) => {
        if (uWanted.some((w) => mine.includes(w) || w.includes(mine))) {
          score += 2;
          reasons.push(`Wants to learn "${mine}"`);
        }
      });

      const userReviews = (db.reviews || []).filter((r) => r.toUserId === u.id);
      const avgRating = userReviews.length
        ? Number((userReviews.reduce((a, b) => a + b.rating, 0) / userReviews.length).toFixed(1))
        : null;

      return {
        id: u.id,
        name: u.name,
        department: u.department || 'Community',
        photoUrl: u.photoUrl || '',
        bio: u.bio || 'Excited to share skills and learn together!',
        skillsOffered: offered,
        skillsWanted: u.skillsWanted || [],
        avgRating,
        reviewCount: userReviews.length,
        matchScore: score,
        matchReasons: Array.from(new Set(reasons))
      };
    })
    .filter((m) => m.skillsOffered.length > 0)
    .sort((a, b) => b.matchScore - a.matchScore);
}

app.get('/api/member/dashboard', requireAuth, (req, res) => {
  const db = readDb();
  const mySkills = db.skills.filter((s) => s.userId === req.user.id);
  const featuredSkills = db.skills
    .filter((s) => s.userId !== req.user.id)
    .slice(0, 4)
    .map((skill) => {
      const owner = db.users.find((u) => u.id === skill.userId);
      return {
        ...skill,
        partnerName: owner ? owner.name : 'Community Member',
        partnerDepartment: owner?.department || 'Community'
      };
    });

  const pendingIncoming = db.requests.filter(
    (r) => r.toUserId === req.user.id && r.status === 'pending'
  ).length;

  const activeConnections = db.requests.filter(
    (r) => (r.fromUserId === req.user.id || r.toUserId === req.user.id) && r.status === 'accepted'
  ).length;

  const completedExchanges = db.requests.filter(
    (r) => (r.fromUserId === req.user.id || r.toUserId === req.user.id) && r.status === 'completed'
  ).length;

  const matches = computeSkillMatches(db, req.user).slice(0, 3);

  res.json({
    user: sanitizeUser(req.user),
    mySkillsCount: mySkills.length,
    skillsLearnedCount: completedExchanges,
    pendingIncoming,
    activeConnections,
    completedExchanges,
    matches,
    featuredSkills
  });
});

app.get('/api/member/matches', requireAuth, (req, res) => {
  const db = readDb();
  const matches = computeSkillMatches(db, req.user);
  res.json({ matches });
});

app.put('/api/member/profile', requireAuth, (req, res) => {
  const { name, department, photoUrl, interests, bio, skillsWanted, contactHandle } = req.body || {};
  const db = readDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  if (typeof name === 'string' && name.trim()) user.name = name.trim();
  if (typeof department === 'string') user.department = department.trim();
  if (typeof photoUrl === 'string') user.photoUrl = photoUrl.trim();
  if (Array.isArray(interests)) {
    user.interests = interests.map((s) => s.trim()).filter(Boolean);
  }
  if (typeof bio === 'string') user.bio = bio.trim();
  if (Array.isArray(skillsWanted)) {
    user.skillsWanted = skillsWanted.map((s) => s.trim()).filter(Boolean);
  }
  if (typeof contactHandle === 'string') user.contactHandle = contactHandle.trim();

  writeDb(db);
  res.json({ user: sanitizeUser(user) });
});

// User's own shared skills CRUD
app.get('/api/member/my-skills', requireAuth, (req, res) => {
  const db = readDb();
  const skills = db.skills.filter((s) => s.userId === req.user.id);
  res.json({ skills });
});

app.post('/api/member/my-skills', requireAuth, (req, res) => {
  const { title, category, level, format, availability, description } = req.body || {};
  if (!title?.trim() || !category?.trim() || !description?.trim()) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }

  const db = readDb();
  const newSkill = {
    id: generateId('skill'),
    userId: req.user.id,
    title: title.trim(),
    category: category.trim(),
    level: level || 'Beginner Friendly',
    format: format || 'Online',
    availability: availability?.trim() || 'Flexible',
    description: description.trim(),
    createdAt: new Date().toISOString()
  };

  db.skills.unshift(newSkill);
  writeDb(db);
  res.status(201).json({ skill: newSkill });
});

app.put('/api/member/my-skills/:id', requireAuth, (req, res) => {
  const db = readDb();
  const skill = db.skills.find((s) => s.id === req.params.id && s.userId === req.user.id);
  if (!skill) return res.status(404).json({ error: 'Skill not found.' });

  const { title, category, level, format, availability, description } = req.body || {};
  if (title?.trim()) skill.title = title.trim();
  if (category?.trim()) skill.category = category.trim();
  if (level) skill.level = level;
  if (format) skill.format = format;
  if (typeof availability === 'string') skill.availability = availability.trim() || 'Flexible';
  if (description?.trim()) skill.description = description.trim();

  writeDb(db);
  res.json({ skill });
});

app.delete('/api/member/my-skills/:id', requireAuth, (req, res) => {
  const db = readDb();
  const index = db.skills.findIndex((s) => s.id === req.params.id && s.userId === req.user.id);
  if (index === -1) return res.status(404).json({ error: 'Skill not found.' });

  db.skills.splice(index, 1);
  writeDb(db);
  res.json({ message: 'Skill removed.' });
});

// Partner search & filtering
app.get('/api/member/partners', requireAuth, (req, res) => {
  const db = readDb();
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString().trim();
  const level = (req.query.level || '').toString().trim();
  const format = (req.query.format || '').toString().trim();

  const otherUsers = db.users.filter((u) => u.id !== req.user.id && u.verified);

  const buildPartnerCard = (u) => {
    const userSkills = db.skills.filter((s) => s.userId === u.id);
    const userReviews = (db.reviews || []).filter((r) => r.toUserId === u.id);
    const avgRating = userReviews.length
      ? Number((userReviews.reduce((a, b) => a + b.rating, 0) / userReviews.length).toFixed(1))
      : null;
    return {
      id: u.id,
      name: u.name,
      department: u.department || 'Community',
      photoUrl: u.photoUrl || '',
      interests: u.interests || [],
      bio: u.bio || 'Excited to share skills and learn together!',
      skillsWanted: u.skillsWanted || [],
      skillsOffered: userSkills,
      avgRating,
      reviewCount: userReviews.length,
      reviews: userReviews.slice(0, 3)
    };
  };

  const partners = otherUsers
    .map(buildPartnerCard)
    .filter((partner) => {
      if (partner.skillsOffered.length === 0) return false;

      const matchesQ =
        !q ||
        partner.name.toLowerCase().includes(q) ||
        partner.bio.toLowerCase().includes(q) ||
        partner.skillsOffered.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        );

      const matchesSkillFilters = partner.skillsOffered.some((s) => {
        const catOk = !category || category === 'All' || s.category === category;
        const levelOk = !level || level === 'All' || s.level === level;
        const fmtOk =
          !format || format === 'All' || s.format === format || s.format === 'Both';
        return catOk && levelOk && fmtOk;
      });

      return matchesQ && matchesSkillFilters;
    });

  // Helpful suggestions when no exact matches are found
  const suggestions =
    partners.length === 0
      ? otherUsers
          .map(buildPartnerCard)
          .filter((p) => p.skillsOffered.length > 0)
          .slice(0, 3)
      : [];

  res.json({ partners, suggestions });
});

// Exchange requests & post-acceptance contact sharing
app.get('/api/member/requests', requireAuth, (req, res) => {
  const db = readDb();
  const myRequests = db.requests
    .filter((r) => r.fromUserId === req.user.id || r.toUserId === req.user.id)
    .map((r) => {
      const fromUser = db.users.find((u) => u.id === r.fromUserId);
      const toUser = db.users.find((u) => u.id === r.toUserId);
      const isSender = r.fromUserId === req.user.id;
      const partner = isSender ? toUser : fromUser;
      const partnerSharedContact = isSender ? r.toSharedContact : r.fromSharedContact;
      const iSharedContact = isSender ? r.fromSharedContact : r.toSharedContact;

      return {
        ...r,
        direction: isSender ? 'outgoing' : 'incoming',
        partner: partner
          ? {
              id: partner.id,
              name: partner.name,
              bio: partner.bio,
              contactInfo:
                r.status === 'accepted' && partnerSharedContact
                  ? partner.contactHandle || partner.email
                  : null
            }
          : null,
        iSharedContact
      };
    });

  res.json({ requests: myRequests });
});

app.post('/api/member/requests', requireAuth, (req, res) => {
  const { toUserId, skillTitle, message } = req.body || {};
  if (!toUserId || toUserId === req.user.id) {
    return res.status(400).json({ error: 'Valid partner ID is required.' });
  }

  const db = readDb();
  const partner = db.users.find((u) => u.id === toUserId && u.verified);
  if (!partner) return res.status(404).json({ error: 'Partner not found.' });

  const existing = db.requests.find(
    (r) =>
      ((r.fromUserId === req.user.id && r.toUserId === toUserId) ||
        (r.fromUserId === toUserId && r.toUserId === req.user.id)) &&
      r.status !== 'declined'
  );

  if (existing) {
    return res.status(409).json({
      error: 'You already have an active or pending exchange request with this partner.'
    });
  }

  const newRequest = {
    id: generateId('req'),
    fromUserId: req.user.id,
    toUserId,
    skillTitle: skillTitle || 'Skill Exchange',
    introMessage: message?.trim() || "Hi! I'd love to exchange skills with you.",
    status: 'pending',
    fromSharedContact: false,
    toSharedContact: false,
    createdAt: new Date().toISOString()
  };

  db.requests.unshift(newRequest);
  writeDb(db);
  res.status(201).json({ request: newRequest });
});

app.patch('/api/member/requests/:id', requireAuth, (req, res) => {
  const { status } = req.body || {};
  if (!['accepted', 'declined', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Status must be accepted, declined, or completed.' });
  }

  const db = readDb();
  const request = db.requests.find((r) => {
    if (r.id !== req.params.id) return false;
    if (status === 'completed') {
      return r.status === 'accepted' && (r.fromUserId === req.user.id || r.toUserId === req.user.id);
    }
    return r.toUserId === req.user.id;
  });
  if (!request) return res.status(404).json({ error: 'Request not found.' });

  request.status = status;

  if (status === 'accepted') {
    db.messages.push({
      id: generateId('msg'),
      requestId: request.id,
      senderId: req.user.id,
      senderName: req.user.name,
      text: `Accepted the skill exchange for "${request.skillTitle}"! Looking forward to learning together.`,
      createdAt: new Date().toISOString()
    });
  }

  writeDb(db);
  res.json({ request });
});

app.patch('/api/member/requests/:id/share-contact', requireAuth, (req, res) => {
  const { share } = req.body || {};
  const db = readDb();
  const request = db.requests.find(
    (r) =>
      r.id === req.params.id &&
      ['accepted', 'completed'].includes(r.status) &&
      (r.fromUserId === req.user.id || r.toUserId === req.user.id)
  );
  if (!request) {
    return res.status(404).json({ error: 'Accepted exchange request not found.' });
  }

  if (request.fromUserId === req.user.id) {
    request.fromSharedContact = Boolean(share);
  } else {
    request.toSharedContact = Boolean(share);
  }

  writeDb(db);
  res.json({ request });
});

// Built-in in-app messaging for accepted/completed exchange requests
app.get('/api/member/messages/:requestId', requireAuth, (req, res) => {
  const db = readDb();
  const request = db.requests.find(
    (r) =>
      r.id === req.params.requestId &&
      ['accepted', 'completed'].includes(r.status) &&
      (r.fromUserId === req.user.id || r.toUserId === req.user.id)
  );
  if (!request) {
    return res.status(403).json({ error: 'Messaging is available after an exchange is accepted.' });
  }

  const messages = db.messages.filter((m) => m.requestId === request.id);
  res.json({ messages });
});

app.post('/api/member/messages/:requestId', requireAuth, (req, res) => {
  const { text } = req.body || {};
  if (!text?.trim()) {
    return res.status(400).json({ error: 'Message text cannot be empty.' });
  }

  const db = readDb();
  const request = db.requests.find(
    (r) =>
      r.id === req.params.requestId &&
      ['accepted', 'completed'].includes(r.status) &&
      (r.fromUserId === req.user.id || r.toUserId === req.user.id)
  );
  if (!request) {
    return res.status(403).json({ error: 'Messaging is available after an exchange is accepted.' });
  }

  const msg = {
    id: generateId('msg'),
    requestId: request.id,
    senderId: req.user.id,
    senderName: req.user.name,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  db.messages.push(msg);
  writeDb(db);
  res.status(201).json({ message: msg });
});

// Ratings & Reviews for completed exchanges
app.get('/api/member/reviews', requireAuth, (req, res) => {
  const db = readDb();
  res.json({ reviews: db.reviews || [] });
});

app.post('/api/member/reviews', requireAuth, (req, res) => {
  const { requestId, rating, comment } = req.body || {};
  const numericRating = Number(rating);
  if (!requestId || !numericRating || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Valid completed exchange and 1–5 star rating required.' });
  }

  const db = readDb();
  const request = db.requests.find(
    (r) =>
      r.id === requestId &&
      r.status === 'completed' &&
      (r.fromUserId === req.user.id || r.toUserId === req.user.id)
  );
  if (!request) {
    return res.status(404).json({ error: 'Completed exchange not found.' });
  }

  const toUserId = request.fromUserId === req.user.id ? request.toUserId : request.fromUserId;
  db.reviews = db.reviews || [];
  const existing = db.reviews.find(
    (rv) => rv.requestId === requestId && rv.fromUserId === req.user.id
  );
  if (existing) {
    return res.status(409).json({ error: 'You have already rated this exchange.' });
  }

  const newReview = {
    id: generateId('rev'),
    requestId,
    toUserId,
    fromUserId: req.user.id,
    fromUserName: req.user.name,
    skillTitle: request.skillTitle,
    rating: numericRating,
    comment: (comment || '').trim(),
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(newReview);
  writeDb(db);
  res.status(201).json({ review: newReview });
});

// Serve built client in production if present
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Skill Exchange Platform server running on http://localhost:${PORT}`);
});
