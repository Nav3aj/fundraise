const jwt = require('jsonwebtoken');

// Reads the token if present; returns null when missing or invalid
function readUser(req) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// requireRole() = any logged-in user, requireRole('admin') = only admins
const requireRole = (...roles) => (req, res, next) => {
  req.user = readUser(req);
  if (!req.user) return res.status(401).json({ message: 'Please log in' });
  if (roles.length && !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You are not allowed to do this' });
  }
  next();
};

// Passes errors from async routes to the error handler
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

module.exports = { readUser, requireRole, wrap };
