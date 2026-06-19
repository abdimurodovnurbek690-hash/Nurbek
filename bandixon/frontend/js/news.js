// ===== YANGILIKLAR VA KUNLIK MA'LUMOT =====
const API_BASE = '../backend/data/';
let allNews = [];
let visibleCount = 6;
let activeCategory = 'all';

// Demo yangiliklar (backend yuklanmasa)
const demoNews = [
  { id: 1, title: "Bandixon tumanida yangi maktab qurilishi boshlandi", category: "jamiyat", summary: "Bandixon tumanida 500 o'quvchiga mo'ljallangan zamonaviy maktab qurilishi rasman boshlandi. Loyiha 2026 yilga qadar yakunlanishi rejalashtirilgan.", date: "2025-06-15", views: 1240, emoji: "🏫" },
  { id: 2, title: "Himoya sohasida yangi texnologiyalar joriy etilmoqda", category: "himoya", summary: "Mintaqaviy himoya idorasi zamonaviy raqamli tizimlarni joriy etish bo'yicha yangi dasturni e'lon qildi.", date: "2025-06-14", views: 890, emoji: "🛡️" },
  { id: 3, title: "Raqamli texnologiyalar forumi Bandixonda bo'lib o'tdi", category: "texnologiya", summary: "O'zbekistondagi eng yirik raqamli texnologiyalar forumi Bandixon shahrida muvaffaqiyatli yakunlandi.", date: "2025-06-13", views: 2100, emoji: "💻" },
  { id: 4, title: "Viloyat hokimi Bandixon tumanida muhim uchrashuvlar o'tkazdi", category: "siyosat", summary: "Viloyat hokimi tuman rahbarlari bilan rivojlanish masalalari yuzasidan muhim muzokaralar olib bordi.", date: "2025-06-12", views: 760, emoji: "🏛️" },
  { id: 5, title: "Mahalla faollari himoya masalalari bo'yicha treningda qatnashdi", category: "himoya", summary: "100 dan ortiq mahalla faollari aholini himoya qilish bo'yicha maxsus treningni muvaffaqiyatli yakunladi.", date: "2025-06-11", views: 430, emoji: "👥" },
  { id: 6, title: "Tuman markazida yangi sport majmuasi ochildi", category: "jamiyat", summary: "Bandixon tumanida zamonaviy sport majmuasi rasman foydalanishga topshirildi. Majmuada 10 xil sport turi bilan shug'ullanish mumkin.", date: "2025-06-10", views: 1580, emoji: "🏟️" },
  { id: 7, title: "IT ta'lim markazlari soni ikki barobarga oshdi", category: "texnologiya", summary: "O'tgan bir yil ichida Bandixon tumanidagi IT ta'lim markazlari soni 3 tadan 7 taga ko'tarildi.", date: "2025-06-09", views: 670, emoji: "🖥️" },
  { id: 8, title: "Deputatlar tumaniy muammolarni muhokama qildi", category: "siyosat", summary: "Tuman Kengashi navbatdagi majlisida ko'plab ijtimoiy va iqtisodiy masalalarni ko'rib chiqdi.", date: "2025-06-08", views: 520, emoji: "📋" }
];

const demoDaily = {
  title: "Kiberxavfsizlik: Parolingizni qanday himoya qilish kerak?",
  category: "Himoya",
  date: "2025-06-15",
  content: "Zamonaviy dunyoda kiberxavfsizlik tobora muhim ahamiyat kasb etmoqda. Kuchli parol yaratish uchun quyidagi qoidalarga rioya qiling:\n\n🔑 Kamida 12 ta belgidan iborat parol ishlating\n🔢 Katta va kichik harflar, raqamlar va belgilar aralashmasidan foydalaning\n🚫 Bir xil parolni bir nechta saytda ishlatmang\n🔄 Parolingizni har 3 oyda bir marta yangilang\n🛡️ Ikki faktorli autentifikatsiyani yoqing\n\nBu oddiy qoidalarga rioya qilsangiz, sizning ma'lumotlaringiz ancha xavfsiz bo'ladi!",
  author: "Bandixon Himoya Tahririyati",
  readTime: "3 daqiqa"
};

async function loadNews() {
  try {
    const res = await fetch('/api/news');
    if (!res.ok) throw new Error();
    allNews = await res.json();
  } catch {
    allNews = demoNews;
  }
  renderNews();
  updateStatNews();
  updateTicker();
}

function renderNews() {
  const grid = document.getElementById('newsGrid');
  if (!grid) return;
  const filtered = activeCategory === 'all' ? allNews : allNews.filter(n => n.category === activeCategory);
  const toShow = filtered.slice(0, visibleCount);

  if (toShow.length === 0) {
    grid.innerHTML = '<div class="loading-spinner"><i class="fa-solid fa-inbox"></i> Bu kategoriyada yangilik yo\'q</div>';
    return;
  }

  grid.innerHTML = toShow.map(n => `
    <div class="news-card" onclick="openNews(${n.id})">
      <div class="news-card-img">${n.emoji || '📰'}</div>
      <div class="news-card-body">
        <span class="news-cat">${n.category}</span>
        <h3>${n.title}</h3>
        <p>${n.summary}</p>
        <div class="news-card-footer">
          <span><i class="fa-regular fa-calendar"></i>${formatDate(n.date)}</span>
          <span><i class="fa-regular fa-eye"></i>${n.views?.toLocaleString() || 0} ko'rish</span>
        </div>
      </div>
    </div>`).join('');

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) {
    loadMoreBtn.style.display = filtered.length > visibleCount ? 'inline-flex' : 'none';
  }
}

function loadMoreNews() {
  visibleCount += 4;
  renderNews();
}

function openNews(id) {
  const news = allNews.find(n => n.id === id);
  if (!news) return;
  showToast(`📖 "${news.title.substring(0, 40)}..." o'qilmoqda`);
}

// Filter tabs
document.getElementById('filterTabs')?.addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  activeCategory = tab.dataset.cat;
  visibleCount = 6;
  renderNews();
});

// ===== KUNLIK MA'LUMOT =====
async function loadDaily() {
  let daily;
  try {
    const res = await fetch('/api/daily');
    if (!res.ok) throw new Error();
    daily = await res.json();
  } catch {
    daily = demoDaily;
  }
  renderDaily(daily);
}

function renderDaily(d) {
  const card = document.getElementById('dailyCard');
  if (!card) return;
  card.innerHTML = `
    <div class="daily-badge"><i class="fa-solid fa-calendar-day"></i> Bugungi ma'lumot · ${d.category}</div>
    <div class="daily-title">${d.title}</div>
    <div class="daily-content">${d.content.replace(/\n/g, '<br/>')}</div>
    <div class="daily-meta">
      <span><i class="fa-regular fa-calendar"></i>${formatDate(d.date)}</span>
      <span><i class="fa-solid fa-user"></i>${d.author}</span>
      <span><i class="fa-regular fa-clock"></i>${d.readTime}</span>
    </div>`;
}

// ===== TICKER =====
function updateTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track || !allNews.length) return;
  const items = allNews.slice(0, 8).map(n => `<span>📰 ${n.title}</span>`).join('');
  track.innerHTML = items + items; // double for infinite loop
}

function updateStatNews() {
  const el = document.getElementById('statNews');
  if (el) el.textContent = allNews.length;
  const daysEl = document.getElementById('statDays');
  if (daysEl) {
    const start = new Date('2024-01-01');
    const diff = Math.floor((new Date() - start) / (1000 * 60 * 60 * 24));
    daysEl.textContent = diff;
  }
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  return d.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Init
loadNews();
loadDaily();
