const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { Server } = require('socket.io');
const User = require('./models/User');

const { MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET (see server/.env.example)');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);
app.use(express.json());

// Each campaign page joins its own room, so updates only reach its viewers
io.on('connection', (socket) => {
  socket.on('watch', (id) => socket.join(`campaign:${id}`));
  socket.on('unwatch', (id) => socket.leave(`campaign:${id}`));
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/campaigns', require('./routes/campaigns'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// In production the same server also serves the built React app
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id or value' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

async function createAdmin() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const email = ADMIN_EMAIL.toLowerCase();
  if (await User.exists({ email })) return;
  await User.create({ name: 'Admin', email, password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' });
  console.log('Admin account created');
}

mongoose
  .connect(MONGO_URI)
  .then(createAdmin)
  .then(() => server.listen(PORT, () => console.log(`FundRaise running on port ${PORT}`)))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
