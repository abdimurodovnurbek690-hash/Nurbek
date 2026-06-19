const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/admin', express.static(path.join(__dirname, '../admin')));

// ===== DATA FAYLLARINI TEKSHIRISH =====
function ensureDataFiles() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

    const defaults = {
        'news.json': [],
        'documents.json': [],
        'seminars.json': [],
        'monitoring.json': [],
        'gallery.json': [],
        'murojaatlar.json': [],
        'settings.json': {
            siteName: "Bandixon tumani O'simliklar karantini va himoyasi bo'limi",
            phone: "+998 95 870 21 22",
            email: "bandixon.himoya@mail.uz",
            address: "Bandixon tumani, Navoiy viloyati",
            workingHours: "Du-Ju: 9:00 - 18:00"
        },
        'daily_info.json': []
    };

    for (const [file, def] of Object.entries(defaults)) {
        const filePath = path.join(DATA_DIR, file);
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify(def, null, 2));
        }
    }
}

function readData(file) {
    try {
        return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    } catch { return []; }
}

function writeData(file, data) {
    fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

// ===== AUTH MIDDLEWARE =====
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'bandixon2026';
const sessions = new Set();

function requireAuth(req, res, next) {
    const token = req.headers['x-auth-token'] || req.query.token;
    if (!token || !sessions.has(token)) {
        return res.status(401).json({ error: 'Ruxsat yo\'q. Iltimos, tizimga kiring.' });
    }
    next();
}

// ===== AUTH ROUTES =====
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        const token = 'tok_' + Date.now() + '_' + Math.random().toString(36).slice(2);
        sessions.add(token);
        res.json({ success: true, token });
    } else {
        res.status(401).json({ error: 'Noto\'g\'ri login yoki parol' });
    }
});

app.post('/api/admin/logout', (req, res) => {
    const token = req.headers['x-auth-token'];
    sessions.delete(token);
    res.json({ success: true });
});

// ===== PUBLIC API =====

// Yangiliklar
app.get('/api/news', (req, res) => {
    let news = readData('news.json');
    const { limit, category } = req.query;
    if (category) news = news.filter(n => n.category === category);
    news.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (limit) news = news.slice(0, parseInt(limit));
    res.json(news);
});

app.get('/api/news/:id', (req, res) => {
    const news = readData('news.json');
    const item = news.find(n => n.id == req.params.id);
    if (!item) return res.status(404).json({ error: 'Topilmadi' });
    res.json(item);
});

// Hujjatlar
app.get('/api/documents', (req, res) => {
    let docs = readData('documents.json');
    const { type } = req.query;
    if (type) docs = docs.filter(d => d.type === type);
    res.json(docs);
});

// Seminarlar
app.get('/api/seminars', (req, res) => {
    let sems = readData('seminars.json');
    const { status } = req.query;
    if (status) sems = sems.filter(s => s.status === status);
    res.json(sems);
});

// Monitoring
app.get('/api/monitoring', (req, res) => {
    res.json(readData('monitoring.json'));
});

// Galereya
app.get('/api/gallery', (req, res) => {
    let gallery = readData('gallery.json');
    const { category } = req.query;
    if (category) gallery = gallery.filter(g => g.category === category);
    res.json(gallery);
});

// Sozlamalar
app.get('/api/settings', (req, res) => {
    res.json(readData('settings.json'));
});

// Kunlik ma'lumot
app.get('/api/daily-info', (req, res) => {
    const list = readData('daily_info.json');
    if (!list.length) return res.json(null);
    const today = new Date().toISOString().slice(0, 10);
    const todayItem = list.find(i => i.date === today);
    res.json(todayItem || list[list.length - 1]);
});

// Statistika
app.get('/api/stats', (req, res) => {
    res.json({
        news: readData('news.json').length,
        documents: readData('documents.json').length,
        seminars: readData('seminars.json').length,
        gallery: readData('gallery.json').length,
        murojaatlar: readData('murojaatlar.json').length
    });
});

// Murojaat yuborish
app.post('/api/murojaat', (req, res) => {
    const list = readData('murojaatlar.json');
    const newItem = {
        id: Date.now(),
        ...req.body,
        status: 'yangi',
        createdAt: new Date().toISOString()
    };
    list.push(newItem);
    writeData('murojaatlar.json', list);
    res.json({ success: true, id: newItem.id });
});

// ===== ADMIN API =====

// Yangilik qo'shish/tahrirlash/o'chirish
app.get('/api/admin/news', requireAuth, (req, res) => res.json(readData('news.json')));

