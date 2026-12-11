const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { readDb, writeDb } = require('./store');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-skill-exchange-secret-key';
const COOKIE_NAME = 'sep_session';

function signSessionToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      jti
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });
}

function revokeToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded?.jti) return;
    const db = readDb();
    if (!db.revokedTokens.includes(decoded.jti)) {
      db.revokedTokens.push(decoded.jti);
      writeDb(db);
    }
  } catch {
    // Ignore invalid/expired tokens on logout
  }
}

function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = readDb();

    if (decoded.jti && db.revokedTokens.includes(decoded.jti)) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Session has been logged out. Please log in again.' });
    }

    const user = db.users.find((u) => u.id === decoded.sub);
    if (!user) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Account not found. Please log in again.' });
    }

    if (!user.verified) {
      return res.status(403).json({ error: 'Please verify your email before accessing member features.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider,
    verified: user.verified,
    department: user.department || '',
    photoUrl: user.photoUrl || '',
    interests: user.interests || [],
    bio: user.bio || '',
    skillsWanted: user.skillsWanted || [],
    contactHandle: user.contactHandle || '',
    createdAt: user.createdAt
  };
}

module.exports = {
  COOKIE_NAME,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  revokeToken,
  requireAuth,
  sanitizeUser
};
