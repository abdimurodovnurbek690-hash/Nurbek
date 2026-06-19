const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '../data/settings.json');

function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || token !== (process.env.ADMIN_TOKEN || 'bx_admin_token_2025')) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }
  next();
}

function getSettings() {
  if (!fs.existsSync(DATA_FILE)) return {};
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// GET /api/settings/public — faqat ommaviy sozlamalar
router.get('/public', (req, res) => {
  const s = getSettings();
  res.json({
    siteName: s.siteName || 'Bandixon Himoya',
    siteDesc: s.siteDesc || '',
    telegram: s.telegram || '',
    weatherCity: s.weatherCity || 'Bandixon'
  });
});

// PUT /api/settings — sozlamalarni yangilash (admin)
router.put('/', adminAuth, (req, res) => {
  const current = getSettings();
  const { siteName, siteDesc, telegram, weatherCity, weatherApiKey, adminUsername, adminPassword } = req.body;
  const updated = {
    ...current,
    ...(siteName && { siteName }),
    ...(siteDesc !== undefined && { siteDesc }),
    ...(telegram && { telegram }),
    ...(weatherCity && { weatherCity }),
    ...(weatherApiKey !== undefined && { weatherApiKey }),
    ...(adminUsername && { adminUsername }),
    ...(adminPassword && { adminPassword })
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(updated, null, 2), 'utf8');
  res.json({ success: true });
});

module.exports = router;
