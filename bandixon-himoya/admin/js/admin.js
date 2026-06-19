// ===== ADMIN PANEL JS =====

const TOKEN_KEY = 'admin_token';
let token = localStorage.getItem(TOKEN_KEY);

// Auth tekshirish
if (!token) window.location.href = 'login.html';

// ===== API HELPER =====
async function api(method, url, body) {
    try {
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: body ? JSON.stringify(body) : undefined
        });
        if (res.status === 401) { doLogout(); return null; }
        return await res.json();
    } catch (e) {
        console.warn('API error:', e);
        return null;
    }
}

// ===== TOAST =====
function toast(msg, type = 'success') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = `toast ${type} show`;
    setTimeout(() => el.className = 'toast', 3000);
}

// ===== SIDEBAR =====
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ===== LOGOUT =====
function doLogout() {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = 'login.html';
}

// ===== NAVIGATION =====
const sectionTitles = {
    dashboard: '📊 Dashboard',
    daily: '💡 Kunlik Ma\'lumot',
    news: '📰 Yangiliklar',
    documents: '📄 Hujjatlar',
    seminars: '🎓 Seminarlar',
    monitoring: '📊 Monitoring',
    gallery: '🖼️ Galereya',
    murojaatlar: '✉️ Murojaatlar',
    settings: '⚙️ Sozlamalar'
};

function showSection(name) {
    document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));

    const sec = document.getElementById(`sec-${name}`);
    if (sec) sec.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.getAttribute('onclick') && item.getAttribute('onclick').includes(`'${name}'`)) {
            item.classList.add('active');
        }
    });

    document.getElementById('topbar-title').textContent = sectionTitles[name] || name;

    // Tegishli ma'lumotlarni yuklash
    const loaders = {
        dashboard: loadDashboard,
        daily: loadDailyList,
        news: loadNewsTable,
        documents: loadDocsTable,
        seminars: loadSeminarsTable,
        monitoring: loadMonitoringTable,
        gallery: loadGalleryAdmin,
        murojaatlar: loadMurojaatlarTable,
        settings: loadSettings
    };
    if (loaders[name]) loaders[name]();

    // Mobilni yopish
    document.getElementById('sidebar').classList.remove('open');
    return false;
}

// ===== DASHBOARD =====
async function loadDashboard() {
    const stats = await api('GET', '/api/stats') || {};
    setEl('s-news', stats.news || 0);
    setEl('s-docs', stats.documents || 0);
    setEl('s-seminars', stats.seminars || 0);
    setEl('s-murojaatlar', stats.murojaatlar || 0);

    setBadge('badge-news', stats.news);
    setBadge('badge-docs', stats.documents);
    setBadge('badge-seminars', stats.seminars);
    setBadge('badge-murojaat', stats.murojaatlar);

    // So'nggi murojaatlar
    const list = await api('GET', '/api/admin/murojaatlar') || [];
    const el = document.getElementById('recent-murojaatlar');
    if (!list.length) { el.innerHTML = '<div class="empty-state">Murojaatlar yo\'q</div>'; return; }
    el.innerHTML = list.slice(0, 4).map(m => `
        <div style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-size:13px">
            <div style="font-weight:600">${m.fullname || 'Noma\'lum'}</div>
            <div style="color:#888;font-size:12px">${m.type || ''} — ${fmtDate(m.createdAt)}</div>
        </div>
    `).join('');
}

function setBadge(id, count) {
    const el = document.getElementById(id);
    if (el && count > 0) el.textContent = count;
}

function setEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('uz-UZ');
}

