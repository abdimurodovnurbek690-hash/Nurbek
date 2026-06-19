// ===== DASHBOARD JS =====

// Demo ma'lumotlar (localStorage bo'sh bo'lsa)
const defaultNews = [
  { id: 1, title: "Bandixon tumanida yangi maktab qurilishi boshlandi", category: "jamiyat", summary: "Bandixon tumanida 500 o'quvchiga mo'ljallangan zamonaviy maktab qurilishi rasman boshlandi.", date: "2025-06-15", views: 1240, emoji: "🏫" },
  { id: 2, title: "Himoya sohasida yangi texnologiyalar joriy etilmoqda", category: "himoya", summary: "Mintaqaviy himoya idorasi zamonaviy raqamli tizimlarni joriy etish bo'yicha yangi dasturni e'lon qildi.", date: "2025-06-14", views: 890, emoji: "🛡️" },
  { id: 3, title: "Raqamli texnologiyalar forumi Bandixonda bo'lib o'tdi", category: "texnologiya", summary: "O'zbekistondagi eng yirik raqamli texnologiyalar forumi Bandixon shahrida muvaffaqiyatli yakunlandi.", date: "2025-06-13", views: 2100, emoji: "💻" },
  { id: 4, title: "Viloyat hokimi Bandixon tumanida muhim uchrashuvlar o'tkazdi", category: "siyosat", summary: "Viloyat hokimi tuman rahbarlari bilan rivojlanish masalalari yuzasidan muhim muzokaralar olib bordi.", date: "2025-06-12", views: 760, emoji: "🏛️" },
  { id: 5, title: "Mahalla faollari himoya masalalari bo'yicha treningda qatnashdi", category: "himoya", summary: "100 dan ortiq mahalla faollari aholini himoya qilish bo'yicha maxsus treningni muvaffaqiyatli yakunladi.", date: "2025-06-11", views: 430, emoji: "👥" },
  { id: 6, title: "Tuman markazida yangi sport majmuasi ochildi", category: "jamiyat", summary: "Bandixon tumanida zamonaviy sport majmuasi rasman foydalanishga topshirildi.", date: "2025-06-10", views: 1580, emoji: "🏟️" }
];

const defaultDaily = {
  title: "Kiberxavfsizlik: Parolingizni qanday himoya qilish kerak?",
  category: "Himoya",
  date: new Date().toISOString().split('T')[0],
  content: "Zamonaviy dunyoda kiberxavfsizlik tobora muhim ahamiyat kasb etmoqda.\n\n🔑 Kamida 12 ta belgidan iborat parol ishlating\n🔢 Katta va kichik harflar, raqamlar va belgilar aralashmasidan foydalaning\n🚫 Bir xil parolni bir nechta saytda ishlatmang\n🔄 Parolingizni har 3 oyda bir marta yangilang\n🛡️ Ikki faktorli autentifikatsiyani yoqing",
  author: "Bandixon Himoya Tahririyati",
  readTime: "3 daqiqa"
};

// ===== DATA FUNCTIONS =====
function getNews() {
  const saved = localStorage.getItem('bx_news');
  return saved ? JSON.parse(saved) : defaultNews;
}
function saveNewsData(data) {
  localStorage.setItem('bx_news', JSON.stringify(data));
}
function getDaily() {
  const saved = localStorage.getItem('bx_daily');
  return saved ? JSON.parse(saved) : defaultDaily;
}
function saveDailyData(data) {
  localStorage.setItem('bx_daily', JSON.stringify(data));
}

// ===== INIT =====
let newsData = getNews();
let filteredNews = [...newsData];

function init() {
  updateDashboard();
  renderNewsTable(newsData);
  loadDailyForm();
  loadWeatherSettings();
  loadAdminSettings();
  startClock();
  updateBadge();
}

// ===== CLOCK =====
function startClock() {
  const el = document.getElementById('topbarTime');
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleString('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' });
  }
  tick(); setInterval(tick, 1000);
}

