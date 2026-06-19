const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '../data/daily.json');

function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || token !== (process.env.ADMIN_TOKEN || 'bx_admin_token_2025')) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }
  next();
}

// GET /api/daily — kunlik ma'lumot
router.get('/', (req, res) => {
  if (!fs.existsSync(DATA_FILE)) {
    return res.json({
      title: "Bugungi ma'lumot",
      category: "Umumiy",
      date: new Date().toISOString().split('T')[0],
      content: "Bugun yangi ma'lumot qo'shilmagan.",
      author: "Tahririyat",
      readTime: "1 daqiqa"
    });
  }
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  res.json(data);
});

// PUT /api/daily — kunlik ma'lumotni yangilash (admin)
router.put('/', adminAuth, (req, res) => {
  const { title, category, content, author, readTime } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'title va content majburiy' });
  }
  const data = {
    title: title.trim(),
    category: category?.trim() || 'Umumiy',
    content: content.trim(),
    author: author?.trim() || 'Tahririyat',
    readTime: readTime?.trim() || '3 daqiqa',
    date: new Date().toISOString().split('T')[0]
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  res.json({ success: true, data });
});

module.exports = router;