// ===== KUNLIK MA'LUMOT =====
async function loadDailyList() {
    const list = await api('GET', '/api/admin/daily-info') || [];
    const el = document.getElementById('daily-list');
    if (!list.length) { el.innerHTML = '<div class="empty-state">Hali ma\'lumot qo\'shilmagan</div>'; return; }
    el.innerHTML = `<table class="admin-table">
        <thead><tr><th>Emoji</th><th>Sarlavha</th><th>Sana</th><th>Amal</th></tr></thead>
        <tbody>${list.slice().reverse().map(d => `
            <tr>
                <td>${d.emoji||'💡'}</td>
                <td>${d.title}</td>
                <td>${d.date || fmtDate(d.createdAt)}</td>
                <td><button class="btn-delete" onclick="deleteItem('daily-info',${d.id},loadDailyList)">🗑️</button></td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

async function saveDailyInfo(e) {
    e.preventDefault();
    const data = {
        emoji: document.getElementById('di-emoji').value,
        title: document.getElementById('di-title').value,
        text: document.getElementById('di-text').value
    };
    const res = await api('POST', '/api/admin/daily-info', data);
    if (res?.success) {
        toast('✅ Kunlik ma\'lumot saqlandi!');
        e.target.reset();
        document.getElementById('di-emoji').value = '🌱';
        loadDailyList();
    } else {
        toast('❌ Xatolik yuz berdi!', 'error');
    }
}

// ===== YANGILIKLAR =====
function openNewsForm() {
    document.getElementById('news-form-card').style.display = 'block';
    document.getElementById('news-form-title').textContent = '➕ Yangi yangilik';
    document.getElementById('news-id').value = '';
    document.getElementById('news-form').reset();
    document.getElementById('news-date').value = new Date().toISOString().slice(0,10);
    document.getElementById('news-emoji').value = '📰';
}

function closeNewsForm() {
    document.getElementById('news-form-card').style.display = 'none';
}

async function loadNewsTable() {
    const list = await api('GET', '/api/admin/news') || [];
    const wrap = document.getElementById('news-table-wrap');
    if (!list.length) { wrap.innerHTML = '<div class="empty-state">📰 Yangiliklar yo\'q</div>'; return; }
    wrap.innerHTML = `<table class="admin-table">
        <thead><tr><th>Em</th><th>Sarlavha</th><th>Kategoriya</th><th>Sana</th><th>Amal</th></tr></thead>
        <tbody>${list.map(n => `
            <tr>
                <td>${n.emoji||'📰'}</td>
                <td style="max-width:280px">${n.title}</td>
                <td><span class="tbl-badge ${catColor(n.category)}">${n.category}</span></td>
                <td>${n.date || fmtDate(n.createdAt)}</td>
                <td>
                    <button class="btn-edit" onclick="editNews(${n.id})">✏️</button>
                    <button class="btn-delete" onclick="deleteItem('news',${n.id},loadNewsTable)">🗑️</button>
                </td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

function catColor(cat) {
    const m = { 'Yangilik':'blue', 'Ogohlantirish':'red', 'Seminar':'green', 'Hisobot':'orange' };
    return m[cat] || 'gray';
}

async function editNews(id) {
    const list = await api('GET', '/api/admin/news') || [];
    const item = list.find(n => n.id == id);
    if (!item) return;
    document.getElementById('news-form-card').style.display = 'block';
    document.getElementById('news-form-title').textContent = '✏️ Yangilikni tahrirlash';
    document.getElementById('news-id').value = item.id;
    document.getElementById('news-title').value = item.title;
    document.getElementById('news-category').value = item.category;
    document.getElementById('news-emoji').value = item.emoji || '📰';
    document.getElementById('news-date').value = item.date;
    document.getElementById('news-text').value = item.text;
    document.getElementById('news-full').value = item.fullText || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function saveNews(e) {
    e.preventDefault();
    const id = document.getElementById('news-id').value;
    const data = {
        title: document.getElementById('news-title').value,
        category: document.getElementById('news-category').value,
        emoji: document.getElementById('news-emoji').value,
        date: document.getElementById('news-date').value,
        text: document.getElementById('news-text').value,
        fullText: document.getElementById('news-full').value
    };
    let res;
    if (id) {
        res = await api('PUT', `/api/admin/news/${id}`, data);
    } else {
        res = await api('POST', '/api/admin/news', data);
    }
    if (res?.success) {
        toast('✅ Yangilik saqlandi!');
        closeNewsForm();
        loadNewsTable();
    } else {
        toast('❌ Xatolik!', 'error');
    }
}

// ===== HUJJATLAR =====
function openDocForm() { document.getElementById('doc-form-card').style.display = 'block'; document.getElementById('doc-date').value = new Date().toISOString().slice(0,10); }
function closeDocForm() { document.getElementById('doc-form-card').style.display = 'none'; }

async function loadDocsTable() {
    const list = await api('GET', '/api/admin/documents') || [];
    const wrap = document.getElementById('docs-table-wrap');
    if (!list.length) { wrap.innerHTML = '<div class="empty-state">📄 Hujjatlar yo\'q</div>'; return; }
    wrap.innerHTML = `<table class="admin-table">
        <thead><tr><th>Em</th><th>Nomi</th><th>Turi</th><th>Sana</th><th>Hajm</th><th>Amal</th></tr></thead>
        <tbody>${list.map(d => `
            <tr>
                <td>${d.emoji||'📄'}</td>
                <td>${d.title}</td>
                <td><span class="tbl-badge blue">${d.type}</span></td>
                <td>${d.date || fmtDate(d.createdAt)}</td>
                <td>${d.size||'—'}</td>
                <td><button class="btn-delete" onclick="deleteItem('documents',${d.id},loadDocsTable)">🗑️</button></td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

async function saveDoc(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('doc-title').value,
        type: document.getElementById('doc-type').value,
        emoji: document.getElementById('doc-emoji').value,
        date: document.getElementById('doc-date').value,
        desc: document.getElementById('doc-desc').value,
        size: document.getElementById('doc-size').value
    };
    const res = await api('POST', '/api/admin/documents', data);
    if (res?.success) { toast('✅ Hujjat saqlandi!'); closeDocForm(); e.target.reset(); loadDocsTable(); }
    else toast('❌ Xatolik!', 'error');
}

// ===== SEMINARLAR =====
function openSemForm() { document.getElementById('sem-form-card').style.display = 'block'; document.getElementById('sem-date').value = new Date().toISOString().slice(0,10); }
function closeSemForm() { document.getElementById('sem-form-card').style.display = 'none'; }

async function loadSeminarsTable() {
    const list = await api('GET', '/api/admin/seminars') || [];
    const wrap = document.getElementById('seminars-table-wrap');
    if (!list.length) { wrap.innerHTML = '<div class="empty-state">🎓 Seminarlar yo\'q</div>'; return; }
    wrap.innerHTML = `<table class="admin-table">
        <thead><tr><th>Nomi</th><th>Sana</th><th>Joyi</th><th>Holat</th><th>Amal</th></tr></thead>
        <tbody>${list.map(s => `
            <tr>
                <td>${s.title}</td>
                <td>${s.date}</td>
                <td>${s.place||'—'}</td>
                <td><span class="tbl-badge ${s.status==='kelgusi'?'green':'gray'}">${s.status}</span></td>
                <td><button class="btn-delete" onclick="deleteItem('seminars',${s.id},loadSeminarsTable)">🗑️</button></td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

async function saveSeminar(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('sem-title').value,
        status: document.getElementById('sem-status').value,
        date: document.getElementById('sem-date').value,
        time: document.getElementById('sem-time').value,
        place: document.getElementById('sem-place').value,
        participants: document.getElementById('sem-participants').value,
        desc: document.getElementById('sem-desc').value,
        emoji: '🎓'
    };
    const res = await api('POST', '/api/admin/seminars', data);
    if (res?.success) { toast('✅ Seminar saqlandi!'); closeSemForm(); e.target.reset(); loadSeminarsTable(); }
    else toast('❌ Xatolik!', 'error');
}

// ===== MONITORING =====
function openMonForm() { document.getElementById('mon-form-card').style.display = 'block'; document.getElementById('mon-date').value = new Date().toISOString().slice(0,10); }
function closeMonForm() { document.getElementById('mon-form-card').style.display = 'none'; }

async function loadMonitoringTable() {
    const list = await api('GET', '/api/admin/monitoring') || [];
    const wrap = document.getElementById('monitoring-table-wrap');
    if (!list.length) { wrap.innerHTML = '<div class="empty-state">📊 Monitoring ma\'lumotlari yo\'q</div>'; return; }
    wrap.innerHTML = `<table class="admin-table">
        <thead><tr><th>Mahalla</th><th>Ekin</th><th>Maydon</th><th>Holat</th><th>Mas'ul</th><th>Sana</th><th>Amal</th></tr></thead>
        <tbody>${list.map(m => `
            <tr>
                <td>${m.mahalla}</td>
                <td>${m.ekin}</td>
                <td>${m.area||'—'} ga</td>
                <td><span class="tbl-badge ${statusColor(m.status)}">${m.status}</span></td>
                <td>${m.responsible||'—'}</td>
                <td>${m.date}</td>
                <td><button class="btn-delete" onclick="deleteItem('monitoring',${m.id},loadMonitoringTable)">🗑️</button></td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

function statusColor(s) {
    if (s === 'Sog\'lom') return 'green';
    if (s === 'Nazorat ostida') return 'orange';
    if (s === 'Xavfli') return 'red';
    return 'gray';
}

async function saveMonitoring(e) {
    e.preventDefault();
    const data = {
        mahalla: document.getElementById('mon-mahalla').value,
        ekin: document.getElementById('mon-ekin').value,
        area: document.getElementById('mon-area').value,
        status: document.getElementById('mon-status').value,
        responsible: document.getElementById('mon-responsible').value,
        date: document.getElementById('mon-date').value,
        note: document.getElementById('mon-note').value
    };
    const res = await api('POST', '/api/admin/monitoring', data);
    if (res?.success) { toast('✅ Monitoring ma\'lumoti saqlandi!'); closeMonForm(); e.target.reset(); loadMonitoringTable(); }
    else toast('❌ Xatolik!', 'error');
}

// ===== GALEREYA =====
async function loadGalleryAdmin() {
    const list = await api('GET', '/api/admin/gallery') || [];
    const el = document.getElementById('gallery-admin-grid');
    if (!list.length) { el.innerHTML = '<div class="empty-state">🖼️ Rasmlar yo\'q</div>'; return; }
    el.innerHTML = `<div class="gallery-admin-grid">${list.map(g => `
        <div class="gal-admin-item">
            <button class="gal-admin-del" onclick="deleteItem('gallery',${g.id},loadGalleryAdmin)">✕</button>
            <div class="gal-admin-icon">${g.emoji||'📷'}</div>
            <div class="gal-admin-title">${g.title}</div>
        </div>
    `).join('')}</div>`;
}

async function saveGallery(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('gal-title').value,
        category: document.getElementById('gal-category').value,
        emoji: document.getElementById('gal-emoji').value,
        date: document.getElementById('gal-date').value || new Date().toISOString().slice(0,10)
    };
    const res = await api('POST', '/api/admin/gallery', data);
    if (res?.success) { toast('✅ Rasm saqlandi!'); e.target.reset(); document.getElementById('gal-emoji').value = '📷'; loadGalleryAdmin(); }
    else toast('❌ Xatolik!', 'error');
}

// ===== MUROJAATLAR =====
async function loadMurojaatlarTable() {
    const list = await api('GET', '/api/admin/murojaatlar') || [];
    const wrap = document.getElementById('murojaatlar-table-wrap');
    if (!list.length) { wrap.innerHTML = '<div class="empty-state">✉️ Murojaatlar yo\'q</div>'; return; }
    wrap.innerHTML = `<table class="admin-table">
        <thead><tr><th>F.I.O</th><th>Telefon</th><th>Turi</th><th>Mahalla</th><th>Sana</th><th>Holat</th><th>Amal</th></tr></thead>
        <tbody>${list.slice().reverse().map(m => `
            <tr class="murojaat-row" onclick="toggleMurojaat(this, ${m.id})">
                <td><strong>${m.fullname||'—'}</strong></td>
                <td>${m.phone||'—'}</td>
                <td>${m.type||'—'}</td>
                <td>${m.location||'—'}</td>
                <td>${fmtDate(m.createdAt)}</td>
                <td><span class="tbl-badge ${m.status==='yangi'?'red':'green'}">${m.status||'yangi'}</span></td>
                <td onclick="event.stopPropagation()">
                    <button class="btn-edit" onclick="markRead(${m.id})" title="O'qildi">✅</button>
                    <button class="btn-delete" onclick="deleteItem('murojaatlar',${m.id},loadMurojaatlarTable)">🗑️</button>
                </td>
            </tr>
            <tr id="detail-${m.id}" style="display:none">
                <td colspan="7"><div class="murojaat-detail">💬 <strong>Murojaat:</strong> ${m.message||'—'}<br>📧 Email: ${m.email||'—'}</div></td>
            </tr>
        `).join('')}</tbody>
    </table>`;
}

function toggleMurojaat(row, id) {
    const det = document.getElementById(`detail-${id}`);
    if (det) det.style.display = det.style.display === 'none' ? 'table-row' : 'none';
}

async function markRead(id) {
    const res = await api('PUT', `/api/admin/murojaatlar/${id}`, { status: "o'qildi" });
    if (res?.success) { toast('✅ O\'qildi deb belgilandi'); loadMurojaatlarTable(); }
}

// ===== SOZLAMALAR =====
async function loadSettings() {
    const s = await api('GET', '/api/settings') || {};
    setVal('set-name', s.siteName || '');
    setVal('set-phone', s.phone || '');
    setVal('set-email', s.email || '');
    setVal('set-address', s.address || '');
    setVal('set-hours', s.workingHours || '');
}

function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
}

async function saveSettings(e) {
    e.preventDefault();
    const data = {
        siteName: document.getElementById('set-name').value,
        phone: document.getElementById('set-phone').value,
        email: document.getElementById('set-email').value,
        address: document.getElementById('set-address').value,
        workingHours: document.getElementById('set-hours').value
    };
    const res = await api('PUT', '/api/admin/settings', data);
    if (res?.success) toast('✅ Sozlamalar saqlandi!');
    else toast('❌ Xatolik!', 'error');
}

function changePass(e) {
    e.preventDefault();
    toast('✅ Parol saqlandi! (Demo rejim)');
    e.target.reset();
}

// ===== UMUMIY O'CHIRISH =====
async function deleteItem(type, id, reloadFn) {
    if (!confirm('Rostdan o\'chirmoqchimisiz?')) return;
    const res = await api('DELETE', `/api/admin/${type}/${id}`);
    if (res?.success) { toast('✅ O\'chirildi!'); reloadFn(); }
    else toast('❌ Xatolik!', 'error');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});