// ===== SECTIONS =====
function showSection(name, el) {
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  document.getElementById('sec-' + name)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el?.classList.add('active');
  const titles = { dashboard: 'Dashboard', news: 'Yangiliklar', daily: "Kunlik Ma'lumot", weather: 'Ob-havo', settings: 'Sozlamalar' };
  document.getElementById('topbarTitle').textContent = titles[name] || name;
  return false;
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== DASHBOARD =====
function updateDashboard() {
  newsData = getNews();
  document.getElementById('ds-news').textContent = newsData.length;
  updateBadge();
  renderRecentNews();
  renderCategoryStats();
}

function updateBadge() {
  document.getElementById('newsBadge').textContent = getNews().length;
}

function renderRecentNews() {
  const el = document.getElementById('recentNewsTable');
  const recent = getNews().slice(0, 5);
  if (!recent.length) { el.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:20px">Yangiliklar yo\'q</p>'; return; }
  el.innerHTML = recent.map(n => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border)">
      <div style="font-size:24px">${n.emoji || '📰'}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n.title}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${formatDate(n.date)} · ${n.views} ko'rish</div>
      </div>
      <span class="table-cat">${n.category}</span>
    </div>`).join('');
}

function renderCategoryStats() {
  const el = document.getElementById('categoryStats');
  const news = getNews();
  const cats = { himoya: 0, jamiyat: 0, texnologiya: 0, siyosat: 0 };
  news.forEach(n => { if (cats[n.category] !== undefined) cats[n.category]++; });
  const max = Math.max(...Object.values(cats), 1);
  el.innerHTML = Object.entries(cats).map(([cat, count]) => `
    <div class="cat-stat-item">
      <span class="cat-stat-label">${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
      <div class="cat-stat-bar"><div class="cat-stat-fill" style="width:${(count/max)*100}%"></div></div>
      <span class="cat-stat-num">${count}</span>
    </div>`).join('');
}


// ===== NEWS TABLE =====
function renderNewsTable(data) {
  const tbody = document.getElementById('newsTableBody');
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fa-solid fa-inbox" style="font-size:24px;display:block;margin-bottom:8px"></i>Yangiliklar yo\'q</td></tr>';
    return;
  }
  tbody.innerHTML = data.map((n, i) => `
    <tr>
      <td style="color:var(--text-muted)">${i + 1}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:20px">${n.emoji || '📰'}</span>
          <div>
            <div style="font-weight:500;max-width:300px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n.title}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;max-width:300px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n.summary}</div>
          </div>
        </div>
      </td>
      <td><span class="table-cat">${n.category}</span></td>
      <td style="color:var(--text-muted);font-size:13px">${formatDate(n.date)}</td>
      <td style="color:var(--text-muted)">${(n.views || 0).toLocaleString()}</td>
      <td>
        <div class="table-actions">
          <button class="action-btn edit" title="Tahrirlash" onclick="editNews(${n.id})"><i class="fa-solid fa-pen"></i></button>
          <button class="action-btn del" title="O'chirish" onclick="confirmDelete(${n.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function filterNewsTable() {
  const q = document.getElementById('newsSearch').value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const news = getNews();
  filteredNews = news.filter(n => {
    const matchQ = n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q);
    const matchCat = cat === 'all' || n.category === cat;
    return matchQ && matchCat;
  });
  renderNewsTable(filteredNews);
}

// ===== NEWS MODAL =====
function openNewsModal(news = null) {
  document.getElementById('newsModal').classList.add('open');
  document.getElementById('modalTitle').innerHTML = news
    ? '<i class="fa-solid fa-pen"></i> Yangilikni tahrirlash'
    : '<i class="fa-solid fa-plus"></i> Yangi Yangilik';
  document.getElementById('modalNewsId').value = news?.id || '';
  document.getElementById('modalTitle2').value = news?.title || '';
  document.getElementById('modalCat').value = news?.category || 'himoya';
  document.getElementById('modalEmoji').value = news?.emoji || '📰';
  document.getElementById('modalSummary').value = news?.summary || '';
  document.getElementById('modalContent').value = news?.content || '';
}

function closeNewsModal() {
  document.getElementById('newsModal').classList.remove('open');
}

function closeModalOutside(e) {
  if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
}

function editNews(id) {
  const news = getNews().find(n => n.id === id);
  if (news) openNewsModal(news);
}

function saveNews() {
  const title = document.getElementById('modalTitle2').value.trim();
  const summary = document.getElementById('modalSummary').value.trim();
  if (!title || !summary) { showAdminToast('⚠️ Sarlavha va qisqacha tavsif kiritish shart!'); return; }

  const id = document.getElementById('modalNewsId').value;
  const newItem = {
    id: id ? parseInt(id) : Date.now(),
    title,
    category: document.getElementById('modalCat').value,
    emoji: document.getElementById('modalEmoji').value || '📰',
    summary,
    content: document.getElementById('modalContent').value,
    date: new Date().toISOString().split('T')[0],
    views: id ? (getNews().find(n => n.id == id)?.views || 0) : 0
  };

  let news = getNews();
  if (id) {
    news = news.map(n => n.id == id ? newItem : n);
    showAdminToast('✅ Yangilik tahrirlandi!');
  } else {
    news.unshift(newItem);
    showAdminToast('✅ Yangilik qo\'shildi!');
  }

  saveNewsData(news);
  newsData = news;
  filteredNews = [...news];
  renderNewsTable(news);
  updateDashboard();
  closeNewsModal();
}

// ===== DELETE =====
function confirmDelete(id) {
  document.getElementById('deleteModal').classList.add('open');
  document.getElementById('confirmDeleteBtn').onclick = () => deleteNews(id);
}

function deleteNews(id) {
  let news = getNews().filter(n => n.id !== id);
  saveNewsData(news);
  newsData = news;
  filteredNews = [...news];
  renderNewsTable(news);
  updateDashboard();
  document.getElementById('deleteModal').classList.remove('open');
  showAdminToast('🗑️ Yangilik o\'chirildi!');
}

// ===== DAILY =====
function loadDailyForm() {
  const d = getDaily();
  document.getElementById('dailyTitle').value = d.title || '';
  document.getElementById('dailyCategory').value = d.category || '';
  document.getElementById('dailyAuthor').value = d.author || '';
  document.getElementById('dailyContent').value = d.content || '';
  document.getElementById('dailyReadTime').value = d.readTime || '';
}

function saveDaily() {
  const data = {
    title: document.getElementById('dailyTitle').value.trim(),
    category: document.getElementById('dailyCategory').value.trim(),
    author: document.getElementById('dailyAuthor').value.trim(),
    content: document.getElementById('dailyContent').value.trim(),
    readTime: document.getElementById('dailyReadTime').value.trim(),
    date: new Date().toISOString().split('T')[0]
  };
  if (!data.title || !data.content) { showAdminToast('⚠️ Sarlavha va matn kiritish shart!'); return; }
  saveDailyData(data);
  showAdminToast('✅ Kunlik ma\'lumot saqlandi!');
}

// ===== WEATHER SETTINGS =====
function loadWeatherSettings() {
  document.getElementById('weatherApiKey').value = localStorage.getItem('bx_weather_key') || '';
  document.getElementById('weatherCity').value = localStorage.getItem('bx_weather_city') || 'Bandixon';
}

function saveWeatherSettings() {
  localStorage.setItem('bx_weather_key', document.getElementById('weatherApiKey').value.trim());
  localStorage.setItem('bx_weather_city', document.getElementById('weatherCity').value.trim() || 'Bandixon');
  showAdminToast('✅ Ob-havo sozlamalari saqlandi!');
}

async function testWeatherApi() {
  const key = document.getElementById('weatherApiKey').value.trim();
  const city = document.getElementById('weatherCity').value.trim() || 'Bandixon';
  const res = document.getElementById('weatherTestResult');
  res.style.display = 'block';
  res.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Test qilinmoqda...';
  try {
    const r = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${key}&units=metric`);
    if (!r.ok) throw new Error();
    const d = await r.json();
    res.innerHTML = `<div style="background:rgba(46,204,113,0.1);border:1px solid rgba(46,204,113,0.3);border-radius:8px;padding:12px;color:#2ecc71"><i class="fa-solid fa-circle-check"></i> API ishlayapti! ${d.name}: ${Math.round(d.main.temp)}°C, ${d.weather[0].description}</div>`;
  } catch {
    res.innerHTML = `<div style="background:rgba(231,76,60,0.1);border:1px solid rgba(231,76,60,0.3);border-radius:8px;padding:12px;color:#e74c3c"><i class="fa-solid fa-circle-xmark"></i> API kalit noto'g'ri yoki shahar topilmadi!</div>`;
  }
}

// ===== ADMIN SETTINGS =====
function loadAdminSettings() {
  document.getElementById('setUsername').value = localStorage.getItem('bx_admin_username') || 'admin';
  document.getElementById('setSiteName').value = localStorage.getItem('bx_site_name') || 'Bandixon Himoya';
  document.getElementById('setSiteDesc').value = localStorage.getItem('bx_site_desc') || "Har kuni yangi ma'lumot, ob-havo va yangiliklar";
  document.getElementById('setTelegram').value = localStorage.getItem('bx_telegram') || '@bandixon_himoya';
}

function saveAdminSettings() {
  const pass = document.getElementById('setPassword').value;
  const pass2 = document.getElementById('setPassword2').value;
  if (pass && pass !== pass2) { showAdminToast('⚠️ Parollar mos kelmaydi!'); return; }
  const username = document.getElementById('setUsername').value.trim() || 'admin';
  localStorage.setItem('bx_admin_username', username);
  if (pass) localStorage.setItem('bx_admin_password', pass);
  document.getElementById('adminName').textContent = username;
  document.getElementById('setPassword').value = '';
  document.getElementById('setPassword2').value = '';
  showAdminToast('✅ Admin ma\'lumotlari saqlandi!');
}

function saveSiteSettings() {
  localStorage.setItem('bx_site_name', document.getElementById('setSiteName').value);
  localStorage.setItem('bx_site_desc', document.getElementById('setSiteDesc').value);
  localStorage.setItem('bx_telegram', document.getElementById('setTelegram').value);
  showAdminToast('✅ Sayt sozlamalari saqlandi!');
}

// ===== TOAST =====
function showAdminToast(msg, duration = 3000) {
  const toast = document.getElementById('adminToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ===== DATE FORMAT =====
function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ===== START =====
init();
