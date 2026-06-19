const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '../data/news.json');

function getNews() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveNews(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Admin auth check
function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || token !== (process.env.ADMIN_TOKEN || 'bx_admin_token_2025')) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }
  next();
}

// GET /api/news — barcha yangiliklar
router.get('/', (req, res) => {
  let news = getNews();
  const { category, limit, search } = req.query;
  if (category && category !== 'all') news = news.filter(n => n.category === category);
  if (search) news = news.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.summary.toLowerCase().includes(search.toLowerCase())
  );
  if (limit) news = news.slice(0, parseInt(limit));
  res.json(news);
});

// GET /api/news/:id — bitta yangilik
router.get('/:id', (req, res) => {
  const news = getNews();
  const item = news.find(n => n.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Yangilik topilmadi' });

  // Ko'rishlar sonini oshirish
  item.views = (item.views || 0) + 1;
  saveNews(news);
  res.json(item);
});

// POST /api/news — yangi yangilik qo'shish (admin)
router.post('/', adminAuth, (req, res) => {
  const { title, category, summary, content, emoji, author } = req.body;
  if (!title || !category || !summary) {
    return res.status(400).json({ error: 'title, category va summary majburiy' });
  }
  const news = getNews();
  const newItem = {
    id: Date.now(),
    title: title.trim(),
    category: category.trim(),
    summary: summary.trim(),
    content: content?.trim() || '',
    emoji: emoji || '📰',
    author: author?.trim() || 'Bandixon Tahririyati',
    date: new Date().toISOString().split('T')[0],
    views: 0
  };
  news.unshift(newItem);
  saveNews(news);
  res.status(201).json({ success: true, data: newItem });
});

// PUT /api/news/:id — tahrirlash (admin)
router.put('/:id', adminAuth, (req, res) => {
  const news = getNews();
  const idx = news.findIndex(n => n.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Yangilik topilmadi' });

  const { title, category, summary, content, emoji, author } = req.body;
  news[idx] = {
    ...news[idx],
    ...(title && { title: title.trim() }),
    ...(category && { category: category.trim() }),
    ...(summary && { summary: summary.trim() }),
    ...(content !== undefined && { content: content.trim() }),
    ...(emoji && { emoji }),
    ...(author && { author: author.trim() }),
    updatedAt: new Date().toISOString()
  };
  saveNews(news);
  res.json({ success: true, data: news[idx] });
});

// DELETE /api/news/:id — o'chirish (admin)
router.delete('/:id', adminAuth, (req, res) => {
  let news = getNews();
  const exists = news.some(n => n.id === parseInt(req.params.id));
  if (!exists) return res.status(404).json({ error: 'Yangilik topilmadi' });
  news = news.filter(n => n.id !== parseInt(req.params.id));
  saveNews(news);
  res.json({ success: true, message: 'Yangilik o\'chirildi' });
});

module.exports = router;