app.post('/api/admin/news', requireAuth, (req, res) => {
    const list = readData('news.json');
    const item = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
    list.unshift(item);
    writeData('news.json', list);
    res.json({ success: true, item });
});

app.put('/api/admin/news/:id', requireAuth, (req, res) => {
    const list = readData('news.json');
    const idx = list.findIndex(n => n.id == req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Topilmadi' });
    list[idx] = { ...list[idx], ...req.body, updatedAt: new Date().toISOString() };
    writeData('news.json', list);
    res.json({ success: true, item: list[idx] });
});

app.delete('/api/admin/news/:id', requireAuth, (req, res) => {
    let list = readData('news.json');
    list = list.filter(n => n.id != req.params.id);
    writeData('news.json', list);
    res.json({ success: true });
});

// Hujjatlar CRUD
app.get('/api/admin/documents', requireAuth, (req, res) => res.json(readData('documents.json')));
app.post('/api/admin/documents', requireAuth, (req, res) => {
    const list = readData('documents.json');
    const item = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
    list.unshift(item);
    writeData('documents.json', list);
    res.json({ success: true, item });
});
app.delete('/api/admin/documents/:id', requireAuth, (req, res) => {
    writeData('documents.json', readData('documents.json').filter(d => d.id != req.params.id));
    res.json({ success: true });
});

// Seminarlar CRUD
app.get('/api/admin/seminars', requireAuth, (req, res) => res.json(readData('seminars.json')));
app.post('/api/admin/seminars', requireAuth, (req, res) => {
    const list = readData('seminars.json');
    const item = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
    list.unshift(item);
    writeData('seminars.json', list);
    res.json({ success: true, item });
});
app.delete('/api/admin/seminars/:id', requireAuth, (req, res) => {
    writeData('seminars.json', readData('seminars.json').filter(s => s.id != req.params.id));
    res.json({ success: true });
});

// Monitoring CRUD
app.get('/api/admin/monitoring', requireAuth, (req, res) => res.json(readData('monitoring.json')));
app.post('/api/admin/monitoring', requireAuth, (req, res) => {
    const list = readData('monitoring.json');
    const item = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
    list.unshift(item);
    writeData('monitoring.json', list);
    res.json({ success: true, item });
});
app.delete('/api/admin/monitoring/:id', requireAuth, (req, res) => {
    writeData('monitoring.json', readData('monitoring.json').filter(m => m.id != req.params.id));
    res.json({ success: true });
});

// Kunlik ma'lumot CRUD
app.get('/api/admin/daily-info', requireAuth, (req, res) => res.json(readData('daily_info.json')));
app.post('/api/admin/daily-info', requireAuth, (req, res) => {
    const list = readData('daily_info.json');
    const item = { id: Date.now(), ...req.body, date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() };
    list.push(item);
    writeData('daily_info.json', list);
    res.json({ success: true, item });
});
app.delete('/api/admin/daily-info/:id', requireAuth, (req, res) => {
    writeData('daily_info.json', readData('daily_info.json').filter(d => d.id != req.params.id));
    res.json({ success: true });
});

// Murojaatlar
app.get('/api/admin/murojaatlar', requireAuth, (req, res) => res.json(readData('murojaatlar.json')));
app.put('/api/admin/murojaatlar/:id', requireAuth, (req, res) => {
    const list = readData('murojaatlar.json');
    const idx = list.findIndex(m => m.id == req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Topilmadi' });
    list[idx] = { ...list[idx], ...req.body };
    writeData('murojaatlar.json', list);
    res.json({ success: true });
});
app.delete('/api/admin/murojaatlar/:id', requireAuth, (req, res) => {
    writeData('murojaatlar.json', readData('murojaatlar.json').filter(m => m.id != req.params.id));
    res.json({ success: true });
});

// Sozlamalar
app.put('/api/admin/settings', requireAuth, (req, res) => {
    writeData('settings.json', req.body);
    res.json({ success: true });
});

// ===== SPA ROUTING =====
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '../admin/login.html')));
app.get('/admin/dashboard', (req, res) => res.sendFile(path.join(__dirname, '../admin/dashboard.html')));

// ===== START =====
ensureDataFiles();
app.listen(PORT, () => {
    console.log(`✅ Server ishga tushdi: http://localhost:${PORT}`);
    console.log(`🔑 Admin panel: http://localhost:${PORT}/admin`);
    console.log(`📊 Login: ${ADMIN_USER} / ${ADMIN_PASS}`);
});
