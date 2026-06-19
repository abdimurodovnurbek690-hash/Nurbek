const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static fayllar
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));
app.use('/admin', express.static(path.join(__dirname, '../admin')));

// Root redirect
app.get('/', (req, res) => res.redirect('/frontend/index.html'));

// ===== HELPERS =====
function readJSON(file) {
  const fp = path.join(DATA_DIR, file);
  if (!fs.existsSync(fp)) return null;
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function writeJSON(file, data) {
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), 'utf8');
}

// Simple admin auth middleware
function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  const settings = readJSON('settings.json') || {};
  const validToken = settings.adminToken || 'bx_admin_token_2025';
  if (token !== validToken) return res.status(401).json({ error: 'Ruxsat yo\'q' });
  next();
}

// ===== NEWS ROUTES =====
const newsRouter = require('./routes/news');
app.use('/api/news', newsRouter);

// ===== DAILY ROUTES =====
const dailyRouter = require('./routes/daily');
app.use('/api/daily', dailyRouter);

// ===== SETTINGS ROUTES =====
const settingsRouter = require('./routes/settings');
app.use('/api/settings', settingsRouter);

// ===== AUTH ROUTE =====
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const settings = readJSON('settings.json') || {};
  const validUser = settings.adminUsername || 'admin';
  const validPass = settings.adminPassword || 'admin123';

  if (username === validUser && password === validPass) {
    res.json({
      success: true,
      token: settings.adminToken || 'bx_admin_token_2025',
      username
    });
  } else {
    res.status(401).json({ success: false, error: 'Login yoki parol noto\'g\'ri' });
  }
});

// ===== 404 =====
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint topilmadi' });
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server xatosi' });
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`✅ Bandixon server ishga tushdi: http://localhost:${PORT}`);
  console.log(`📰 Yangiliklar: http://localhost:${PORT}/api/news`);
  console.log(`🌤️  Kunlik: http://localhost:${PORT}/api/daily`);
  console.log(`🔐 Admin: http://localhost:${PORT}/admin/index.html`);
});

module.exports = app;
