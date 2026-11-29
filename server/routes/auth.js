const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { wrap } = require('../auth');

const session = (user) => ({
  token: jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: user.id, name: user.name, role: user.role }
});

router.post('/register', wrap(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });
  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  // Admin can never be chosen from the sign-up form
  const user = await User.create({
    name, email,
    password: await bcrypt.hash(password, 10),
    role: role === 'creator' ? 'creator' : 'supporter'
  });
  res.status(201).json(session(user));
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = typeof email === 'string' && (await User.findOne({ email: email.trim().toLowerCase() }));
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
}));

module.exports = router;
